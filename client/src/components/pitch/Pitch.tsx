import type { ReactNode } from "react";
import type { Chemistry } from "@/lib/chemistry";
import { formationSlots } from "@/lib/formation";
import { cn } from "@/lib/utils";
import type { PitchSlot } from "@/types";
import ChemistryBadge from "./ChemistryBadge";
import ChemistryLines from "./ChemistryLines";
import "@/styles/pitch.css";

interface PitchProps {
  /** A formation name; unknown ones fall back to the default. */
  formation: string;
  renderSlot: (slot: PitchSlot) => ReactNode;
  /** Draws link lines under the cards and a chemistry badge on each filled slot. */
  chemistry?: Chemistry;
  /** Extra classes on the root, e.g. a fixed height where the viewport breakpoints don't fit. */
  className?: string;
}

const ENDS = ["top", "bottom"] as const;
const CORNERS = ["tl", "tr", "bl", "br"] as const;

/**
 * The night pitch plus the formation's slots, each centred on its `x`/`y`. The slot area is
 * inset by about half a slot, so slots at 0 or 100 still sit inside the pitch. Each slot is a
 * size container, so a `fluid` PlayerCard inside fills its width. Markings: styles/pitch.css.
 */
export default function Pitch({ formation, renderSlot, chemistry, className }: PitchProps) {
  return (
    <div
      data-formation={formation}
      className={cn("relative isolate h-150 sm:h-190 md:h-210", className)}
    >
      {/* Depth: a static blurred layer. A drop-shadow filter here would repaint with every card animation. */}
      <span aria-hidden className="absolute inset-x-6 top-8 -bottom-4 -z-20 bg-black/55 blur-2xl" />
      {/* HUD frame: a 1px rim lit from the top-left, with the pitch inset inside the same cut. */}
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(155deg,var(--hud-edge-strong),var(--hud-edge)_25%,rgb(255_255_255/0.06)_60%,var(--hud-edge))] [--cut:28px] chamfer"
      />
      <div className="pitch absolute inset-px overflow-hidden [--cut:27.5px] chamfer">
        <PitchContent formation={formation} renderSlot={renderSlot} chemistry={chemistry} />
      </div>
    </div>
  );
}

function PitchContent({ formation, renderSlot, chemistry }: PitchProps) {
  const slots = formationSlots(formation);

  return (
    <>
      <div className="pitch-field" aria-hidden>
        <span className="pitch-halfway" />
        <span className="pitch-circle" />
        <span className="pitch-spot" data-at="centre" />
        {ENDS.map((end) => (
          <span key={`box-${end}`} className="pitch-box" data-at={end} />
        ))}
        {ENDS.map((end) => (
          <span key={`six-${end}`} className="pitch-six" data-at={end} />
        ))}
        {ENDS.map((end) => (
          <span key={`spot-${end}`} className="pitch-spot" data-at={end} />
        ))}
        {ENDS.map((end) => (
          <span key={`arc-${end}`} className="pitch-arc" data-at={end} />
        ))}
        {CORNERS.map((c) => (
          <span key={c} className="pitch-corner" data-at={c} />
        ))}
      </div>
      {ENDS.map((end) => (
        <span key={end} className="pitch-goal" data-at={end} aria-hidden />
      ))}

      <div className="absolute inset-x-4 inset-y-14 sm:inset-x-10 sm:inset-y-24 md:inset-x-16 md:inset-y-26">
        {chemistry && <ChemistryLines slots={slots} links={chemistry.links} />}
        {slots.map((slot) => {
          const slotChemistry = chemistry?.slots[slot.id];
          return (
            <div
              key={slot.id}
              data-slot={slot.id}
              className="@container absolute w-[clamp(3.5rem,16%,6rem)] -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
            >
              {renderSlot(slot)}
              {slotChemistry && <ChemistryBadge slot={slot} chemistry={slotChemistry} />}
            </div>
          );
        })}
      </div>
    </>
  );
}
