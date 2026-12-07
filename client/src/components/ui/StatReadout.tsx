import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type StatReadoutProps = {
  /** HUD label above the number ("Squad OVR"). */
  label: ReactNode;
  value: ReactNode;
  /** Small text after the value ("/ 33", "pts"). */
  unit?: ReactNode;
  /** Change since last time; positive shows in success, negative in danger. */
  delta?: number;
  size?: "sm" | "md";
  /** Value colour. Default fg. */
  tone?: "fg" | "volt" | "brand" | "gold";
  className?: string;
};

const TONE = {
  fg: "text-fg",
  volt: "text-volt",
  brand: "text-brand-bright",
  gold: "text-rank-gold",
} as const;

/** Small label over a big condensed number: the HUD stat stack. */
function StatReadout({
  label,
  value,
  unit,
  delta,
  size = "md",
  tone = "fg",
  className,
}: StatReadoutProps) {
  return (
    <div data-slot="stat-readout" className={cn("min-w-0", className)}>
      <p className="hud-label text-dim">{label}</p>
      <p className="mt-1.5 flex items-baseline gap-1.5">
        <span
          className={cn(
            "font-display nums-tabular",
            size === "md" ? "text-readout" : "text-readout-sm",
            TONE[tone],
          )}
        >
          {value}
        </span>
        {unit && <span className="font-display text-lg font-semibold text-dim">{unit}</span>}
        {delta != null && delta !== 0 && (
          <span
            className={cn(
              "rounded-chip px-1.5 py-0.5 font-display text-base leading-none font-bold nums-tabular",
              delta > 0 ? "bg-success/12 text-success" : "bg-danger/12 text-danger",
            )}
          >
            {delta > 0 ? `+${delta}` : `−${Math.abs(delta)}`}
          </span>
        )}
      </p>
    </div>
  );
}

export { StatReadout };
