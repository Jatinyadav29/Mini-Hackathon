import PlayerTile from "@/components/pitch/PlayerTile";
import type { PitchSlot, Player } from "@/types";

interface ViewSlotCardProps {
  slot: PitchSlot;
  player: Player | undefined;
}

export default function ViewSlotCard({ slot, player }: ViewSlotCardProps) {
  if (!player) {
    return (
      <div className="flex min-h-36.25 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-800/80 bg-black/40 p-1.5 sm:min-h-48.75 sm:rounded-3xl sm:p-4 md:min-h-52.5">
        <span className="font-['Kodchasan'] text-xs font-bold tracking-wider text-zinc-600 uppercase sm:text-base">
          {slot.posCode}
        </span>
        <span className="hidden max-w-full truncate text-[9px] font-light text-zinc-600 sm:inline sm:text-xs">
          Empty
        </span>
      </div>
    );
  }

  return <PlayerTile player={player} posCode={slot.posCode} />;
}
