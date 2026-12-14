import type { ReactNode } from "react";
import type { ReleaseManifest } from "@myself/schema";
import type { AccessibilityPreferences } from "../lib/accessibility.js";
import type { StoredSessionCounts } from "../lib/db.js";
import { EVICTION_CAP_DAYS, type Durability } from "../lib/durability.js";

/**
 * The neutral screen an iPad sits on between participants: the study code,
 * reading settings, and — for staff — the build line and the handover panel.
 *
 * Everything it shows comes from App, and everything it changes goes back
 * through a callback, so a sitting that starts and ends in between leaves the
 * code, the settings and an open handover panel exactly as they were.
 */
/**
 * What the start screen says to staff about the survey (D-56, docs/16 §11.3).
 *
 * `blocking` when there is nothing this iPad should start: a link it has been
 * given and has not yet been able to check, or a survey with nothing on the
 * device to run. Then the message stands where the code and Start would be, and
 * nothing of another survey's (its label, its instructions, its contact) is
 * shown under this one's name. Otherwise it sits above the code, and can be put
 * away once read.
 */
export interface StartNotice {
  blocking: boolean;
  text: string;
  dismiss?: () => void;
}

/**
 * What the empty code box says, whatever the release's `placeholder` is.
 *
 * Releases to r9 carry `NDC0042`, which is a perfectly valid code, and a code
 * shown on every iPad is the first one anybody tries. So the box shows words,
 * never a code, and an example in the release's format hint is swapped for
 * `CODE_EXAMPLE`, whose letters no study issues. The releases themselves are
 * frozen and hashed, so this is done here rather than in them.
 */
export const CODE_PLACEHOLDER = "Type your code here";

/**
 * The study code a sitting carries when its survey asks for none (D-110): a
 * survey opened by its link on the person's own phone or computer, where there
 * is no research team to hand out a code. Who it is comes from the name and
 * date of birth inside the survey, as always (D-52).
 */
export const NO_CODE = "ONLINE";
export const CODE_EXAMPLE = "ABC1234";

/** The release's hint with its own example code, if it quotes one, replaced by `CODE_EXAMPLE`. */
export function codeHint(rule: NonNullable<ReleaseManifest["composition"]["participantCode"]>): string {
  const example = rule.placeholder?.trim();
  return example ? rule.hint.split(example).join(CODE_EXAMPLE) : rule.hint;
}

export interface StartScreenProps {
  notice?: StartNotice | null;
  /** `study/survey` when the iPad runs a survey other than this build's default, for the build line. */
  surveyLabel?: string | null;
  /** The release's short label for participants ("Leeds schools · 2026"), if it has one. */
  studyLabel: string | undefined;
  /** The release's rule for the study code: its format, label and instructions. */
  codeRule: ReleaseManifest["composition"]["participantCode"];
  /** Ethics reference and contact address, shown quietly at the foot. */
  contact: ReleaseManifest["composition"]["contact"];
  releaseVersion: string;
  releaseHash: string | undefined;
  /** Whether that release is the one built into the app or one downloaded from the study. */
  releaseBuiltIn: boolean;
  code: string;
  codeError: string | null;
  onCodeChange: (code: string) => void;
  onCodeErrorClear: () => void;
  /** A start is under way, so Start cannot be pressed twice. */
  busy: boolean;
  onStart: () => Promise<void>;
  /** "Carry on a survey I started" (D-97): asks for the first name and date of birth. */
  onResume?: () => Promise<void>;
  accessibility: AccessibilityPreferences;
  onAccessibilityChange: (patch: Partial<AccessibilityPreferences>) => void;
  durability: Durability | null;
  counts: StoredSessionCounts;
  /** A tap on the build line; App counts them to open the handover panel. */
  onBuildLineTap: () => void;
  /** The handover panel, when it is open. It sits below the build line. */
  children?: ReactNode;
}

export function StartScreen({
  notice = null,
  surveyLabel = null,
  studyLabel,
  codeRule,
  contact,
  releaseVersion,
  releaseHash,
  releaseBuiltIn,
  code,
  codeError,
  onCodeChange,
  onCodeErrorClear,
  busy,
  onStart,
  onResume,
  accessibility,
  onAccessibilityChange,
  durability,
  counts,
  onBuildLineTap,
  children,
}: StartScreenProps) {
  const blocked = notice?.blocking === true;
  return (
    <div className="screen start">
      <h1 className="brand">MySelf</h1>
      {/* The survey version under the name, so staff can see at a glance which
          one an iPad is running (it replaced the "MyThoughts" line, D-58). */}
      <p className="subbrand">Version {releaseVersion}</p>
      {!blocked && studyLabel && <p className="study-title">{studyLabel}</p>}
      {notice && (
        <div className={`survey-notice${blocked ? " blocking" : ""}`} role="status">
          <p>{notice.text}</p>
          {notice.dismiss && (
            <button type="button" className="secondary" onClick={notice.dismiss}>
              OK
            </button>
          )}
        </div>
      )}
      {!blocked && (
        <>
      {/* The code the research team issued, entered once before anything
          else. It used to be asked again mid-survey; now it is captured
          here and carried through, so nobody types it twice. */}
      {codeRule?.instructions && <p className="start-instructions">{codeRule.instructions}</p>}
      {/* No code rule: a survey for people's own devices, started without one (D-110). */}
      {codeRule && <label className="field code-field">
        <span className="field-label">{codeRule?.label ?? "Your participant code"}</span>
        <input
          className="text-input code"
          value={code}
          placeholder={CODE_PLACEHOLDER}
          autoCapitalize="characters"
          autoComplete="off"
          aria-invalid={codeError !== null}
          maxLength={16}
          onChange={(e) => {
            // Codes are letters and digits only; punctuation and spaces
            // are dropped as they are typed rather than rejected later.
            onCodeChange(e.target.value.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 16));
            if (codeError) onCodeErrorClear();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") void onStart();
          }}
        />
        {codeError && (
          <span className="error" role="alert">
            {codeError}
          </span>
        )}
      </label>}
      {!codeRule && codeError && (
        <p className="error" role="alert">
          {codeError}
        </p>
      )}
      <button type="button" className="next big" disabled={(codeRule ? code.trim().length < 2 : false) || busy} onClick={() => void onStart()}>
        Start
      </button>
      {/* Its own button (D-97): a code can be shared by a whole group, so Start
          always starts a new survey, and carrying one on asks who it is. */}
      {onResume && (
        <button type="button" className="decline resume-start" disabled={(codeRule ? code.trim().length < 2 : false) || busy} onClick={() => void onResume()}>
          Carry on a survey I started
        </button>
      )}
        </>
      )}
      <details className="reading-settings">
        <summary>Reading settings</summary>
        <p className="reading-settings-intro">Choose the display that feels clearest. These preferences stay on this device and are never included in study data.</p>
        <div className="reading-settings-row">
          <span className="reading-settings-label">Text size</span>
          <div className="reading-settings-options" role="group" aria-label="Text size">
            {(["default", "large", "extra_large"] as const).map((size) => (
              <button
                key={size}
                type="button"
                className={`reading-settings-choice ${accessibility.textSize === size ? "selected" : ""}`}
                aria-pressed={accessibility.textSize === size}
                onClick={() => onAccessibilityChange({ textSize: size })}
              >
                {size === "default" ? "Default" : size === "large" ? "Large" : "Extra large"}
              </button>
            ))}
          </div>
        </div>
        <div className="reading-settings-row">
          <span className="reading-settings-label">Contrast</span>
          <div className="reading-settings-options" role="group" aria-label="Contrast">
            {(["standard", "high", "dark"] as const).map((contrast) => (
              <button
                key={contrast}
                type="button"
                className={`reading-settings-choice ${accessibility.contrast === contrast ? "selected" : ""}`}
                aria-pressed={accessibility.contrast === contrast}
                onClick={() => onAccessibilityChange({ contrast })}
              >
                {contrast === "standard" ? "Standard" : contrast === "high" ? "High" : "Dark"}
              </button>
            ))}
          </div>
        </div>
        <label className="reading-settings-toggle">
          <input
            type="checkbox"
            checked={accessibility.dyslexiaFriendly}
            onChange={(event) => onAccessibilityChange({ dyslexiaFriendly: event.target.checked })}
          />
          <span>Dyslexia-friendly reading mode</span>
        </label>
      </details>
      {/*
        Addressed to whoever set this iPad up, on the screen they are looking at
        when they do it — because the one action that prevents the loss has to be
        taken before any data exists, and the panel that explains it is behind a
        five-tap gesture only a researcher knows. It sits with the build line,
        which is already staff-facing text on this screen, and it disappears the
        moment either protection is in place.
      */}
      {/* Not on a survey for people's own devices (no code rule, D-110): they are not setting up an iPad. */}
      {durability?.atRisk && codeRule && (
        <p className="hint warn setup-note">
          Before using this iPad for real sittings: tap Share, then <strong>Add to Home Screen</strong>, and open MySelf from there. Safari deletes a website's saved data after {EVICTION_CAP_DAYS} days of not being opened; an app on the Home Screen keeps it.
        </p>
      )}
      <p className="hint demo-note" onClick={() => onBuildLineTap()}>
        Preview build · {surveyLabel ? <>survey {surveyLabel} · </> : null}
        {blocked && surveyLabel ? "not loaded" : <>release {releaseVersion} ({releaseBuiltIn ? "built in" : "downloaded"}) · {releaseHash?.slice(7, 19)}</>} ·{" "}
        {counts.awaitingSync + counts.syncFailed} session{counts.awaitingSync + counts.syncFailed === 1 ? "" : "s"} awaiting sync · {counts.syncedVerified} verified · build{" "}
        {__BUILD_STAMP__}
      </p>
      {children}
      {!blocked && contact && (
        <p className="start-footer">
          {contact.ethicsReference && <>Ethics reference {contact.ethicsReference}. </>}
          Any questions, email <a href={`mailto:${contact.email}`}>{contact.email}</a>.
          {contact.note && <> {contact.note}</>}
        </p>
      )}
    </div>
  );
}
