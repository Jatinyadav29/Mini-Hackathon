import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PitchSlot } from "@/types";

interface EmptySlotProps {
  slot: PitchSlot;
  /** Draft slots invite a pick (plus key, lit rim on hover/focus); the squad viewer's are inert. */
  pickable?: boolean;
  /** A dragged card is over it. */
  over?: boolean;
  className?: string;
}

/**
 * An unfilled slot as a HUD socket: the same 5:7 box as a card (so the formation doesn't shift
 * when it fills), chamfered, with a faint rim that lights brand on hover/focus and volt while a
 * card is dragged over it. The lit rims fade in (opacity), so colours never animate. Sized in
 * cqi off the slot (a size container), like the fluid card. Hover/focus come from a `group`
 * parent (the slot's button).
 */
export default function EmptySlot({
  slot,
  pickable = false,
  over = false,
  className,
}: EmptySlotProps) {
  return (
    <div
      data-over={over || undefined}
      className={cn(
        "group/slot relative isolate flex aspect-5/7 w-full flex-col items-center justify-center gap-[7cqi] text-center [--cut:16cqi]",
        className,
      )}
    >
      {/* Rim: resting, then brand (hover/focus) and volt (drag over) fading in on top. */}
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(160deg,rgb(255_255_255/0.34),rgb(255_255_255/0.1)_45%,rgb(255_255_255/0.22))] chamfer"
      />
      {pickable && (
        <span
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(160deg,var(--brand-bright),rgb(111_155_255/0.45)_50%,var(--brand-bright))] opacity-0 transition-opacity duration-(--dur-fast) chamfer group-hover:opacity-100 group-focus-visible:opacity-100"
        />
      )}
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-volt opacity-0 transition-opacity duration-(--dur-fast) chamfer group-data-over/slot:opacity-100"
      />
      {/* Fill, inset by the rim. */}
      <span
        aria-hidden
        className="absolute inset-[max(1px,1.2cqi)] -z-10 bg-[linear-gradient(180deg,rgb(12_20_40/0.78),rgb(3_6_15/0.62))] [--cut:15cqi] chamfer"
      />
      <span
        aria-hidden
        className="absolute inset-[max(1px,1.2cqi)] -z-10 bg-brand-soft opacity-0 transition-opacity duration-(--dur-fast) [--cut:15cqi] chamfer group-data-over/slot:opacity-100"
      />

      {pickable && (
        <span className="flex size-[36cqi] items-center justify-center bg-white/6 text-dim shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)] [--cut:9cqi] chamfer group-hover:text-brand-bright group-focus-visible:text-brand-bright group-data-over/slot:text-volt">
          <Plus className="size-[60%]" aria-hidden />
        </span>
      )}
      <span className="font-display text-[20cqi] leading-none font-bold tracking-wider text-dim uppercase">
        {slot.posCode}
      </span>
    </div>
  );
}
