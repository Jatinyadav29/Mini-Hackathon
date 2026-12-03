import { Plus, X } from "lucide-react";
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
        <div className="relative flex min-h-36.25 w-full flex-col items-center justify-between overflow-hidden rounded-2xl border-2 border-blue-500/60 bg-linear-to-b from-[#181c28] via-[#0b0e17] to-[#040508] p-1.5 text-center shadow-2xl sm:min-h-48.75 sm:rounded-3xl sm:p-3 md:min-h-52.5">
          <div className="flex w-full items-center justify-between border-b border-white/10 pb-0.5 sm:pb-1.5">
            <span className="font-['Kodchasan'] text-xs font-black text-amber-400 sm:text-lg md:text-xl">
              {player.rating || 85}
            </span>
            <span className="font-['Kodchasan'] text-[10px] font-extrabold tracking-wider text-blue-400 uppercase sm:text-xs md:text-sm">
              {slot.posCode}
            </span>
          </div>
          <div className="my-0.5 flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-800 bg-black/70 shadow-inner sm:my-1 sm:h-20 sm:w-20 sm:rounded-2xl md:h-22 md:w-22">
            <img
              src={
                player.image ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  player.name,
                )}&background=0284c7&color=fff`
              }
              alt={player.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="w-full space-y-0 sm:space-y-1">
            <h5 className="max-w-full truncate text-[10px] leading-tight font-bold text-white sm:text-xs md:text-sm">
              {player.name}
            </h5>
            <p className="flex items-center justify-center gap-1 font-['Kodchasan'] text-[9px] font-semibold tracking-wide text-zinc-400 sm:text-xs">
              <span>{player.flag || "⚽"}</span>
              <span>{player.country ? player.country.slice(0, 3).toUpperCase() : "N/A"}</span>
            </p>
          </div>
        </div>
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
