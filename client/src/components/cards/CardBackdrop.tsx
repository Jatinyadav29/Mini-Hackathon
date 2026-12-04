import type { CSSProperties } from "react";

/**
 * A scene behind the art: a static clipping box with moving slices inside
 * (Neon's grid floor, Halftone's speed lines, Nation's flag). Each slice gets
 * --slice (its index) and --slices; variants move them by transform only.
 */
const CardBackdrop = ({ slices = 1 }: { slices?: number }) => (
  <span className="card-backdrop" aria-hidden style={{ "--slices": slices } as CSSProperties}>
    {Array.from({ length: slices }, (_, i) => (
      <span key={i} style={{ "--slice": i } as CSSProperties} />
    ))}
  </span>
);

export default CardBackdrop;
