import { motion } from "motion/react";
import PlayerCard from "@/components/cards/PlayerCard";
import { spring } from "@/lib/motion";
import type { CardVariant, Player } from "@/types";

/**
 * The card under the pointer while dragging: lifted, tipped and shadowed. DragOverlay sizes its
 * wrapper to the slot, so filling it keeps the same card size.
 */
export default function DragCard({ player, variant }: { player: Player; variant?: CardVariant }) {
  return (
    <div className="@container w-full cursor-grabbing">
      <motion.div
        initial={{ scale: 1, rotate: 0 }}
        animate={{ scale: 1.08, rotate: -3 }}
        transition={{ type: "spring", ...spring.press }}
        className="drop-shadow-[0_14px_16px_rgb(0_0_0/0.55)]"
      >
        <PlayerCard player={player} variant={variant} size="mini" fluid />
      </motion.div>
    </div>
  );
}
