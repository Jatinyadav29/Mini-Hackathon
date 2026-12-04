import { MAX_PLAYER_CHEMISTRY, type SlotChemistry } from "@/lib/chemistry";
import { cn } from "@/lib/utils";
import type { PitchSlot } from "@/types";

interface ChemistryBadgeProps {
  slot: PitchSlot;
  chemistry: SlotChemistry;
}

const PIP = ["bg-chem-0", "bg-chem-1", "bg-chem-2", "bg-chem-3"] as const;
const FIT_TEXT = { natural: "", near: ", related position", off: ", out of position" } as const;

/**
 * A filled slot's chemistry: 0–3 pips in that tier's colour, plus the slot's position when the
 * player isn't natural there (amber: related position, red: out of position). Sits across the
 * card's bottom edge; sized in cqi off the slot container like the fluid card.
 */
export default function ChemistryBadge({ slot, chemistry }: ChemistryBadgeProps) {
  const { points, fit } = chemistry;
  const label = `Chemistry ${points} of ${MAX_PLAYER_CHEMISTRY}${FIT_TEXT[fit]}`;

  return (
    <div
      data-chem={points}
      data-fit={fit}
      title={fit === "natural" ? label : `${label} (${slot.posCode})`}
      className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex translate-y-1/2 justify-center"
    >
      <span className="flex items-center gap-[5cqi] rounded-full border border-white/10 bg-sunken/90 px-[8cqi] py-[4cqi] shadow-e1">
        {fit !== "natural" && (
          <span
            className={cn(
              "font-num text-[max(9px,13cqi)] leading-none font-bold",
              fit === "near" ? "text-chem-1" : "text-chem-0",
            )}
          >
            {slot.posCode}
          </span>
        )}
        {Array.from({ length: MAX_PLAYER_CHEMISTRY }, (_, i) => (
          <span
            key={i}
            className={cn(
              "size-[max(4px,8cqi)] rounded-full",
              i < points ? PIP[points] : "bg-white/15",
            )}
          />
        ))}
        <span className="sr-only">{label}</span>
      </span>
    </div>
  );
}
