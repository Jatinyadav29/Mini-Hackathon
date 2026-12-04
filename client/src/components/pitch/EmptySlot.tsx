import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PitchSlot } from "@/types";

interface EmptySlotProps {
  slot: PitchSlot;
  /** Draft slots invite a pick (plus icon, hover); the squad viewer's are inert. */
  pickable?: boolean;
  /** A dragged card is over it. */
  over?: boolean;
  className?: string;
}

/**
 * An unfilled slot, the same 5:7 box as a card so the formation doesn't shift when it fills.
 * Sized in cqi off the slot (a size container), like the fluid card.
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
        "flex aspect-5/7 w-full flex-col items-center justify-center gap-[6cqi] rounded-[14cqi] border-2 border-dashed border-pitch-line bg-black/25 text-center",
        pickable &&
          "group-hover:border-brand-bright/70 group-hover:bg-black/40 group-focus-visible:border-brand-bright",
        "data-over:border-brand-bright data-over:bg-brand-soft",
        className,
      )}
    >
      {pickable && (
        <span className="flex size-[34cqi] items-center justify-center rounded-full border border-white/10 bg-white/5 text-dim group-hover:text-brand-bright">
          <Plus className="size-[60%]" aria-hidden />
        </span>
      )}
      <span className="font-num text-[17cqi] leading-none font-bold tracking-wider text-dim uppercase">
        {slot.posCode}
      </span>
    </div>
  );
}
