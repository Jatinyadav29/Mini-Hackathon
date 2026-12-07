import { useDraggable } from "@dnd-kit/core";
import { motion } from "motion/react";
import PlayerCard from "@/components/cards/PlayerCard";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { CardVariant, PitchSlot, Player } from "@/types";

interface DraggableCardProps {
  slot: PitchSlot;
  player: Player;
  variant?: CardVariant;
  flight: boolean;
  onSelect: () => void;
}

/** The card itself: drag handle (pointer, touch hold, or Space/Enter), click to replace. */
export default function DraggableCard({
  slot,
  player,
  variant,
  flight,
  onSelect,
}: DraggableCardProps) {
  const { setNodeRef, listeners, attributes, isDragging } = useDraggable({
    id: player.id,
    data: { slotId: slot.id },
  });

  return (
    <motion.div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      aria-roledescription="draggable player"
      onClick={onSelect}
      whileHover={isDragging ? undefined : { scale: 1.04 }}
      transition={{ type: "spring", ...spring.press }}
      className={cn(
        "cursor-grab touch-manipulation rounded-[14cqi] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-pitch focus-visible:outline-none",
        isDragging && "opacity-30",
      )}
    >
      <PlayerCard
        player={player}
        variant={variant}
        size="mini"
        fluid
        layoutId={flight ? `pitch-${player.id}` : undefined}
      />
    </motion.div>
  );
}
