import { motion } from "motion/react";
import { LoaderCircle, PackageOpen } from "lucide-react";
import PlayerCard from "@/components/cards/PlayerCard";
import EmptySlot from "@/components/pitch/EmptySlot";
import { spring } from "@/lib/motion";
import type { PitchSlot, Player } from "@/types";

interface DraftModeSlotProps {
  slot: PitchSlot;
  player: Player | undefined;
  captain: boolean;
  /** This slot's pack is open on the server but hidden ("Back to pitch"). */
  packOpen: boolean;
  /** Its pack is being drawn. */
  opening: boolean;
  /** Another slot's pack is open: picking here is blocked until that one is done. */
  blocked: boolean;
  onOpen: () => void;
}

/** A slot in draft mode: the picked card (captain marked), or a button that opens its pack. */
export default function DraftModeSlot({
  slot,
  player,
  captain,
  packOpen,
  opening,
  blocked,
  onOpen,
}: DraftModeSlotProps) {
  if (player) {
    return (
      <div className="relative">
        <PlayerCard
          player={player}
          variant={captain ? "halftone" : undefined}
          size="mini"
          fluid
          layoutId={`pack-${player.id}`}
        />
        {captain && (
          <span
            title="Captain"
            className="absolute -top-1.5 -left-1.5 z-10 flex size-5 items-center justify-center rounded-full bg-volt font-num text-[0.65rem] font-bold text-volt-fg shadow-e2 sm:size-6 sm:text-xs"
          >
            C<span className="sr-only">aptain</span>
          </span>
        )}
      </div>
    );
  }

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      disabled={opening || blocked}
      aria-label={packOpen ? `Show the ${slot.label} pack` : `Open a pack for ${slot.label}`}
      className="group relative block w-full cursor-pointer rounded-[14cqi] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", ...spring.press }}
    >
      <EmptySlot slot={slot} pickable={!blocked} over={packOpen} />
      {(opening || packOpen) && (
        <span className="absolute inset-0 flex items-center justify-center">
          {opening ? (
            <LoaderCircle className="size-[40cqi] animate-spin text-brand-bright" aria-hidden />
          ) : (
            <PackageOpen className="size-[40cqi] animate-pulse text-volt" aria-hidden />
          )}
        </span>
      )}
    </motion.button>
  );
}
