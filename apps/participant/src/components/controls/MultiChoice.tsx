import { Illustration } from "../illustrations.js";
import type { ControlProps } from "./shared.js";

export function MultiChoice({ item, scale, value, onAnswer }: ControlProps) {
  if (item.responseType !== "multi_choice" || !scale) return null;
  const selected = value?.kind === "multi" ? value.codes : [];
  const max = item.maxSelections;

  const toggle = (code: number) => {
    const next = selected.includes(code) ? selected.filter((c) => c !== code) : [...selected, code];
    if (max !== undefined && next.length > max) return;
    onAnswer({ kind: "multi", codes: next }, false);
  };

  const hint =
    max !== undefined ? (
      <p className="hint" aria-live="polite">
        Choose up to {max} — {selected.length} selected
      </p>
    ) : null;

  // Pictured options (hairstyle, D-99) are tiles chosen by looking, as the
  // single-choice grid is; any number can be ticked.
  if (scale.options.some((o) => o.illustration)) {
    return (
      // A long set (hairstyle has 19) is laid out denser, and wider than the
      // text column, so it still fits one iPad screen (D-108).
      <div className={`tile-grid${scale.options.length > 12 ? " dense" : ""}`} role="group" aria-label={item.stem.text}>
        {hint}
        {scale.options.map((o) => {
          const on = selected.includes(o.code);
          return (
            <button
              key={o.code}
              type="button"
              role="checkbox"
              aria-checked={on}
              aria-label={o.description ? `${o.label} — ${o.description}` : o.label}
              className={`tile${on ? " selected" : ""}${o.illustration ? "" : " plain"}`}
              onClick={() => toggle(o.code)}
            >
              {o.illustration && (
                <span className="tile-art">
                  <Illustration token={o.illustration} />
                </span>
              )}
              <span className="tile-label">{o.label}</span>
              {o.description && <span className="tile-desc">{o.description}</span>}
              {on && (
                <span className="tile-tick" aria-hidden="true">
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="cards" role="group" aria-label={item.stem.text}>
      {hint}
      {scale.options.map((o) => {
        const on = selected.includes(o.code);
        return (
          <button
            key={o.code}
            type="button"
            role="checkbox"
            aria-checked={on}
            className={`card${on ? " selected" : ""}`}
            onClick={() => toggle(o.code)}
          >
            <span className="card-label">{o.label}</span>
            {on && (
              <span className="tick" aria-hidden="true">
                ✓
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
