import { HandIcon, StarIcon } from "lucide-react";
import { HudPanel } from "@/components/ui/HudPanel";
import { cardName } from "@/lib/player";
import { cn } from "@/lib/utils";
import type { Match, MatchSide } from "@/types";
import { contribution, ratingTone, type RatingTone } from "../match";
import BallIcon from "./BallIcon";
import YellowCardIcon from "./YellowCardIcon";

const TONE: Record<RatingTone, string> = {
  top: "bg-volt text-volt-fg",
  good: "bg-brand/25 text-brand-bright",
  fair: "bg-surface-3 text-fg",
  poor: "bg-danger/15 text-danger",
};

/** Both line-ups, keeper to attack, each player with what they did and their match rating. */
export default function PlayerRatings({ match }: { match: Match }) {
  return (
    <HudPanel title="Player ratings" titleAs="h2" tone="none">
      <div className="grid gap-6 sm:grid-cols-2">
        <Side match={match} side="home" />
        <Side match={match} side="away" />
      </div>
    </HudPanel>
  );
}

function Side({ match, side }: { match: Match; side: MatchSide }) {
  const team = match[side];
  const motm = match.playerOfMatch;
  return (
    <section aria-label={`${team.name} ratings`} className="min-w-0">
      <h3
        className={cn(
          "mb-2 truncate hud-label",
          side === "home" ? "text-brand-bright" : "text-rank-gold",
        )}
      >
        {team.name}
      </h3>
      <ol className="grid gap-1">
        {team.lineup.map((entry) => {
          const id = entry.player?.id;
          const did = id ? contribution(match, side, id) : null;
          const best = motm.side === side && motm.player === id;
          return (
            <li
              key={entry.slotId}
              className="flex items-center gap-2.5 rounded-control px-2 py-1.5 text-sm odd:bg-surface-2/50"
            >
              <span className="w-9 shrink-0 hud-label text-faint">{entry.position}</span>
              <span className="min-w-0 flex-1 truncate text-fg">
                {entry.player ? cardName(entry.player) : "Unknown"}
              </span>
              {did && (
                <span className="flex shrink-0 items-center gap-1 text-dim">
                  {Array.from({ length: did.goals }, (_, i) => (
                    <BallIcon key={i} className="text-volt" />
                  ))}
                  {did.goals > 0 && <span className="sr-only">{did.goals} goals</span>}
                  {did.assists > 0 && (
                    <span className="text-xs font-semibold text-brand-bright">
                      <span aria-hidden>A{did.assists > 1 ? `×${did.assists}` : ""}</span>
                      <span className="sr-only">{did.assists} assists</span>
                    </span>
                  )}
                  {did.saves > 0 && (
                    <span className="flex items-center gap-0.5 text-xs">
                      <HandIcon aria-hidden className="size-3.5" />
                      <span aria-hidden>{did.saves}</span>
                      <span className="sr-only">{did.saves} saves</span>
                    </span>
                  )}
                  {did.yellow && (
                    <>
                      <YellowCardIcon />
                      <span className="sr-only">booked</span>
                    </>
                  )}
                </span>
              )}
              {best && (
                <StarIcon
                  aria-label="Player of the match"
                  className="size-4 shrink-0 fill-rank-gold text-rank-gold"
                />
              )}
              <span
                className={cn(
                  "w-10 shrink-0 rounded-chip py-0.5 text-center font-display text-base leading-tight font-bold nums-tabular",
                  TONE[ratingTone(entry.rating)],
                )}
              >
                {entry.rating.toFixed(1)}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
