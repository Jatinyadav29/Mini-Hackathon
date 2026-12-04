import { memo } from "react";
import PlayerCard from "@/components/cards/PlayerCard";
import ChemGain from "@/components/pitch/ChemGain";
import type { Player } from "@/types";

interface PickerCandidateProps {
  player: Player;
  /** Squad chemistry change if this player takes the slot. */
  gain: number;
  slotLabel: string;
  onSelect: (player: Player) => void;
}

/**
 * One result: an `sm` card that tilts on hover but has no idle loops (a grid of holo cards
 * would all animate at once). Shares the pitch card's `layoutId`, so picking flies it to the slot.
 */
function PickerCandidate({ player, gain, slotLabel, onSelect }: PickerCandidateProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(player)}
      aria-label={`Pick ${player.name}, ${player.positions.join(" ")}, ${player.rating} rated, ${player.club}, ${player.nation}, for ${slotLabel}. ${gain > 0 ? "+" : ""}${gain} chemistry.`}
      className="group flex cursor-pointer flex-col items-center gap-1.5 rounded-panel p-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
    >
      <PlayerCard player={player} size="sm" ambient={false} layoutId={`pitch-${player.id}`} />
      <span className="flex items-center gap-1.5 text-caption font-semibold" aria-hidden>
        <ChemGain gain={gain} />
        <span className="text-faint">·</span>
        <span className="max-w-20 truncate text-dim">{player.club}</span>
      </span>
    </button>
  );
}

export default memo(PickerCandidate);
