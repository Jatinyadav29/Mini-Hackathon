import { useMemo, useState } from "react";
import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
  type DropAnimation,
} from "@dnd-kit/core";
import { MotionConfig, useReducedMotionConfig } from "motion/react";
import Pitch from "@/components/pitch/Pitch";
import { formationSlots, type Formation } from "@/lib/formation";
import { spring } from "@/lib/motion";
import type { Chemistry } from "@/lib/chemistry";
import type { CardVariant, PitchSlot, Player, SquadPlayers } from "@/types";
import { pitchAnnouncements, pitchInstructions } from "../pitchAnnouncements";
import { pitchKeyboardCoordinates } from "../pitchKeyboard";
import DragCard from "./DragCard";
import PitchSlotCard from "./PitchSlotCard";

interface DraftPitchProps {
  formation: Formation;
  picks: SquadPlayers;
  /** Live chemistry of `picks` (lines + badges). */
  chemistry: Chemistry;
  /** Open the picker for this slot (empty: pick, filled: replace). */
  onPickSlot: (slot: PitchSlot) => void;
  /** Card design per player (squad theme, captain); each player's own when omitted. */
  variantFor?: (player: Player) => CardVariant;
  /** The captain's player id, marked on their card. */
  captainId?: string | null;
  /** A card was dropped on another slot: move it there, swapping with whoever is in it. */
  onMove: (from: string, to: string) => void;
  /** A card's remove key was pressed. */
  onRemove: (slotId: string) => void;
}

/**
 * Pointer: the slot under the pointer, or nothing (dropping off the pitch cancels).
 * Keyboard has no pointer, so it takes the slot the card was moved onto.
 */
const collision: CollisionDetection = (args) =>
  args.pointerCoordinates ? pointerWithin(args) : closestCenter(args);

/** The overlay settles onto the card's new slot (draggable ids are player ids, so it finds it). */
const dropAnimation: DropAnimation = { duration: 250, easing: "cubic-bezier(.16,1,.3,1)" };

/**
 * The draft pitch: drag a card onto another slot to move it there, or onto a player to swap.
 * Mouse drags after 6px (so a click still opens the picker), touch after a short hold (so the
 * page still scrolls), keyboard with Space/Enter + arrows. Cards fly between slots with
 * `spring.flight`; under reduced motion Motion drops the flights and the overlay just vanishes.
 */
export default function DraftPitch({
  formation,
  picks,
  chemistry,
  onPickSlot,
  variantFor,
  captainId = null,
  onMove,
  onRemove,
}: DraftPitchProps) {
  const reducedMotion = useReducedMotionConfig();
  const [dragging, setDragging] = useState<Player | null>(null);
  // The card just dropped skips its layout flight: the overlay already carried it there.
  const [dropped, setDropped] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: pitchKeyboardCoordinates }),
  );

  const slots = formationSlots(formation);
  const onPitch = useMemo(() => new Set(Object.values(picks).map((p) => p.id)), [picks]);
  const announcements = useMemo(() => pitchAnnouncements(slots, picks), [slots, picks]);

  const handleDragStart = ({ active }: DragStartEvent) => {
    const player = Object.values(picks).find((p) => p.id === active.id);
    setDropped(null);
    setDragging(player ?? null);
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setDragging(null);
    const from = active.data.current?.slotId as string | undefined;
    if (!over || !from || over.id === from) return;
    setDropped(String(active.id));
    onMove(from, String(over.id));
  };

  return (
    <MotionConfig transition={{ type: "spring", ...spring.flight }}>
      <DndContext
        sensors={sensors}
        collisionDetection={collision}
        accessibility={{ announcements, screenReaderInstructions: pitchInstructions }}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setDragging(null)}
      >
        <Pitch
          formation={formation}
          chemistry={chemistry}
          renderSlot={(slot) => {
            const player = picks[slot.id];
            return (
              <PitchSlotCard
                slot={slot}
                player={player}
                variant={player && variantFor?.(player)}
                captain={player !== undefined && player.id === captainId}
                onPitch={onPitch}
                flight={player?.id !== dropped}
                onSelect={() => onPickSlot(slot)}
                onRemove={() => onRemove(slot.id)}
              />
            );
          }}
        />
        <DragOverlay dropAnimation={reducedMotion ? null : dropAnimation}>
          {dragging && <DragCard player={dragging} variant={variantFor?.(dragging)} />}
        </DragOverlay>
      </DndContext>
    </MotionConfig>
  );
}
