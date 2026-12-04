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
    <div className="relative flex aspect-2/3 w-full flex-col items-center justify-between overflow-hidden rounded-xl border-2 border-blue-500/60 bg-linear-to-b from-[#181c28] via-[#0b0e17] to-[#040508] p-1 text-center shadow-2xl sm:aspect-3/4 sm:rounded-2xl sm:p-2">
      <div className="flex w-full items-center justify-between border-b border-white/10 pb-0.5 sm:pb-1.5">
        <span className="font-['Kodchasan'] text-xs font-black text-amber-400 sm:text-base md:text-lg">
          {player.rating}
        </span>
        <span className="font-['Kodchasan'] text-[9px] font-extrabold tracking-wider text-blue-400 uppercase sm:text-xs">
          {posCode}
        </span>
      </div>
      <div className="flex aspect-square w-3/5 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-800 bg-black/70 shadow-inner sm:rounded-xl">
        <img
          src={playerAvatarUrl(player)}
          alt={player.name}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      </div>
      <div className="w-full space-y-0 sm:space-y-0.5">
        <h5 className="max-w-full truncate text-[9px] leading-tight font-bold text-white sm:text-xs md:text-sm">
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
