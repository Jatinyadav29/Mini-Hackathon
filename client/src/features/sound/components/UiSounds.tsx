import { useEffect } from "react";
import { useAppSelector } from "@/app/hooks";
import { CUES, type CueName } from "../cues";
import { playCue, setSoundEnabled } from "../engine";
import { writeSoundPref } from "../soundSlice";

const isCue = (name: string | undefined): name is CueName => !!name && name in CUES;

/**
 * Mounted once in the app shell. Keeps the engine and localStorage in step with the setting,
 * and plays the ambient cues through delegated listeners, so components only add attributes:
 * - a click on a `GameButton` plays **press**; `data-sound="<cue>"` on any clickable picks
 *   another cue ("back" on close buttons), `data-sound="none"` silences it;
 * - mouse hover or keyboard focus entering a `data-tick` element plays **tick**.
 * Cues tied to an outcome (confirm on save, reveal, rank up) are played where it happens.
 */
export default function UiSounds() {
  const enabled = useAppSelector((s) => s.sound.enabled);

  useEffect(() => {
    setSoundEnabled(enabled);
    writeSoundPref(enabled);
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    let lastTick: Element | null = null;

    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.('[data-sound], [data-slot="game-button"]');
      if (!el) return;
      const named = el.getAttribute("data-sound") ?? undefined;
      if (named === undefined) playCue("press");
      else if (isCue(named)) playCue(named);
    };

    const tickOn = (target: EventTarget | null) => {
      const tile = (target as Element | null)?.closest?.("[data-tick]") ?? null;
      if (tile && tile !== lastTick) playCue("tick");
      lastTick = tile;
    };
    // Mouse only: on touch a tap would tick and press at once.
    const onOver = (e: PointerEvent) => {
      if (e.pointerType === "mouse") tickOn(e.target);
    };
    const onFocus = (e: FocusEvent) => {
      const el = e.target as Element | null;
      if (el?.matches?.(":focus-visible")) tickOn(el);
    };

    document.addEventListener("click", onClick, true);
    document.addEventListener("pointerover", onOver);
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("focusin", onFocus);
    };
  }, [enabled]);

  return null;
}
