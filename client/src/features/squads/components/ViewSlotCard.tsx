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

  return (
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
        <p className="font-['Kodchasan'] text-[9px] font-semibold tracking-wide text-zinc-400 sm:text-xs">
          {player.country ? player.country.slice(0, 3).toUpperCase() : "N/A"}
        </p>
      </div>
    </div>
  );
}
