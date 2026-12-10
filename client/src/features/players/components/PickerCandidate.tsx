import { memo } from "react";
import { Coins, Info } from "lucide-react";
import PlayerCard from "@/components/cards/PlayerCard";
import ChemGain from "@/components/pitch/ChemGain";
import type { Player } from "@/types";

interface PickerCandidateProps {
  player: Player;
  /** Squad chemistry change if this player takes the slot. */
  gain: number;
  slotLabel: string;
  /** Budget build: the price replaces the club under the card. */
  showPrice?: boolean;
  onSelect: (player: Player) => void;
  /** Open the player's detail sheet. */
  onInspect: (player: Player) => void;
}

/**
 * One result: an `sm` card that tilts on hover but has no idle loops (a grid of holo cards
 * would all animate at once). Shares the pitch card's `layoutId`, so picking flies it to the slot.
 * The info button beside the caption opens the detail sheet instead of picking.
 */
function PickerCandidate({
  player,
  gain,
  slotLabel,
  showPrice = false,
  onSelect,
  onInspect,
}: PickerCandidateProps) {
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => onSelect(player)}
        aria-label={`Pick ${player.name}, ${player.positions.join(" ")}, ${player.rating} rated, ${player.club}, ${player.nation}, for ${slotLabel}. ${gain > 0 ? "+" : ""}${gain} chemistry.${showPrice ? ` Costs ${player.price} coins.` : ""}`}
        className="group flex cursor-pointer flex-col items-center gap-1.5 rounded-panel p-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
      >
        <PlayerCard player={player} size="sm" ambient={false} layoutId={`pitch-${player.id}`} />
        <span className="flex items-center gap-1.5 pr-5 text-caption font-semibold" aria-hidden>
          <ChemGain
            gain={gain}
            className="rounded-chip bg-sunken px-1.5 py-0.5 font-display text-sm leading-none font-bold uppercase shadow-[inset_0_0_0_1px_var(--line)]"
          />
          {showPrice ? (
            <span className="flex items-center gap-1 font-num text-rank-gold nums-tabular">
              <Coins aria-hidden className="size-3.5" />
              {player.price}
            </span>
          ) : (
            <span className="max-w-16 truncate text-dim">{player.club}</span>
          )}
        </span>
      </button>
      <button
        type="button"
        onClick={() => onInspect(player)}
        aria-label={`${player.name} details`}
        title="Details"
        className="absolute right-0 bottom-0 flex size-7 cursor-pointer items-center justify-center rounded-control text-dim outline-none hover:bg-surface-3 hover:text-fg focus-visible:ring-3 focus-visible:ring-ring/60"
      >
        <Info aria-hidden className="size-4" />
      </button>
    </div>
  );
}

export default memo(PickerCandidate);
