import type { ReactNode } from "react";
import type { Rank } from "@/components/ui/RankBadge";
import { playCue } from "@/features/sound/engine";
import { cn } from "@/lib/utils";

const RANK_TEXT: Record<Rank, string> = {
  bronze: "text-rank-bronze",
  silver: "text-rank-silver",
  gold: "text-rank-gold",
  elite: "text-rank-elite",
  legend: "text-rank-legend",
};

interface SquadChoiceProps {
  /** The radio group's name. */
  name: string;
  value: string;
  checked: boolean;
  onSelect: (value: string) => void;
  disabled?: boolean;
  title: ReactNode;
  /** The line under the title (formation, owner, why it's disabled). */
  line: ReactNode;
  /** Right-hand figure (the OVR) and its rank colour. */
  figure?: ReactNode;
  rank?: Rank;
  icon?: ReactNode;
}

/**
 * One squad in a pick list: a native radio (arrow keys move through the group) drawn as a
 * chamfered row, lit in volt when chosen.
 */
export default function SquadChoice({
  name,
  value,
  checked,
  onSelect,
  disabled = false,
  title,
  line,
  figure,
  rank,
  icon,
}: SquadChoiceProps) {
  return (
    <label
      className={cn(
        "relative isolate flex items-center gap-3.5 px-4 py-3 outline-none has-focus-visible:ring-3 has-focus-visible:ring-ring/60",
        disabled
          ? "cursor-not-allowed text-faint"
          : checked
            ? "cursor-pointer text-fg"
            : "cursor-pointer text-dim hover:text-fg",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-0 -z-10 [--cut:10px] chamfer",
          checked
            ? "bg-linear-to-b from-surface-3 to-surface-2 shadow-[inset_0_0_0_1px_var(--volt)]"
            : "bg-sunken shadow-[inset_0_0_0_1px_var(--line)]",
        )}
      />
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={() => {
          onSelect(value);
          playCue("tick");
        }}
        className="sr-only"
      />
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{title}</span>
        <span className="block truncate text-sm text-dim">{line}</span>
      </span>
      {figure !== undefined && (
        <span
          className={cn(
            "font-display text-2xl leading-none font-bold nums-tabular",
            disabled ? "text-faint" : rank ? RANK_TEXT[rank] : "text-fg",
          )}
        >
          {figure}
        </span>
      )}
    </label>
  );
}
