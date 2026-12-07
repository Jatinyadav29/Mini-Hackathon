import { motion } from "motion/react";
import { LoaderCircle, PackageOpen } from "lucide-react";
import PlayerCard from "@/components/cards/PlayerCard";
import EmptySlot from "@/components/pitch/EmptySlot";
import { spring } from "@/lib/motion";
import type { PitchSlot, Player } from "@/types";
import CaptainChip from "@/components/pitch/CaptainChip";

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

/**
 * A slot in draft mode: the picked card (the captain on Halftone with the armband), or a HUD
 * socket that opens its pack. A pack left open lights the socket volt with a pulsing pack icon.
 */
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
        {captain && <CaptainChip />}
      </div>
    );
  }

  return (
    <motion.button
      data-tick
      type="button"
      onClick={onOpen}
      disabled={opening || blocked}
      // Starts with the visible position code (WCAG 2.5.3, label in name).
      aria-label={`${packOpen ? "Show" : "Open"} ${slot.posCode} pack, ${slot.label}`}
      className="group relative block w-full cursor-pointer focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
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
