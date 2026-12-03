import { describe, expect, it } from "vitest";
import { paths, splitSession } from "@myself/firebase";
import type { DeviceSession } from "@myself/store";
import { storeSitting } from "./sittings.js";
import { RelayError } from "./relay-policy.js";
import { WITHDRAWN_REASON, isWithdrawn, withdrawSitting, withdrawalUpload, type WithdrawalDoc } from "./withdrawals.js";

/**
 * Withdrawal on the day (D-109), against a Firestore stand-in: what is worth
 * proving is what is left afterwards, and what a late copy meets.
 * Every value here is invented.
 */

function fakeDb() {
  const docs = new Map<string, Record<string, unknown>>();
  const added: Record<string, Record<string, unknown>[]> = {};
  const ref = (path: string) => ({
    path,
    get: async () => ({ exists: docs.has(path), data: () => docs.get(path) }),
    set: async (value: Record<string, unknown>, options?: { merge?: boolean }) => void docs.set(path, options?.merge ? { ...(docs.get(path) ?? {}), ...value } : value),
    delete: async () => void docs.delete(path),
  });
  const under = (path: string) => [...docs.keys()].filter((k) => k.startsWith(`${path}/`) && !k.slice(path.length + 1).includes("/"));
  const db = {
    doc: ref,
    collection: (path: string) => ({
      add: async (value: Record<string, unknown>) => void (added[path] ??= []).push(value),
      listDocuments: async () => under(path).map(ref),
      where: (field: string, _op: string, value: unknown) => ({
        get: async () => ({ docs: under(path).filter((k) => docs.get(k)?.[field] === value).map((k) => ({ ref: ref(k) })) }),
      }),
    }),
    runTransaction: async <T>(body: (tx: unknown) => Promise<T>): Promise<T> => {
      const queued: (() => void)[] = [];
      const tx = {
        get: async (r: { path: string }) => ({ exists: docs.has(r.path), data: () => docs.get(r.path) }),
        set: (r: { path: string }, value: Record<string, unknown>) => void queued.push(() => docs.set(r.path, value)),
        delete: (r: { path: string }) => void queued.push(() => docs.delete(r.path)),
      };
      const result = await body(tx);
      queued.forEach((f) => f());
      return result;
    },
  };
  return { docs, added, db: db as unknown as FirebaseFirestore.Firestore };
}

const STUDY = "ybm";
const ID = "ses_01JABCDEFGHJKMNPQRSTVWXYZ0";
const sitting = (events: number, sessionId = ID, answer = "an invented answer"): DeviceSession =>
  ({
    sessionId,
    studyCode: "ABC1234",
    releaseKey: "ybm_test_r1_0_0",
    releaseHash: `sha256:${"a".repeat(64)}`,
    startedAt: "2026-12-03T09:00:00.000Z",
    complete: false,
    events: Array.from({ length: events }, (_, seq) => ({
      eventId: `evt_${String(seq).padStart(4, "0")}`,
      seq,
      type: "response.committed",
      itemKey: "made_up.q1",
      payload: { value: answer },
      tWall: "2026-12-03T09:00:01.000Z",
      tMono: seq,
    })),
  }) as unknown as DeviceSession;
const notice = { sessionId: ID, studyCode: "ABC1234", surveyId: "made_up_survey", answered: 12, total: 80, withdrawnAt: "2026-12-03T09:20:00.000Z" };
const voice = () => {
  const prefixes: string[] = [];
  return { prefixes, deleteFiles: async ({ prefix }: { prefix: string }) => void prefixes.push(prefix) };
};

describe("withdrawing a sitting on the day", () => {
  it("deletes the sitting, every chunk, and everything else filed under it, and leaves a stub with no answers", async () => {
    const { docs, added, db } = fakeDb();
    // Long enough to spill into several chunk documents, as a real sitting with typed answers does.
    await storeSitting(db, STUDY, sitting(600, ID, "an invented answer ".repeat(200)), "ipad_1", new Date(), "device");
    expect(docs.has(paths.session(STUDY, ID))).toBe(true);
    expect([...docs.keys()].filter((k) => k.includes("/chunks/")).length).toBeGreaterThan(1);
    // Things other writers file under the same sitting.
    docs.set(`${paths.sessionChunks(STUDY, ID)}/9999`, { stray: true });
    docs.set(`${paths.quarantine(STUDY)}/${ID}__ipad_2`, { sessionId: ID, arrivingSessionJson: '{"answers":"invented"}' });
    docs.set(`${paths.quarantine(STUDY)}/ses_someone_else__ipad_2`, { sessionId: "ses_someone_else" });
    docs.set(paths.narrative(STUDY, ID), { sessionId: ID, turns: ["invented"] });
    docs.set(paths.assignment(STUDY, ID), { studyCode: "ABC1234" });
    const store = voice();

    const out = await withdrawSitting(db, store, STUDY, notice, "ipad_1", new Date("2026-12-03T09:20:05.000Z"));

    expect(out).toEqual({ sessionId: ID, withdrawn: true, heldByStudy: true });
    const left = [...docs.keys()].filter((k) => k.includes(ID));
    expect(left).toEqual([paths.withdrawal(STUDY, ID)]);
    expect(docs.has(`${paths.quarantine(STUDY)}/ses_someone_else__ipad_2`)).toBe(true);
    expect(store.prefixes).toEqual([`${paths.voiceNotes(STUDY, ID)}/`]);

    const stub = docs.get(paths.withdrawal(STUDY, ID)) as unknown as WithdrawalDoc;
    expect(stub).toMatchObject({ sessionId: ID, studyCode: "ABC1234", heldByStudy: true, eventsDeleted: 600, answered: 12, total: 80, how: "researcher_on_the_day" });
    // The stub carries counts and ids only: nothing a participant typed or chose.
    expect(JSON.stringify(stub)).not.toContain("invented");
    expect(Object.keys(stub).sort()).toEqual(
      ["answered", "deviceId", "eventsDeleted", "heldByStudy", "how", "receivedAt", "releaseKey", "sessionId", "study", "studyCode", "surveyId", "total", "withdrawnAt"].sort(),
    );
    expect(added[paths.audit(STUDY)]?.at(-1)).toMatchObject({ action: "sitting.withdrawn", sessionId: ID, heldByStudy: true });
    expect(await isWithdrawn(db, STUDY, ID)).toBe(true);
  });

  it("refuses a copy that arrives afterwards, keeps nothing of it, and tells the device not to send it again", async () => {
    const { docs, db } = fakeDb();
    await storeSitting(db, STUDY, sitting(40), "ipad_1", new Date(), "device");
    await withdrawSitting(db, null, STUDY, notice, "ipad_1");

    // A checkpoint that was in flight, the finished sitting, a handover file, another device: all the same.
    for (const [late, device] of [[sitting(41), "ipad_1"], [sitting(900), "ipad_1"], [sitting(40), "ipad_2"]] as const) {
      const outcome = await storeSitting(db, STUDY, late, device, new Date(), "imported");
      expect(outcome).toMatchObject({ stored: false, retryable: false, quarantined: false, reason: WITHDRAWN_REASON });
    }
    expect([...docs.keys()].filter((k) => k.includes(ID))).toEqual([paths.withdrawal(STUDY, ID)]);
  });

  it("does not stand in the way of the same person, with the same code, doing the survey later", async () => {
    const { docs, db } = fakeDb();
    await storeSitting(db, STUDY, sitting(40), "ipad_1", new Date(), "device");
    await withdrawSitting(db, null, STUDY, notice, "ipad_1");

    const again = "ses_01JZZZZZZZZZZZZZZZZZZZZZZ1";
    const outcome = await storeSitting(db, STUDY, sitting(300, again), "ipad_1", new Date(), "device");
    expect(outcome).toMatchObject({ sessionId: again, stored: true, events: 300 });
    expect((docs.get(paths.session(STUDY, again)) as { studyCode: string }).studyCode).toBe("ABC1234");
    expect(await isWithdrawn(db, STUDY, again)).toBe(false);
  });

  it("writes the stub for a sitting the study never held, so an upload still on its way is refused", async () => {
    const { docs, db } = fakeDb();
    const out = await withdrawSitting(db, null, STUDY, notice, "ipad_1");
    expect(out.heldByStudy).toBe(false);
    expect(docs.get(paths.withdrawal(STUDY, ID))).toMatchObject({ heldByStudy: false, eventsDeleted: 0, studyCode: "ABC1234" });
    expect((await storeSitting(db, STUDY, sitting(40), "ipad_1", new Date(), "device")).stored).toBe(false);
  });

  it("lets only the iPad the sitting was answered on withdraw it", async () => {
    const { docs, db } = fakeDb();
    await storeSitting(db, STUDY, sitting(40), "ipad_1", new Date(), "device");
    await expect(withdrawSitting(db, null, STUDY, notice, "ipad_2")).rejects.toBeInstanceOf(RelayError);
    expect(docs.has(paths.session(STUDY, ID))).toBe(true);
    expect(docs.has(paths.withdrawal(STUDY, ID))).toBe(false);
  });

  it("can be sent twice: the second changes nothing and still succeeds", async () => {
    const { docs, db } = fakeDb();
    await storeSitting(db, STUDY, sitting(40), "ipad_1", new Date(), "device");
    await withdrawSitting(db, null, STUDY, notice, "ipad_1", new Date("2026-12-03T09:20:05.000Z"));
    const first = structuredClone(docs.get(paths.withdrawal(STUDY, ID)));
    const out = await withdrawSitting(db, null, STUDY, { ...notice, answered: 0 }, "ipad_1", new Date("2026-12-04T10:00:00.000Z"));
    expect(out).toEqual({ sessionId: ID, withdrawn: true, heldByStudy: true });
    expect(docs.get(paths.withdrawal(STUDY, ID))).toEqual(first);
  });

  it("accepts only a well-formed notice", () => {
    expect(withdrawalUpload.safeParse({ withdrawals: [notice] }).success).toBe(true);
    expect(withdrawalUpload.safeParse({ withdrawals: [] }).success).toBe(false);
    expect(withdrawalUpload.safeParse({ withdrawals: [{ ...notice, sessionId: "../sessions/other" }] }).success).toBe(false);
    expect(withdrawalUpload.safeParse({ withdrawals: [{ ...notice, withdrawnAt: "yesterday" }] }).success).toBe(false);
  });
});
