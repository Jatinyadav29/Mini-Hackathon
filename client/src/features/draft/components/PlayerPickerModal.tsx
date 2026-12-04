import { X, UserCheck, ShieldAlert } from "lucide-react";
import { getApiError } from "@/lib/api";
import { countryCode, flagEmoji, playerAvatarUrl } from "@/lib/player";
import { usePlayers } from "@/features/players/hooks/usePlayers";
import type { PitchSlot, Player } from "@/types";

interface PlayerPickerModalProps {
  slot: PitchSlot;
  /** Players already on the pitch. */
  excludeIds: string[];
  onSelect: (player: Player) => void;
  onClose: () => void;
}

export default function PlayerPickerModal({
  slot,
  excludeIds,
  onSelect,
  onClose,
}: PlayerPickerModalProps) {
  const players = usePlayers(slot.category);
  const candidates = (players.data?.pages ?? [])
    .flatMap((page) => page.players)
    .filter((player) => !excludeIds.includes(player.id));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 backdrop-blur-md sm:p-6">
      <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-800 bg-[#0a0d14] shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-800 bg-black/60 p-4 sm:p-6">
          <div>
            <h3 className="text-lg font-bold text-white sm:text-xl">Draft Candidate</h3>
            <p className="font-['Kodchasan'] text-xs text-zinc-400 sm:text-sm">
              Position:{" "}
              <span className="font-semibold text-blue-500">
                {slot.label} ({slot.posCode})
              </span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-slate-800 bg-slate-900 p-2 text-zinc-400 transition hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid flex-1 scrollbar-thin scrollbar-thumb-slate-700 auto-rows-max grid-cols-2 gap-3 overflow-y-auto p-4 sm:grid-cols-3 sm:gap-5 sm:p-6 md:grid-cols-4">
          {players.isPending ? (
            <p className="col-span-full py-16 text-center text-sm text-zinc-500" role="status">
              Loading players…
            </p>
          ) : players.isError ? (
            <div className="col-span-full space-y-3 py-16 text-center text-sm text-zinc-400">
              <ShieldAlert className="mx-auto h-10 w-10 text-red-400" />
              <p>{getApiError(players.error).message}</p>
              <button
                onClick={() => players.refetch()}
                className="cursor-pointer rounded-xl border border-slate-700 px-4 py-2 font-['Kodchasan'] text-xs font-bold text-zinc-200 hover:border-blue-500"
              >
                Try Again
              </button>
            </div>
          ) : candidates.length > 0 ? (
            candidates.map((candidate) => (
              <div
                key={candidate.id}
                onClick={() => onSelect(candidate)}
                className="group relative flex min-h-52.5 cursor-pointer flex-col items-center justify-between overflow-hidden rounded-2xl border border-slate-800 bg-linear-to-b from-[#181c28] via-[#0d101a] to-[#05060a] p-3 shadow-xl transition duration-200 hover:border-blue-500 hover:shadow-2xl hover:shadow-blue-600/20 sm:p-4"
              >
                {/* Rating & Position */}
                <div className="flex w-full shrink-0 items-center justify-between border-b border-slate-800 pb-1.5">
                  <span className="font-['Kodchasan'] text-base font-extrabold text-amber-400 sm:text-xl">
                    {candidate.rating}
                  </span>
                  <span className="font-['Kodchasan'] text-xs font-bold tracking-wider text-blue-400 uppercase sm:text-sm">
                    {slot.posCode}
                  </span>
                </div>

                {/* Image */}
                <div className="my-1 flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-800 bg-black/60 transition duration-200 group-hover:scale-105 sm:h-24 sm:w-24">
                  <img
                    src={playerAvatarUrl(candidate)}
                    alt={candidate.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>

                {/* Details */}
                <div className="w-full shrink-0 space-y-0.5 text-center">
                  <h4 className="truncate text-xs font-bold text-white transition group-hover:text-blue-400 sm:text-sm">
                    {candidate.name}
                  </h4>
                  <p className="flex items-center justify-center gap-1 font-['Kodchasan'] text-[11px] text-zinc-400">
                    <span>{flagEmoji(candidate)}</span>
                    <span>{countryCode(candidate)}</span>
                  </p>
                </div>

                {/* Select Button */}
                <button className="mt-1 flex w-full shrink-0 items-center justify-center gap-1.5 rounded-xl border border-blue-600/30 bg-blue-600/20 py-1.5 font-['Kodchasan'] text-xs font-bold text-blue-400 transition group-hover:bg-blue-600 group-hover:text-white">
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>Select</span>
                </button>
              </div>
            ))
          ) : (
            <div className="col-span-full py-16 text-center text-sm text-zinc-500 sm:text-base">
              <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-zinc-600" />
              No available candidates found for this position.
            </div>
          )}
          {players.hasNextPage && (
            <button
              onClick={() => players.fetchNextPage()}
              disabled={players.isFetchingNextPage}
              className="col-span-full cursor-pointer rounded-xl border border-slate-800 py-3 font-['Kodchasan'] text-xs font-bold text-zinc-300 transition hover:border-blue-500 hover:text-white disabled:cursor-wait disabled:opacity-60 sm:text-sm"
            >
              {players.isFetchingNextPage ? "Loading…" : "Load More Players"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
