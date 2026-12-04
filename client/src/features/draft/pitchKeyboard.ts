import type { ClientRect, KeyboardCoordinateGetter } from "@dnd-kit/core";

export type Direction = "up" | "down" | "left" | "right";

export interface SlotPoint {
  id: string;
  x: number;
  y: number;
}

/** Arrow keys (`KeyboardEvent.code`) → direction on the pitch. */
export const ARROW_DIRECTIONS: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};

/**
 * The slot an arrow key should jump to: the closest centre in that direction, inside a cone of
 * about 63° either side, with sideways distance weighted double so a key prefers a straight move.
 * `undefined` when nothing lies that way (the card stays put). Screen coordinates: y grows down.
 */
export function nearestInDirection(
  from: { x: number; y: number },
  slots: readonly SlotPoint[],
  direction: Direction,
): string | undefined {
  let best: { id: string; score: number } | undefined;
  for (const slot of slots) {
    const dx = slot.x - from.x;
    const dy = slot.y - from.y;
    const [along, across] =
      direction === "up"
        ? [-dy, dx]
        : direction === "down"
          ? [dy, dx]
          : direction === "left"
            ? [-dx, dy]
            : [dx, dy];
    // Ignore the slot we're on and anything behind or too far to the side.
    if (along < 1 || Math.abs(across) > along * 2) continue;
    const score = along + Math.abs(across) * 2;
    if (!best || score < best.score) best = { id: slot.id, score };
  }
  return best?.id;
}

const centre = (r: ClientRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

/**
 * dnd-kit keyboard coordinates for the pitch: an arrow key jumps the dragged card onto the
 * nearest slot that way (the default moves 25px per press). Other keys fall through.
 */
export const pitchKeyboardCoordinates: KeyboardCoordinateGetter = (
  event,
  { context: { collisionRect, droppableRects } },
) => {
  const direction = ARROW_DIRECTIONS[event.code];
  if (!direction || !collisionRect) return undefined;
  event.preventDefault();
  const points = [...droppableRects].map(([id, rect]) => ({ id: String(id), ...centre(rect) }));
  const id = nearestInDirection(centre(collisionRect), points, direction);
  const target = id ? droppableRects.get(id) : undefined;
  if (!target) return undefined;
  // Coordinates are the dragged card's top-left: centre it on the target.
  const c = centre(target);
  return { x: c.x - collisionRect.width / 2, y: c.y - collisionRect.height / 2 };
};
