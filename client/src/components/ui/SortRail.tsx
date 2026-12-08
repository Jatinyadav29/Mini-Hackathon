import { useId } from "react";
import { motion } from "motion/react";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface SortRailProps<T extends string> {
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (sort: T) => void;
  /** The rail's visible label. */
  label?: string;
  className?: string;
}

/** A sort order as a HUD rail (collection, community feed); the raised cell snaps to the chosen one. */
export function SortRail<T extends string>({
  options,
  value,
  onChange,
  label = "Sort",
  className,
}: SortRailProps<T>) {
  const labelId = useId();
  const cellId = `sort-cell-${labelId}`;

  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      <p id={labelId} className="hud-label text-dim">
        {label}
      </p>
      <div role="group" aria-labelledby={labelId} className="relative isolate">
        <span aria-hidden className="absolute inset-0 -z-20 bg-sunken [--cut:10px] chamfer" />
        <div className="flex gap-0.5 p-1">
          {options.map(({ id, label }) => {
            const selected = id === value;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={selected}
                onClick={() => !selected && onChange(id)}
                className={cn(
                  "relative isolate flex h-8 cursor-pointer items-center justify-center px-3 hud-label whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset",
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
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
