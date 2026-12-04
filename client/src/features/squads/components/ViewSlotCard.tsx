import PlayerCard from "@/components/cards/PlayerCard";
import EmptySlot from "@/components/pitch/EmptySlot";
import type { PitchSlot, Player } from "@/types";

interface ViewSlotCardProps {
  slot: PitchSlot;
  player: Player | undefined;
}

export default function ViewSlotCard({ slot, player }: ViewSlotCardProps) {
  if (!player) return <EmptySlot slot={slot} />;
  return <PlayerCard player={player} size="mini" fluid />;
}
