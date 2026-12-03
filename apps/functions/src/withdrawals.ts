import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { paths, type SessionDoc } from "@myself/firebase";
import { isSessionId } from "@myself/store";
import { RelayError } from "./relay-policy.js";

/**
 * Withdrawal on the day (D-109): a participant stops part-way and wants what
 * they have answered deleted, and a researcher does it from the iPad.
 *
 * WHAT IS DELETED: the sitting and every chunk of its log (which is where the
 * answers, the name, the date of birth and the address all are), its MyStory
 * run and recordings, any copy held in quarantine, and its twin assignment.
 *
 * WHAT IS KEPT: a stub under `withdrawals/{sessionId}` with no answers in it:
 * that a sitting under this study code was withdrawn, when, on which survey,
 * and how far it had got. Two reasons. The study has to be able to say how
 * many withdrew. And the iPad uploads a copy of a sitting as it goes, so a
 * copy may still be in flight, or sitting in a handover file; the stub is what
 * refuses it when it arrives (`storeSitting` checks for it in its own
 * transaction).
 *
 * THE STUB IS KEYED BY THE SITTING, not by the participant or their study
 * code. Someone who withdrew may come back the same day or another day and do
 * the survey after all; that is a new sitting with a new id, and nothing here
 * stands in its way.
 */

export const withdrawalNotice = z.object({
  sessionId: z.string().refine(isSessionId, "not a sitting id"),
  studyCode: z.string().max(64).optional(),
  surveyId: z.string().max(128).optional(),
  releaseKey: z.string().max(128).optional(),
  /** How far it had got, as the researcher's panel showed it. Counts only. */
  answered: z.number().int().min(0).max(100_000).optional(),
  total: z.number().int().min(0).max(100_000).optional(),
  /** The iPad's clock when the researcher confirmed. */
  withdrawnAt: z.string().datetime(),
});
export type WithdrawalNotice = z.infer<typeof withdrawalNotice>;

export const withdrawalUpload = z.object({
  deviceId: z.string().optional(),
  sentAt: z.string().optional(),
  study: z.string().optional(),
  withdrawals: z.array(withdrawalNotice).min(1).max(50),
});

/** The stub: everything the study keeps about a withdrawn sitting. No answers, no name. */
export interface WithdrawalDoc {
  sessionId: string;
  study: string;
  studyCode: string | null;
  surveyId: string | null;
  releaseKey: string | null;
  deviceId: string;
  how: "researcher_on_the_day";
  /** Whether the study held a copy when the notice arrived, and how much of one. */
  heldByStudy: boolean;
  eventsDeleted: number;
  answered: number | null;
  total: number | null;
  withdrawnAt: string;
  receivedAt: string;
}

export interface WithdrawalOutcome {
  sessionId: string;
  withdrawn: true;
  /** False when the study never held a copy: the stub is still written, to refuse one arriving later. */
  heldByStudy: boolean;
}

/** What the function needs of Storage: delete everything under a prefix. */
export interface VoiceStore {
  deleteFiles(options: { prefix: string }): Promise<unknown>;
}

/** Whether a sitting has been withdrawn, for the other writers that file things under a sitting's id. */
export async function isWithdrawn(db: FirebaseFirestore.Firestore, study: string, sessionId: string): Promise<boolean> {
  return (await db.doc(paths.withdrawal(study, sessionId)).get()).exists;
}

export const WITHDRAWN_REASON =
  "this sitting was withdrawn at the participant's request and deleted; it is not stored again";

/**
 * Delete one sitting and leave its stub.
 *
 * ONLY THE iPAD THAT HOLDS A SITTING MAY WITHDRAW IT. Any iPad can sign itself
 * in, so "a signed-in device asked" proves nothing; "the device this sitting
 * came from asked" does. A notice for a sitting another device filed is
 * refused. A notice for a sitting the study has never seen is accepted: the
 * iPad had not uploaded it yet, and the stub keeps it that way.
 *
 * The stub, the parent and the chunks the parent counts go in one transaction,
 * so there is no moment at which the sitting is half gone and still readable
 * as whole, and none at which it is gone with nothing to refuse its return.
 * The sweeps after it (stray chunks, quarantine copies, the narrative, the
 * recordings) are safe to repeat, which is what makes the whole call safe to
 * post again: an iPad that never hears the answer sends the notice again.
 */
export async function withdrawSitting(
  db: FirebaseFirestore.Firestore,
  voice: VoiceStore | null,
  study: string,
  notice: WithdrawalNotice,
  deviceId: string,
  now = new Date(),
): Promise<WithdrawalOutcome> {
  const { sessionId } = notice;
  if (!isSessionId(sessionId)) throw new RelayError(400, "unknown", "that is not a sitting's id");
  const parentRef = db.doc(paths.session(study, sessionId));
  const stubRef = db.doc(paths.withdrawal(study, sessionId));

  const held = await db.runTransaction(async (tx) => {
    const [parentSnap, stubSnap] = [await tx.get(parentRef), await tx.get(stubRef)];
    const parent = parentSnap.exists ? (parentSnap.data() as SessionDoc) : null;
    const before = stubSnap.exists ? (stubSnap.data() as WithdrawalDoc) : null;
    if (parent && parent.deviceId !== deviceId) {
      throw new RelayError(403, "auth", "only the iPad a sitting was answered on can withdraw it");
    }
    // A second notice for the same sitting must not weaken the first one's
    // record: it asserts the same thing, and deletes anything that has
    // appeared since, which with the stub in place should be nothing.
    if (!before) {
      tx.set(stubRef, {
        sessionId,
        study,
        studyCode: parent?.studyCode ?? notice.studyCode ?? null,
        surveyId: notice.surveyId ?? null,
        releaseKey: parent?.releaseKey ?? notice.releaseKey ?? null,
        deviceId,
        how: "researcher_on_the_day",
        heldByStudy: parent !== null,
        eventsDeleted: parent?.eventCount ?? 0,
        answered: notice.answered ?? null,
        total: notice.total ?? null,
        withdrawnAt: notice.withdrawnAt,
        receivedAt: now.toISOString(),
      } satisfies WithdrawalDoc);
    }
    if (parent) {
      for (let i = 0; i < (parent.chunkCount ?? 0); i += 1) tx.delete(db.doc(paths.sessionChunk(study, sessionId, i)));
      tx.delete(parentRef);
    }
    return before ? before.heldByStudy : parent !== null;
  });

  // Anything else filed under this sitting. Each is a delete of something that
  // may not exist, so a repeat is harmless.
  for (const stray of await db.collection(paths.sessionChunks(study, sessionId)).listDocuments()) await stray.delete();
  const copies = await db.collection(paths.quarantine(study)).where("sessionId", "==", sessionId).get();
  for (const copy of copies.docs) await copy.ref.delete();
  await db.doc(paths.narrative(study, sessionId)).delete();
  await db.doc(paths.assignment(study, sessionId)).delete();
  if (voice) await voice.deleteFiles({ prefix: `${paths.voiceNotes(study, sessionId)}/` });

  await db.collection(paths.audit(study)).add({
    action: "sitting.withdrawn",
    actor: deviceId,
    deviceId,
    sessionId,
    heldByStudy: held,
    at: FieldValue.serverTimestamp(),
  });
  return { sessionId, withdrawn: true, heldByStudy: held };
}
