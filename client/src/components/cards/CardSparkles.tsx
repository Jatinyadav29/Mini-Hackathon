import type { CSSProperties } from "react";

/**
 * Sparkle positions (0–1 across the card), delays (s) and scales. Frost twinkles
 * them while on screen; Marble lights the ones near the pointer (glints).
 */
const SPARKLES = [
  { x: 0.62, y: 0.12, d: 0, s: 1 },
  { x: 0.86, y: 0.24, d: 1.3, s: 0.7 },
  { x: 0.48, y: 0.33, d: 2.1, s: 0.85 },
  { x: 0.9, y: 0.47, d: 0.6, s: 0.9 },
  { x: 0.14, y: 0.5, d: 2.7, s: 0.75 },
  { x: 0.7, y: 0.55, d: 1.8, s: 1.1 },
] as const;

/** Small four-point stars over the art (styled per variant). */
const CardSparkles = () => (
  <span className="card-sparkles" aria-hidden>
    {SPARKLES.map(({ x, y, d, s }) => (
      <span
        key={`${x}-${y}`}
        style={
          {
            "--sx": x,
            "--sy": y,
            "--sparkle-delay": `-${d}s`,
            "--sparkle-size": s,
          } as CSSProperties
        }
      />
    ))}
  </span>
);

export default CardSparkles;
