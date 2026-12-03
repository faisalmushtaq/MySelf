import { useState } from "react";

/**
 * The researcher's wrap-up (D-70): opened mid-sitting with five taps on the
 * progress bar, for when the session is over and the
 * participant has not finished. Everything answered is kept; the questions
 * not reached are recorded as such, and the sitting is marked as ended by a
 * researcher, with the reason, so the dashboard can tell it apart from someone
 * who walked away.
 *
 * And the withdrawal on the day (D-109): a participant who stops and wants
 * what they answered removed. A second screen, a typed word and a separate
 * button, because it deletes a sitting for good and sits two taps from
 * "End the sitting", which keeps it.
 */

export const WRAP_UP_REASONS = [
  { key: "time", label: "Time's up" },
  { key: "participant_stopped", label: "The participant asked to stop" },
  { key: "distress", label: "The participant was upset or unwell" },
  { key: "technical", label: "Technical problem" },
  { key: "other", label: "Something else" },
] as const;

export type WrapUpReason = (typeof WRAP_UP_REASONS)[number]["key"];

export interface WrapUpPanelProps {
  answered: number;
  total: number;
  busy: boolean;
  onEnd: (reason: WrapUpReason) => void;
  onCancel: () => void;
  /** Pause instead (D-73): headsets going on, say. */
  onPause: () => void;
  /** End the sitting and delete what was answered (D-109): a withdrawal on the day. */
  onWithdraw: () => void;
}

/** What a researcher types to confirm a deletion, so a stray tap cannot do it. */
export const WITHDRAW_WORD = "DELETE";

export function WrapUpPanel({ answered, total, busy, onEnd, onCancel, onPause, onWithdraw }: WrapUpPanelProps) {
  const [reason, setReason] = useState<WrapUpReason>("time");
  const [deleting, setDeleting] = useState(false);
  const [typed, setTyped] = useState("");
  if (deleting) {
    return (
      <div className="wrapup-overlay" role="dialog" aria-modal="true" aria-labelledby="withdraw-title">
        <div className="wrapup-card">
          <h2 id="withdraw-title">Delete this participant&rsquo;s answers?</h2>
          <p>
            Only do this if the participant has asked for their answers to be removed. The {answered} answers given in this sitting, with the name, date of
            birth and address, are deleted from this iPad now, and from the study&rsquo;s records as soon as this iPad is online.
          </p>
          <p>
            <strong>This cannot be undone.</strong> They can still take part later: starting again with their code begins a new survey from the first
            question.
          </p>
          <label className="wrapup-confirm">
            Type {WITHDRAW_WORD} to confirm
            <input
              type="text"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoCapitalize="characters"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              disabled={busy}
            />
          </label>
          <div className="wrapup-actions">
            <button
              type="button"
              className="wrapup-back"
              onClick={() => {
                setDeleting(false);
                setTyped("");
              }}
              disabled={busy}
            >
              Go back, keep the answers
            </button>
            <button type="button" className="wrapup-delete" onClick={onWithdraw} disabled={busy || typed.trim().toUpperCase() !== WITHDRAW_WORD}>
              {busy ? "Deleting…" : "Delete their answers"}
            </button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="wrapup-overlay" role="dialog" aria-modal="true" aria-labelledby="wrapup-title">
      <div className="wrapup-card">
        <h2 id="wrapup-title">Researcher</h2>
        <div className="wrapup-pause">
          <p>
            <strong>Need a few minutes?</strong> Pause the survey while the headset goes on. The screen shows only &ldquo;Paused&rdquo;, and
            the survey carries on where it was.
          </p>
          <button type="button" className="wrapup-back" onClick={onPause} disabled={busy}>
            Pause the survey
          </button>
        </div>
        <h3>End this sitting?</h3>
        <p>
          {answered} of about {total} questions answered. Everything answered is kept, and the rest are recorded as not reached. The participant then sees a
          thank-you screen.
        </p>
        <fieldset className="wrapup-reasons">
          <legend>Why is it ending?</legend>
          {WRAP_UP_REASONS.map((r) => (
            <label key={r.key}>
              <input type="radio" name="wrapup-reason" checked={reason === r.key} onChange={() => setReason(r.key)} />
              {r.label}
            </label>
          ))}
        </fieldset>
        {reason === "participant_stopped" || reason === "distress" ? (
          <p className="hint">
            Their answers are kept. If they want them removed, use &ldquo;Delete their answers&rdquo; below instead.
          </p>
        ) : null}
        <div className="wrapup-actions">
          <button type="button" className="wrapup-back" onClick={onCancel} disabled={busy}>
            Back to the survey
          </button>
          <button type="button" className="wrapup-end" onClick={() => onEnd(reason)} disabled={busy}>
            {busy ? "Ending…" : "End the sitting"}
          </button>
        </div>
        <div className="wrapup-withdraw">
          <p>
            <strong>Do they want their answers removed?</strong> This ends the sitting and deletes everything they answered. They can start again another
            time.
          </p>
          <button type="button" className="wrapup-delete-open" onClick={() => setDeleting(true)} disabled={busy}>
            Delete their answers…
          </button>
        </div>
      </div>
    </div>
  );
}
