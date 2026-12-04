import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { ArrowLeft, ShieldAlert, Calendar } from "lucide-react";
import { getApiError } from "@/lib/api";
import { MAX_SQUAD_CHEMISTRY } from "@/lib/chemistry";
import { squadChemistry, squadPlayers } from "@/lib/squad";
import Pitch from "@/components/pitch/Pitch";
import { useSession } from "@/features/auth/hooks/useSession";
import PlayerDetailSheet from "@/features/players/components/PlayerDetailSheet";
import type { Player } from "@/types";
import ViewSlotCard from "../components/ViewSlotCard";
import ShareControls from "../components/ShareControls";
import { useSquad } from "../hooks/useSquad";

/** `/squad/:squadId`: open to everyone, so public squads work as share links. */
export default function SquadViewer() {
  const { squadId = "" } = useParams<{ squadId: string }>();
  const navigate = useNavigate();
  const { user } = useSession();
  const { data: squad, isPending, error, refetch } = useSquad(squadId);
  const [inspected, setInspected] = useState<Player | null>(null);
  // Signed-out visitors (share links) have no collection to go back to.
  const backTo = user ? "/collection" : "/";

  if (isPending) {
    return (
      <p className="py-24 text-center text-sm text-zinc-500" role="status">
        Loading squad…
      </p>
    );
  }

  const apiError = error ? getApiError(error) : null;
  // Private squads of other users are a 404 too, so the page can't tell "private" from "gone".
  const notFound = apiError?.status === 404 || apiError?.code === "INVALID_ID";

  if (apiError && !notFound) {
    return (
      <div className="space-y-3 py-24 text-center text-sm text-zinc-400">
        <ShieldAlert className="mx-auto h-10 w-10 text-red-400" />
        <p>{apiError.message}</p>
        <button
          onClick={() => refetch()}
          className="cursor-pointer rounded-xl border border-slate-700 px-4 py-2 font-['Kodchasan'] text-xs font-bold text-zinc-200 hover:border-blue-500"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!squad) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center space-y-4 bg-[#000000] p-4 font-['Outfit'] text-white">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-red-400">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <div className="space-y-1 text-center">
          <h2 className="text-2xl font-bold">Squad Not Found</h2>
          <p className="text-xs text-zinc-400 sm:text-sm">
            This squad was deleted, is private, or does not exist.
          </p>
        </div>
        <button
          onClick={() => navigate(backTo)}
          className="cursor-pointer rounded-2xl bg-blue-600 px-6 py-2.5 font-['Kodchasan'] text-xs font-bold text-white transition hover:bg-blue-500 active:scale-95 sm:text-sm"
        >
          {user ? "Return to Collection" : "Go Home"}
        </button>
      </div>
    );
  }

  const players = squadPlayers(squad);
  // Live, so squads saved before chemistry existed (stored 0) show their real value.
  const chemistry = squadChemistry(squad.formation, players);
  const isOwner = user?.id === squad.owner.id;

  return (
    <div className="min-h-screen bg-[#000000] px-3 pt-4 pb-24 font-['Outfit'] text-slate-100 selection:bg-blue-600 selection:text-white sm:px-6 sm:pt-6 md:px-8">
      <div className="mx-auto max-w-7xl space-y-6 md:space-y-8">
        <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-slate-800/80 bg-slate-900/40 p-4 shadow-2xl backdrop-blur-md sm:flex-row sm:items-center sm:p-6">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <button
              onClick={() => navigate(backTo)}
              className="flex shrink-0 cursor-pointer items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 p-2.5 text-zinc-300 transition hover:bg-blue-600 hover:text-white active:scale-95 sm:p-3"
              title="Back to Vault"
            >
              <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>

            <div className="min-w-0 space-y-1">
              <h1 className="truncate text-xl font-bold text-white sm:text-3xl">{squad.name}</h1>
              <div className="flex flex-wrap items-center gap-2 font-['Kodchasan'] text-xs text-zinc-400 sm:text-sm">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-blue-500" />
                  {new Date(squad.createdAt).toLocaleDateString()}
                </span>
                <span>•</span>
                <span className="font-semibold text-blue-400">{squad.formation} Formation</span>
                {!isOwner && (
                  <>
                    <span>•</span>
                    <span>by {squad.owner.name}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex w-full flex-wrap items-center justify-end gap-3 sm:w-auto">
            {isOwner && <ShareControls squad={squad} />}
            <div className="rounded-2xl border border-slate-800/80 bg-black/80 px-4 py-2 text-center sm:px-6 sm:py-2.5">
              <span className="block font-['Kodchasan'] text-[11px] text-zinc-400 sm:text-xs">
                Average OVR
              </span>
              <span className="font-['Kodchasan'] text-base font-bold text-amber-400 sm:text-xl">
                {squad.ovr}
              </span>
            </div>
            <div className="rounded-2xl border border-slate-800/80 bg-black/80 px-4 py-2 text-center sm:px-6 sm:py-2.5">
              <span className="block font-['Kodchasan'] text-[11px] text-zinc-400 sm:text-xs">
                Chemistry
              </span>
              <span
                data-testid="chemistry-total"
                className="font-['Kodchasan'] text-base font-bold text-chem-3 sm:text-xl"
              >
                {chemistry.total}
                <span className="text-xs text-zinc-500 sm:text-sm"> / {MAX_SQUAD_CHEMISTRY}</span>
              </span>
            </div>
          </div>
        </div>

        <Pitch
          formation={squad.formation}
          chemistry={chemistry}
          renderSlot={(slot) => (
            <ViewSlotCard slot={slot} player={players[slot.id]} onInspect={setInspected} />
          )}
        />
        <PlayerDetailSheet player={inspected} onClose={() => setInspected(null)} />
      </div>
    </div>
  );
}
