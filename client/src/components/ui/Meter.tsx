import { useId, type ReactNode } from "react";
import { motion } from "motion/react";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type MeterTone = "brand" | "volt" | "chem" | "gold" | "elite" | "legend";

/** Fill gradient per tone. `chem` runs the chemistry scale red → green. */
const FILL: Record<MeterTone, string> = {
  brand: "linear-gradient(90deg, var(--brand), var(--brand-bright))",
  volt: "linear-gradient(90deg, var(--volt-edge), var(--volt))",
  chem: "linear-gradient(90deg, var(--chem-0), var(--chem-1) 35%, var(--chem-2) 70%, var(--chem-3))",
  gold: "linear-gradient(90deg, var(--tier-crown), var(--rank-gold))",
  elite: "linear-gradient(90deg, var(--brand-bright), var(--rank-elite))",
  legend: "linear-gradient(90deg, var(--danger-solid), var(--rank-legend))",
};

const GLOW: Record<MeterTone, string> = {
  brand: "var(--brand-bright)",
  volt: "var(--volt)",
  chem: "var(--chem-2)",
  gold: "var(--rank-gold)",
  elite: "var(--rank-elite)",
  legend: "var(--rank-legend)",
};

type MeterProps = {
  value: number;
  max?: number;
  /** HUD label above the bar ("Chemistry"). Also the accessible name. */
  label: ReactNode;
  /** What the readout shows. Default `value / max`. */
  valueText?: ReactNode;
  /** Spoken value, if the readout isn't plain text. */
  ariaValueText?: string;
  tone?: MeterTone;
  /** Split the track into N cells (HUD look). Omit for a smooth bar. */
  segments?: number;
  size?: "sm" | "md";
  className?: string;
};

/**
 * The v2 progress meter (OVR, chemistry, completion, XP). The fill grows from
 * the left on a spring (transform only), so it animates on mount and on every
 * change; under reduced motion Motion jumps straight to the value.
 */
function Meter({
  value,
  max = 100,
  label,
  valueText,
  ariaValueText,
  tone = "brand",
  segments,
  size = "md",
  className,
}: MeterProps) {
  const id = useId();
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const cells = segments && segments > 1 ? segments : 0;

  return (
    <div data-slot="meter" className={cn("min-w-0", className)}>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <span id={id} className="hud-label text-dim">
          {label}
        </span>
        <span
          className={cn(
            "font-display leading-none font-bold text-fg nums-tabular",
            size === "md" ? "text-xl" : "text-base",
          )}
        >
          {valueText ?? (
            <>
              {value}
              <span className="text-dim"> / {max}</span>
            </>
          )}
        </span>
      </div>
      <div
        role="meter"
        aria-labelledby={id}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={ariaValueText}
        className={cn(
          "relative overflow-hidden bg-sunken shadow-[inset_0_0_0_1px_var(--line)] [--cut:4px] chamfer",
          size === "md" ? "h-2.5" : "h-1.5",
        )}
      >
        <motion.div
          className="absolute inset-0 origin-left"
          style={{ background: FILL[tone], boxShadow: `0 0 12px ${GLOW[tone]}` }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: ratio }}
          transition={{ type: "spring", ...spring.fill }}
        />
        {cells > 0 && (
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background: `repeating-linear-gradient(90deg, transparent 0 calc(100% / ${cells} - 2px), var(--sunken) calc(100% / ${cells} - 2px) calc(100% / ${cells}))`,
            }}
          />
        )}
      </div>
    </div>
  );
}

export { Meter };
