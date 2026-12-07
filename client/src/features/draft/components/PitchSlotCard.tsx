import { useDroppable } from "@dnd-kit/core";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import EmptySlot from "@/components/pitch/EmptySlot";
import { duration, ease } from "@/lib/motion";
import type { CardVariant, PitchSlot, Player } from "@/types";
import DraggableCard from "./DraggableCard";

interface PitchSlotCardProps {
  slot: PitchSlot;
  player: Player | undefined;
  variant?: CardVariant;
  /** The squad captain fills this slot: an armband chip on the card's corner. */
  captain?: boolean;
  /** Player ids on the pitch. A card leaving for another slot vanishes (its flight shows the move); a removed one shrinks away. */
  onPitch: ReadonlySet<string>;
  /** Fly the card in from its last slot (`layoutId`). Off for the card just dropped: the drag overlay carried it. */
  flight: boolean;
  /** Empty slot: pick a player. Filled: replace them. */
  onSelect: () => void;
  onRemove: () => void;
}

/** A draft slot: a drop target, and when filled a draggable card (dnd context: DraftPitch). */
export default function PitchSlotCard({
  slot,
  player,
  variant,
  captain = false,
  onPitch,
  flight,
  onSelect,
  onRemove,
}: PitchSlotCardProps) {
  const { setNodeRef: setDropRef, isOver, active } = useDroppable({ id: slot.id });
  const overByOther = isOver && active?.data.current?.slotId !== slot.id;
  const dragged = player !== undefined && active?.id === player.id;

  return (
    <div ref={setDropRef} className="relative">
      <AnimatePresence initial={false} mode="popLayout" custom={onPitch}>
        {player ? (
          <motion.div
            key={player.id}
            className="relative"
            exit="gone"
            variants={{
              gone: (ids: ReadonlySet<string>) =>
                ids.has(player.id)
                  ? { opacity: 0, transition: { duration: 0 } }
                  : {
                      opacity: 0,
                      scale: 0.6,
                      transition: { duration: duration.base, ease: ease.glide },
                    },
            }}
          >
            <span
              aria-hidden
              data-over={overByOther || undefined}
              className="pointer-events-none absolute -inset-[8%] rounded-full bg-brand/40 opacity-0 blur-lg transition-opacity duration-(--dur-fast) data-over:opacity-100"
            />
            <DraggableCard
              slot={slot}
              player={player}
              variant={variant}
              flight={flight}
              onSelect={onSelect}
            />
            {captain && !dragged && (
              <span
                role="img"
                aria-label="Captain"
                title="Captain"
                className="absolute top-1/2 -left-2 z-10 flex size-5 -translate-y-1/2 items-center justify-center bg-volt font-display text-[0.8125rem] leading-none font-extrabold text-volt-fg italic shadow-e2 [--cut:5px] chamfer sm:size-6 sm:text-sm"
              >
                C
              </span>
            )}
            <button
              type="button"
              hidden={dragged}
              onClick={onRemove}
              aria-label={`Remove ${player.name}`}
              title="Remove"
              className="absolute -top-1.5 -right-1.5 z-10 flex size-5 cursor-pointer items-center justify-center rounded-control bg-linear-to-b from-danger-solid to-(--danger-edge) text-danger-fg shadow-e2 transition-transform duration-(--dur-instant) focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:scale-95 motion-reduce:active:scale-100 sm:size-6"
            >
              <X className="size-3 sm:size-3.5" aria-hidden />
            </button>
          </motion.div>
        ) : (
          <motion.button
            key="empty"
            type="button"
            onClick={onSelect}
            // Starts with the visible position code (WCAG 2.5.3, label in name).
            aria-label={`Pick ${slot.posCode}, ${slot.label}`}
            className="group block w-full cursor-pointer rounded-[14cqi] focus-visible:outline-none"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: duration.base, ease: ease.pop }}
          >
            <EmptySlot slot={slot} pickable over={overByOther} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
