import { Fragment, type ReactNode } from "react";
import { FORMATION_433 } from "@/lib/formation";
import type { PitchSlot, PlayerPosition } from "@/types";

/** Layout per line; `innerClassName` adds a wrapper (used to keep the lone keeper narrow). */
const LINE_LAYOUT: Record<PlayerPosition, { className: string; innerClassName?: string }> = {
  FWD: {
    className:
      "relative z-10 mx-auto my-2 grid w-full max-w-4xl grid-cols-3 gap-2 sm:my-4 sm:gap-4 md:gap-6 lg:gap-8",
  },
  MID: {
    className:
      "relative z-10 mx-auto my-2 grid w-full max-w-4xl grid-cols-3 gap-2 sm:my-4 sm:gap-4 md:gap-6 lg:gap-8",
  },
  DEF: {
    className:
      "relative z-10 mx-auto my-2 grid w-full max-w-5xl grid-cols-4 gap-1.5 sm:my-4 sm:gap-3 md:gap-5 lg:gap-6",
  },
  GK: {
    className: "relative z-10 mx-auto my-2 flex w-full max-w-xs justify-center sm:my-4",
    innerClassName: "w-1/3 sm:w-44 md:w-48",
  },
};

interface PitchProps {
  renderSlot: (slot: PitchSlot) => ReactNode;
}

/** The pitch markings plus one row per formation line; callers decide how each slot looks. */
export default function Pitch({ renderSlot }: PitchProps) {
  return (
    <div className="relative flex min-h-170 flex-col justify-between overflow-hidden rounded-3xl border border-emerald-900/50 bg-linear-to-b from-[#051a11] via-[#020e08] to-[#000000] p-3 shadow-2xl sm:min-h-195 sm:p-6 md:min-h-210 md:p-8 lg:p-10">
      <div className="pointer-events-none absolute inset-2 rounded-2xl border-2 border-emerald-500/10 sm:inset-4" />
      <div className="pointer-events-none absolute top-1/2 right-0 left-0 border-t border-emerald-500/10" />
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-32 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full border border-emerald-500/10 sm:h-48 sm:w-48 md:h-56 md:w-56" />
      <div className="pointer-events-none absolute top-2 left-1/2 h-20 w-48 -translate-x-1/2 rounded-b-2xl border-x border-b border-emerald-500/10 sm:h-28 sm:w-64 md:h-32 md:w-80" />
      <div className="pointer-events-none absolute bottom-2 left-1/2 h-20 w-48 -translate-x-1/2 rounded-t-2xl border-x border-t border-emerald-500/10 sm:h-28 sm:w-64 md:h-32 md:w-80" />

      {FORMATION_433.map(({ line, slots }) => {
        const { className, innerClassName } = LINE_LAYOUT[line];
        const cells = slots.map((slot) => <Fragment key={slot.id}>{renderSlot(slot)}</Fragment>);
        return (
          <div key={line} className={className}>
            {innerClassName ? <div className={innerClassName}>{cells}</div> : cells}
          </div>
        );
      })}
    </div>
  );
}
