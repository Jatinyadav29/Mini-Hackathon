import { StarIcon } from "lucide-react";
import PlayerCard from "@/components/cards/PlayerCard";
import { resolveVariant } from "@/components/cards/cardVariants";
import { HudPanel } from "@/components/ui/HudPanel";
import { countLabel } from "@/features/community/community";
import type { Match } from "@/types";
import { contribution, playerOfMatch } from "../match";

/** The best-rated player: their card (in their squad's theme), rating and what they did. */
export default function PlayerOfMatch({ match }: { match: Match }) {
  const best = playerOfMatch(match);
  if (!best) return null;
  const { side, entry } = best;
  const team = match[side];
  const did = contribution(match, side, entry.player.id);
  const facts = [
    did.goals > 0 && countLabel(did.goals, "goal"),
    did.assists > 0 && countLabel(did.assists, "assist"),
    did.saves > 0 && countLabel(did.saves, "save"),
  ].filter(Boolean);

  return (
    <HudPanel
      title={
        <span className="flex items-center gap-1.5">
          <StarIcon aria-hidden className="size-3.5 fill-rank-gold text-rank-gold" />
          Player of the match
        </span>
      }
      titleAs="h2"
      tone="gold"
    >
      <div className="flex items-center gap-5">
        <PlayerCard
          player={entry.player}
          size="sm"
          variant={resolveVariant(entry.player, {
            theme: team.cardTheme,
            captain: entry.slotId === team.captainSlot,
          })}
          className="shrink-0"
        />
        <div className="min-w-0">
          <p className="font-display text-5xl leading-none font-bold text-rank-gold nums-tabular">
            {entry.rating.toFixed(1)}
          </p>
          <p className="mt-2 display-game text-xl leading-tight break-words text-fg">
            {entry.player.name}
          </p>
          <p className="mt-1 text-sm text-dim">
            {entry.position} · {team.name}
          </p>
          {facts.length > 0 && <p className="mt-2 text-sm text-fg">{facts.join(" · ")}</p>}
        </div>
      </div>
    </HudPanel>
  );
}
