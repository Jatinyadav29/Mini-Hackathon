import type { CSSProperties } from "react";

/** Ember count and per-ember position/timing, as CSS vars (styles/cards/obsidian.css). */
const EMBERS = [
  { x: 12, d: 0, t: 5.2, s: 1 },
  { x: 27, d: 2.6, t: 6.4, s: 0.7 },
  { x: 41, d: 1.1, t: 4.8, s: 0.85 },
  { x: 55, d: 3.9, t: 5.8, s: 1.1 },
  { x: 68, d: 0.6, t: 6.9, s: 0.75 },
  { x: 80, d: 2.1, t: 5.4, s: 0.95 },
  { x: 90, d: 4.4, t: 6.1, s: 0.65 },
  { x: 34, d: 4.9, t: 5.6, s: 0.9 },
] as const;

/** Faint embers drifting up the card. They only move while the card has [data-ambient]. */
const CardEmbers = () => (
  <span className="card-embers" aria-hidden>
    {EMBERS.map(({ x, d, t, s }) => (
      <span
        key={`${x}-${d}`}
        style={
          {
            "--ember-x": `${x}%`,
            "--ember-delay": `-${d}s`,
            "--ember-dur": `${t}s`,
            "--ember-size": s,
          } as CSSProperties
        }
      />
    ))}
  </span>
);

export default CardEmbers;
