import { useCallback, useEffect, useRef, type PointerEvent } from "react";
import { animate, useReducedMotionConfig, type AnimationPlaybackControls } from "motion/react";
import { spring } from "@/lib/motion";
import { useFinePointer } from "@/components/motion/useFinePointer";
import { HOVER_SCALE, REST, mixTilt, tiltFromPointer, writeTilt, type TiltState } from "./tilt";

interface Options {
  /** Turn the effect on. It also stays off for touch and reduced motion. */
  enabled?: boolean;
  /** Max rotation in degrees (CARD_DESIGNS: ≤ 12). */
  maxTilt?: number;
}

/**
 * Pointer tilt + glare for a card. Writes `--mx --my --rx --ry --hyp --s`
 * (plus `--px --py` as 0–1) on the element, at most once per frame, and eases
 * back to rest with a Motion spring on leave. No React state, no re-renders.
 */
export function usePointerTilt<T extends HTMLElement>({
  enabled = true,
  maxTilt = 12,
}: Options = {}) {
  const ref = useRef<T>(null);
  const current = useRef<TiltState>({ ...REST });
  const target = useRef<TiltState>({ ...REST });
  const frame = useRef(0);
  const anim = useRef<AnimationPlaybackControls | null>(null);

  const reducedMotion = useReducedMotionConfig();
  const finePointer = useFinePointer();
  const active = enabled && finePointer && !reducedMotion;

  const stop = useCallback(() => {
    anim.current?.stop();
    anim.current = null;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
  }, []);

  const commit = useCallback((state: TiltState) => {
    current.current = state;
    if (ref.current) writeTilt(ref.current, state);
  }, []);

  /** Leave: spring every value from wherever the card is back to rest. */
  const springToRest = useCallback(() => {
    stop();
    const from = { ...current.current };
    anim.current = animate(0, 1, {
      type: "spring",
      ...spring.soft,
      onUpdate: (t) => commit(mixTilt(from, REST, t)),
    });
  }, [commit, stop]);

  const onPointerEnter = useCallback(
    (e: PointerEvent<T>) => {
      if (!active || e.pointerType === "touch") return;
      // Enter: spring only the scale; pointer moves keep driving the rotation meanwhile.
      stop();
      anim.current = animate(current.current.s, HOVER_SCALE, {
        type: "spring",
        ...spring.press,
        onUpdate: (s) => commit({ ...current.current, s }),
      });
    },
    [active, commit, stop],
  );

  const onPointerMove = useCallback(
    (e: PointerEvent<T>) => {
      if (!active || e.pointerType === "touch" || !ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      target.current = { ...tiltFromPointer(e.clientX, e.clientY, rect, maxTilt), s: 1 };
      if (frame.current) return;
      frame.current = requestAnimationFrame(() => {
        frame.current = 0;
        commit({ ...target.current, s: current.current.s });
      });
    },
    [active, commit, maxTilt],
  );

  const onPointerLeave = useCallback(() => {
    if (!active) return;
    springToRest();
  }, [active, springToRest]);

  // Snap to rest when the effect turns off (reduced motion switched on, etc.) and on unmount.
  useEffect(() => {
    if (!active) {
      stop();
      commit({ ...REST });
    }
    return stop;
  }, [active, commit, stop]);

  return { ref, active, handlers: { onPointerEnter, onPointerMove, onPointerLeave } };
}
