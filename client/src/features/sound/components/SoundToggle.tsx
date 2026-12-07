import { Volume2, VolumeX } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { cn } from "@/lib/utils";
import { playCue, setSoundEnabled } from "../engine";
import { toggleSound } from "../soundSlice";

/**
 * The HUD bar's sound switch. Muted by default; turning it on plays a confirm right away,
 * inside the click, which is also what lets the browser start audio.
 */
export default function SoundToggle({ className }: { className?: string }) {
  const enabled = useAppSelector((s) => s.sound.enabled);
  const dispatch = useAppDispatch();

  const onClick = () => {
    const next = !enabled;
    // Set the engine now, not in UiSounds' effect, so the cue plays inside this gesture.
    setSoundEnabled(next);
    dispatch(toggleSound());
    if (next) playCue("confirm");
  };

  const Icon = enabled ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      data-sound="none"
      aria-pressed={enabled}
      aria-label="UI sounds"
      title={enabled ? "Sound on" : "Sound off"}
      onClick={onClick}
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-control transition-colors duration-(--dur-fast) outline-none hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring/60",
        enabled ? "text-volt" : "text-dim hover:text-fg",
        className,
      )}
    >
      <Icon aria-hidden className="size-5" />
    </button>
  );
}
