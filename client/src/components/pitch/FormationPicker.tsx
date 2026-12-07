import { useId } from "react";
import { motion } from "motion/react";
import { FORMATIONS, type Formation } from "@/lib/formation";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface FormationPickerProps {
  value: Formation;
  onChange: (formation: Formation) => void;
  className?: string;
}

/**
 * The formations as a chamfered HUD rail: a raised cell with a brand rail snaps to the selected
 * one. Switching keeps every pick (see `remapPicks`).
 */
export default function FormationPicker({ value, onChange, className }: FormationPickerProps) {
  const labelId = useId();
  // One cell per picker on the page, so two pickers never share a layoutId.
  const cellId = `formation-cell-${labelId}`;

  return (
    <div className={cn("min-w-0", className)}>
      <p id={labelId} className="mb-2 hud-label text-dim">
        Formation
      </p>
      <div role="group" aria-labelledby={labelId} className="relative isolate">
        <span aria-hidden className="absolute inset-0 -z-20 bg-sunken [--cut:10px] chamfer" />
        <div className="grid grid-cols-5 gap-0.5 p-1">
          {FORMATIONS.map((formation) => {
            const selected = formation === value;
            return (
              <button
                key={formation}
                type="button"
                aria-pressed={selected}
                onClick={() => !selected && onChange(formation)}
                className={cn(
                  "relative isolate flex h-9 min-w-0 cursor-pointer items-center justify-center px-1 font-display text-[0.9375rem] leading-none font-bold whitespace-nowrap nums-tabular outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset",
                  selected ? "text-fg" : "text-dim hover:text-fg",
                )}
              >
                {selected && (
                  <motion.span
                    layoutId={cellId}
                    transition={{ type: "spring", ...spring.snap }}
                    aria-hidden
                    className="absolute inset-0 -z-10 bg-linear-to-b from-surface-3 to-surface-2 shadow-[inset_0_1px_0_rgb(255_255_255/0.1)] [--cut:7px] chamfer"
                  >
                    <span className="absolute inset-x-2 bottom-0 h-0.5 bg-brand-bright shadow-[0_0_10px_var(--brand-bright)]" />
                  </motion.span>
                )}
                {formation}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
