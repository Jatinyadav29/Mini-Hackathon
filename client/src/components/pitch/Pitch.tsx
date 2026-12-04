import type { ReactNode } from "react";
import { formationSlots } from "@/lib/formation";
import type { PitchSlot } from "@/types";

interface PitchProps {
  /** A formation name; unknown ones fall back to the default. */
  formation: string;
  renderSlot: (slot: PitchSlot) => ReactNode;
}

/**
 * The pitch markings plus the formation's slots, each centred on its `x`/`y`. The slot area is
 * inset by about half a slot, so slots at 0 or 100 still sit inside the pitch.
 */
export default function Pitch({ formation, renderSlot }: PitchProps) {
  return (
    <div
      data-formation={formation}
      className="relative h-150 overflow-hidden rounded-3xl border border-emerald-900/50 bg-linear-to-b from-[#051a11] via-[#020e08] to-[#000000] shadow-2xl sm:h-190 md:h-210"
    >
      <div className="pointer-events-none absolute inset-2 rounded-2xl border-2 border-emerald-500/10 sm:inset-4" />
      <div className="pointer-events-none absolute top-1/2 right-0 left-0 border-t border-emerald-500/10" />
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-32 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full border border-emerald-500/10 sm:h-48 sm:w-48 md:h-56 md:w-56" />
      <div className="pointer-events-none absolute top-2 left-1/2 h-20 w-48 -translate-x-1/2 rounded-b-2xl border-x border-b border-emerald-500/10 sm:h-28 sm:w-64 md:h-32 md:w-80" />
      <div className="pointer-events-none absolute bottom-2 left-1/2 h-20 w-48 -translate-x-1/2 rounded-t-2xl border-x border-t border-emerald-500/10 sm:h-28 sm:w-64 md:h-32 md:w-80" />

      <div className="absolute inset-x-4 inset-y-14 sm:inset-x-10 sm:inset-y-24 md:inset-x-16 md:inset-y-26">
        {formationSlots(formation).map((slot) => (
          <div
            key={slot.id}
            data-slot={slot.id}
            className="absolute w-[clamp(3.5rem,16%,6.5rem)] -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
          >
            {renderSlot(slot)}
          </div>
        ))}
      </div>
    </div>
  );
}
