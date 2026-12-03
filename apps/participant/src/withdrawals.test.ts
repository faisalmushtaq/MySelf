import { describe, expect, it } from "vitest";
import type { WithdrawalRow } from "./lib/db.js";
import { synchroniseWithdrawals, type WithdrawalStore } from "./lib/sync.js";

/**
 * Telling the study about a withdrawal (D-109). The sitting has already gone
 * from the iPad by now; what is tested is that the notice is kept until the
 * study says it has deleted its copy, and not a moment longer. Invented values.
 */

const row = (sessionId: string, extra: Partial<WithdrawalRow> = {}): WithdrawalRow => ({
  sessionId,
  studyCode: "ABC1234",
  releaseKey: "made_up_r1_0_0",
  answered: 12,
  total: 80,
  withdrawnAt: "2026-12-03T09:20:00.000Z",
  ...extra,
});

function store(rows: WithdrawalRow[], configured = true) {
  const held = new Map(rows.map((r) => [r.sessionId, r]));
  const storage: WithdrawalStore = {
    target: async () => (configured ? { url: "https://study.invalid/saveSitting", credential: "Bearer made-up", installId: "ipad_test" } : null) as never,
    pending: async () => [...held.values()].filter((r) => !r.refused),
    confirmed: async (id) => void held.delete(id),
    refused: async (id, reason) => void held.set(id, { ...held.get(id)!, refused: reason }),
  };
  return { held, storage };
}

const answering = (reply: (body: Record<string, unknown>) => { status: number; json: unknown }) => {
  const sent: Record<string, unknown>[] = [];
  const transport = (async (_url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body)) as Record<string, unknown>;
    sent.push(body);
    const { status, json } = reply(body);
    return new Response(JSON.stringify(json), { status });
  }) as unknown as typeof fetch;
  return { sent, transport };
};

describe("sending a withdrawal to the study", () => {
  it("sends the notice with no answers in it, and forgets it once the study confirms", async () => {
    const { held, storage } = store([row("ses_a", { study: "made_up_study", surveyId: "made_up_survey" })]);
    const { sent, transport } = answering((body) => ({
      status: 200,
      json: { withdrawn: (body["withdrawals"] as { sessionId: string }[]).map((w) => ({ sessionId: w.sessionId, withdrawn: true, heldByStudy: true })) },
    }));
    expect(await synchroniseWithdrawals({ storage, transport })).toEqual({ confirmed: 1, waiting: 0 });
    expect(held.size).toBe(0);
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ deviceId: "ipad_test", study: "made_up_study" });
    expect(sent[0]!["withdrawals"]).toEqual([
      { sessionId: "ses_a", studyCode: "ABC1234", surveyId: "made_up_survey", releaseKey: "made_up_r1_0_0", answered: 12, total: 80, withdrawnAt: "2026-12-03T09:20:00.000Z" },
    ]);
    expect(sent[0]).not.toHaveProperty("sittings");
  });

  it("keeps the notice when the study cannot be reached, errors, or does not name the sitting, and sends it again", async () => {
    for (const reply of [
      () => ({ status: 503, json: {} }),
      () => ({ status: 200, json: { withdrawn: [] } }),
      () => ({ status: 200, json: { withdrawn: [{ sessionId: "ses_other", withdrawn: true }] } }),
    ]) {
      const { held, storage } = store([row("ses_a")]);
      expect(await synchroniseWithdrawals({ storage, transport: answering(reply).transport })).toEqual({ confirmed: 0, waiting: 1 });
      expect(held.get("ses_a")?.refused).toBeUndefined();
    }
    const { held, storage } = store([row("ses_a")]);
    const failing = (async () => {
      throw new TypeError("network down");
    }) as unknown as typeof fetch;
    expect(await synchroniseWithdrawals({ storage, transport: failing })).toEqual({ confirmed: 0, waiting: 1 });
    expect(held.has("ses_a")).toBe(true);
  });

  it("stops sending a notice the study refuses for good, and carries on with the others", async () => {
    const { held, storage } = store([row("ses_a"), row("ses_b")]);
    const { sent, transport } = answering((body) => {
      const id = (body["withdrawals"] as { sessionId: string }[])[0]!.sessionId;
      return id === "ses_a"
        ? { status: 403, json: { error: { kind: "auth", message: "only the iPad a sitting was answered on can withdraw it" } } }
        : { status: 200, json: { withdrawn: [{ sessionId: id, withdrawn: true }] } };
    });
    expect(await synchroniseWithdrawals({ storage, transport })).toEqual({ confirmed: 1, waiting: 1 });
    expect(held.get("ses_a")?.refused).toContain("403");
    expect(held.has("ses_b")).toBe(false);
    // Not sent again.
    await synchroniseWithdrawals({ storage, transport });
    expect(sent).toHaveLength(2);
  });

  it("does nothing, and loses nothing, on a build with no study to send to", async () => {
    const { held, storage } = store([row("ses_a")], false);
    const { sent, transport } = answering(() => ({ status: 200, json: {} }));
    expect(await synchroniseWithdrawals({ storage, transport })).toEqual({ confirmed: 0, waiting: 1 });
    expect(sent).toHaveLength(0);
    expect(held.has("ses_a")).toBe(true);
  });
});
