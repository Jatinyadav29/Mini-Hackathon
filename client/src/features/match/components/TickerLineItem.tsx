import { FlagIcon, ShieldIcon, TimerIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Match } from "@/types";
import type { TickerLine } from "../match";
import BallIcon from "./BallIcon";
import YellowCardIcon from "./YellowCardIcon";

const ICON = {
  goal: <BallIcon className="size-4 text-volt" />,
  save: <ShieldIcon aria-hidden className="size-4 shrink-0 text-brand-bright" />,
  miss: (
    <span aria-hidden className="size-4 shrink-0 text-center text-faint">
      ·
    </span>
  ),
  yellow: <YellowCardIcon />,
  kickoff: <FlagIcon aria-hidden className="size-4 shrink-0 text-dim" />,
  half: <TimerIcon aria-hidden className="size-4 shrink-0 text-dim" />,
  full: <FlagIcon aria-hidden className="size-4 shrink-0 text-volt" />,
} as const;

/** One commentary line: minute, a glyph, the side's colour rail, the text. Goals stand out. */
export default function TickerLineItem({ line, match }: { line: TickerLine; match: Match }) {
  const goal = line.kind === "goal";
  const marker = line.kind === "kickoff" || line.kind === "half" || line.kind === "full";
  return (
    <div
      className={cn(
        "relative flex items-center gap-3 overflow-hidden rounded-control py-2 pr-3 pl-4 text-sm",
        goal ? "bg-volt/10 text-fg" : marker ? "bg-surface-2 text-fg" : "text-dim",
      )}
    >
      {line.side && (
        <span
          aria-hidden
          className={cn(
            "absolute inset-y-1 left-0 w-0.75 rounded-full",
            line.side === "home" ? "bg-brand-bright" : "bg-rank-gold",
          )}
        />
      )}
      <span className="w-8 shrink-0 font-display text-base font-bold text-fg nums-tabular">
        {line.kind === "kickoff" ? "0'" : `${line.minute}'`}
      </span>
      {ICON[line.kind]}
      <span className={cn("min-w-0 flex-1", goal && "font-semibold")}>
        {line.side && <span className="sr-only">{match[line.side].name}: </span>}
        {line.text}
      </span>
      {goal && (
        <span className="shrink-0 font-display text-base font-bold text-volt nums-tabular">
          {line.score.home}–{line.score.away}
        </span>
      )}
    </div>
  );
}
