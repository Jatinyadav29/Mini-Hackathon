import PlayerCard from "@/components/cards/PlayerCard";
import CaptainChip from "@/components/pitch/CaptainChip";
import EmptySlot from "@/components/pitch/EmptySlot";
import type { CardVariant, PitchSlot, Player } from "@/types";

interface ViewSlotCardProps {
  slot: PitchSlot;
  player: Player | undefined;
  /** The squad's design for this card (theme, captain). */
  variant?: CardVariant;
  captain?: boolean;
  /** Open the player's detail sheet. */
  onInspect: (player: Player) => void;
}

/** A read-only pitch slot: the card opens its detail sheet; the captain wears the volt chip. */
export default function ViewSlotCard({
  slot,
  player,
  variant,
  captain = false,
  onInspect,
}: ViewSlotCardProps) {
  if (!player) return <EmptySlot slot={slot} />;
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => onInspect(player)}
        aria-label={`${player.name}${captain ? " (captain)" : ""}, ${slot.label}, ${player.rating} rated. Show details`}
        className="block w-full cursor-pointer rounded-panel outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
      >
        <PlayerCard player={player} variant={variant} size="mini" fluid />
      </button>
      {captain && <CaptainChip />}
    </div>
  );
}
