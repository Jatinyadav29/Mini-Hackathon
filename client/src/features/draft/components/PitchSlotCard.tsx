import { Plus, X } from "lucide-react";
import PlayerTile from "@/components/pitch/PlayerTile";
import type { PitchSlot, Player } from "@/types";

interface PitchSlotCardProps {
  slot: PitchSlot;
  player: Player | undefined;
  onSelect: () => void;
  onRemove: () => void;
}

export default function PitchSlotCard({ slot, player, onSelect, onRemove }: PitchSlotCardProps) {
  if (player) {
    return (
      <div className="group relative w-full transition-all duration-200 hover:scale-[1.03]">
        <button
          onClick={onRemove}
          className="absolute -top-1.5 -right-1.5 z-30 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-red-600 text-white opacity-100 shadow-xl active:scale-95 sm:-top-2 sm:-right-2 sm:h-6 sm:w-6"
          title="Clear Slot"
        >
          <X className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
        </button>
        <PlayerTile player={player} posCode={slot.posCode} showFlag />
      </div>
    );
  }

  return (
    <button
      onClick={onSelect}
      className="group flex min-h-36.25 w-full cursor-pointer flex-col items-center justify-center space-y-1 rounded-2xl border-2 border-dashed border-slate-800/90 bg-black/50 p-1.5 transition duration-200 hover:border-blue-500 hover:bg-black/80 sm:min-h-48.75 sm:space-y-2 sm:rounded-3xl sm:p-4 md:min-h-52.5"
    >
      <div className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-800 bg-slate-900 text-zinc-500 transition group-hover:border-blue-500/40 group-hover:bg-blue-600/20 group-hover:text-blue-400 sm:h-12 sm:w-12">
        <Plus className="h-3.5 w-3.5 sm:h-6 sm:w-6" />
      </div>
      <span className="font-['Kodchasan'] text-xs font-bold tracking-wider text-zinc-400 uppercase group-hover:text-white sm:text-base">
        {slot.posCode}
      </span>
      <span className="hidden max-w-full truncate text-[9px] font-light text-zinc-500 group-hover:text-zinc-300 sm:inline sm:text-xs">
        {slot.label}
      </span>
    </button>
  );
}
