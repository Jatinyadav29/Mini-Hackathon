import { countryCode, flagEmoji, playerAvatarUrl } from "@/lib/player";
import type { Player } from "@/types";

interface PlayerTileProps {
  player: Player;
  posCode: string;
  /** Show the flag next to the country code (the draft pitch does, the squad viewer doesn't). */
  showFlag?: boolean;
}

/** A filled pitch slot: rating, position, photo, name, country. */
export default function PlayerTile({ player, posCode, showFlag = false }: PlayerTileProps) {
  return (
    <div className="relative flex min-h-36.25 w-full flex-col items-center justify-between overflow-hidden rounded-2xl border-2 border-blue-500/60 bg-linear-to-b from-[#181c28] via-[#0b0e17] to-[#040508] p-1.5 text-center shadow-2xl sm:min-h-48.75 sm:rounded-3xl sm:p-3 md:min-h-52.5">
      <div className="flex w-full items-center justify-between border-b border-white/10 pb-0.5 sm:pb-1.5">
        <span className="font-['Kodchasan'] text-xs font-black text-amber-400 sm:text-lg md:text-xl">
          {player.rating}
        </span>
        <span className="font-['Kodchasan'] text-[10px] font-extrabold tracking-wider text-blue-400 uppercase sm:text-xs md:text-sm">
          {posCode}
        </span>
      </div>
      <div className="my-0.5 flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-800 bg-black/70 shadow-inner sm:my-1 sm:h-20 sm:w-20 sm:rounded-2xl md:h-22 md:w-22">
        <img
          src={playerAvatarUrl(player)}
          alt={player.name}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      </div>
      <div className="w-full space-y-0 sm:space-y-1">
        <h5 className="max-w-full truncate text-[10px] leading-tight font-bold text-white sm:text-xs md:text-sm">
          {player.name}
        </h5>
        {showFlag ? (
          <p className="flex items-center justify-center gap-1 font-['Kodchasan'] text-[9px] font-semibold tracking-wide text-zinc-400 sm:text-xs">
            <span>{flagEmoji(player)}</span>
            <span>{countryCode(player)}</span>
          </p>
        ) : (
          <p className="font-['Kodchasan'] text-[9px] font-semibold tracking-wide text-zinc-400 sm:text-xs">
            {countryCode(player)}
          </p>
        )}
      </div>
    </div>
  );
}
