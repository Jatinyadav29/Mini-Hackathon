/** Pointer-driven card state, written to the card as CSS custom properties. */
export interface TiltState {
  /** Pointer position across the card, 0–100 (%). */
  mx: number;
  my: number;
  /** Rotation in degrees: rx turns around the Y axis (left/right), ry around X (up/down). */
  rx: number;
  ry: number;
  /** Distance of the pointer from the centre, 0 (centre) to 1 (corner). */
  hyp: number;
  /** Scale. */
  s: number;
}

export const REST: TiltState = { mx: 50, my: 50, rx: 0, ry: 0, hyp: 0, s: 1 };

/** Hover scale from CARD_DESIGNS.md (motion catalogue). */
export const HOVER_SCALE = 1.04;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * Maps a pointer position inside `rect` to a tilt. The card leans towards the
 * pointer: pointer on the right turns the right edge away (rx > 0), pointer at
 * the top tips the top edge away (ry > 0).
 */
export function tiltFromPointer(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  maxTilt: number,
): Omit<TiltState, "s"> {
  const px = clamp((clientX - rect.left) / rect.width, 0, 1);
  const py = clamp((clientY - rect.top) / rect.height, 0, 1);
  const dx = px - 0.5;
  const dy = py - 0.5;
  return {
    mx: px * 100,
    my: py * 100,
    rx: dx * 2 * maxTilt,
    ry: -dy * 2 * maxTilt,
    hyp: clamp(Math.hypot(dx, dy) / Math.SQRT1_2, 0, 1),
  };
}

/** Linear blend between two states (t can overshoot 0–1 for springs). */
export function mixTilt(from: TiltState, to: TiltState, t: number): TiltState {
  const mix = (a: number, b: number) => a + (b - a) * t;
  return {
    mx: mix(from.mx, to.mx),
    my: mix(from.my, to.my),
    rx: mix(from.rx, to.rx),
    ry: mix(from.ry, to.ry),
    hyp: mix(from.hyp, to.hyp),
    s: mix(from.s, to.s),
  };
}

/** Writes a state onto an element as the card's CSS variables. */
export function writeTilt(el: HTMLElement, t: TiltState): void {
  el.style.setProperty("--mx", `${t.mx.toFixed(2)}%`);
  el.style.setProperty("--my", `${t.my.toFixed(2)}%`);
  el.style.setProperty("--px", (t.mx / 100).toFixed(4));
  el.style.setProperty("--py", (t.my / 100).toFixed(4));
  el.style.setProperty("--rx", `${t.rx.toFixed(3)}deg`);
  el.style.setProperty("--ry", `${t.ry.toFixed(3)}deg`);
  el.style.setProperty("--hyp", t.hyp.toFixed(4));
  el.style.setProperty("--s", t.s.toFixed(4));
}
