import PlayerTile from "@/components/pitch/PlayerTile";
import type { PitchSlot, Player } from "@/types";

interface ViewSlotCardProps {
  slot: PitchSlot;
  player: Player | undefined;
}

export default function ViewSlotCard({ slot, player }: ViewSlotCardProps) {
  if (!player) {
    return (
      <div className="flex aspect-2/3 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-800/80 bg-black/40 p-1 sm:aspect-3/4 sm:rounded-2xl sm:p-2">
        <span className="font-['Kodchasan'] text-xs font-bold tracking-wider text-zinc-600 uppercase sm:text-sm">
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
