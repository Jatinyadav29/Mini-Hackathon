import PlayerCard from "@/components/cards/PlayerCard";
import EmptySlot from "@/components/pitch/EmptySlot";
import type { PitchSlot, Player } from "@/types";

interface ViewSlotCardProps {
  slot: PitchSlot;
  player: Player | undefined;
  /** Open the player's detail sheet. */
  onInspect: (player: Player) => void;
}

export default function ViewSlotCard({ slot, player, onInspect }: ViewSlotCardProps) {
  if (!player) return <EmptySlot slot={slot} />;
  return (
    <button
      type="button"
      onClick={() => onInspect(player)}
      aria-label={`${player.name}, ${slot.label}, ${player.rating} rated. Show details`}
      className="block w-full cursor-pointer rounded-panel outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
    >
      <PlayerCard player={player} size="mini" fluid />
    </button>
  );
}
