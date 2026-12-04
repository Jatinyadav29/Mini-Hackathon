import { Link, useNavigate } from "react-router";
import { Trash2, Eye, Plus, Calendar, Globe, Lock, ShieldAlert, Shirt } from "lucide-react";
import ApiErrorView from "@/components/feedback/ApiErrorView";
import StatusView from "@/components/feedback/StatusView";
import { Button } from "@/components/ui/button";
import { getApiError } from "@/lib/api";
import { flagEmoji } from "@/lib/player";
import { squadPlayers } from "@/lib/squad";
import { useMySquads } from "../hooks/useMySquads";
import { useDeleteSquad } from "../hooks/useDeleteSquad";
import SquadCardSkeleton from "../components/SquadCardSkeleton";

export default function Collection() {
  const navigate = useNavigate();
  const squads = useMySquads();
  const deleteSquad = useDeleteSquad();
  const savedSquads = squads.data ?? [];

  return (
    <div className="min-h-screen bg-[#000000] px-4 pt-6 pb-20 font-['Outfit'] text-slate-100 selection:bg-blue-600 selection:text-white sm:px-6 sm:pt-10 md:px-8">
      <div className="mx-auto max-w-7xl space-y-8 sm:space-y-10">
        <div className="flex flex-col items-start justify-between gap-6 border-b border-slate-800/80 pb-6 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-2">
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
              Squad Collection
            </h1>
            <p className="text-xs leading-relaxed font-normal text-zinc-400 sm:text-sm md:text-base">
              View your saved line-ups here.
            </p>
          </div>

          <div className="flex w-full items-center justify-between gap-3 sm:gap-4 md:w-auto md:justify-end">
            <span className="rounded-full border border-slate-800 bg-slate-900 px-3.5 py-2 font-['Kodchasan'] text-xs font-bold whitespace-nowrap text-blue-400 sm:px-4 sm:py-2.5 sm:text-sm md:text-base">
              Squads: {savedSquads.length}
            </span>

            <button
              onClick={() => navigate("/draft")}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-blue-600 px-4 py-2.5 font-['Kodchasan'] text-xs font-bold whitespace-nowrap text-white shadow-lg shadow-blue-600/30 transition-transform duration-200 hover:bg-blue-500 active:scale-95 sm:px-6 sm:py-3 sm:text-sm md:text-base"
            >
              <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>New Draft</span>
            </button>
          </div>
        </div>

        {deleteSquad.isError && (
          <p role="alert" className="flex items-center gap-1.5 text-sm font-semibold text-red-400">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            {getApiError(deleteSquad.error).message}
          </p>
        )}

        {squads.isPending ? (
          <div
            role="status"
            aria-label="Loading your squads"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 md:gap-8 lg:grid-cols-3"
          >
            {Array.from({ length: 3 }, (_, i) => (
              <SquadCardSkeleton key={i} />
            ))}
          </div>
        ) : squads.isError ? (
          <ApiErrorView error={squads.error} onRetry={() => void squads.refetch()} />
        ) : savedSquads.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 md:gap-8 lg:grid-cols-3">
            {savedSquads.map((squad) => {
              const playersList = Object.values(squadPlayers(squad));
              const isDeleting = deleteSquad.isPending && deleteSquad.variables === squad.id;

              return (
                <div
                  key={squad.id}
                  className="group flex flex-col justify-between space-y-5 rounded-3xl border border-slate-800 bg-slate-900/40 p-5 shadow-xl transition-transform duration-300 hover:border-blue-600/60 hover:shadow-2xl hover:shadow-blue-600/10 sm:space-y-6 sm:p-6 md:p-8"
                >
                  <div className="space-y-4 sm:space-y-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <h2 className="truncate text-lg font-bold text-white transition-transform duration-200 group-hover:text-blue-500 sm:text-xl md:text-2xl">
                          {squad.name}
                        </h2>
                        <p className="flex items-center gap-1.5 font-['Kodchasan'] text-xs text-zinc-400 sm:gap-2 sm:text-sm">
                          <Calendar className="h-3.5 w-3.5 shrink-0 text-blue-500" />
                          <span>{new Date(squad.createdAt).toLocaleDateString()}</span>
                          <span>•</span>
                          <span className="font-semibold text-blue-400">{squad.formation}</span>
                          <span>•</span>
                          {squad.visibility === "public" ? (
                            <Globe className="h-3.5 w-3.5 shrink-0" aria-label="Public" />
                          ) : (
                            <Lock className="h-3.5 w-3.5 shrink-0" aria-label="Private" />
                          )}
                        </p>
                      </div>

                      <div className="shrink-0 rounded-xl border border-blue-600/30 bg-blue-600/10 px-2.5 py-1 font-['Kodchasan'] text-xs font-bold text-blue-400 sm:px-3.5 sm:py-1.5 sm:text-sm">
                        OVR {squad.ovr}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-800/80 bg-black/60 p-3 sm:grid-cols-3 sm:gap-2.5 sm:p-4">
                      {playersList.slice(0, 6).map((player) => (
                        <div
                          key={player.id}
                          className="flex items-center gap-1.5 overflow-hidden rounded-lg border border-slate-800/40 bg-slate-900/40 p-1.5"
                        >
                          <span className="shrink-0 text-xs sm:text-sm">{flagEmoji(player)}</span>
                          <span className="truncate text-xs font-medium text-zinc-300 sm:text-sm">
                            {player.name.split(" ").pop()}
                          </span>
                        </div>
                      ))}
                      {playersList.length > 6 && (
                        <div className="col-span-2 border-t border-slate-800/60 pt-1.5 text-center font-['Kodchasan'] text-xs text-zinc-400 sm:col-span-3 sm:text-sm">
                          + {playersList.length - 6} more players
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-slate-800/80 pt-4 sm:pt-6">
                    <button
                      onClick={() => navigate(`/squad/${squad.id}`)}
                      className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-blue-600 px-3 py-2.5 font-['Kodchasan'] text-xs font-bold text-white shadow-md transition-transform hover:bg-blue-500 active:scale-95 sm:px-4 sm:py-3 sm:text-sm md:text-base"
                    >
                      <Eye className="h-4 w-4" />
                      <span>View Pitch</span>
                    </button>

                    <button
                      onClick={() => deleteSquad.mutate(squad.id)}
                      disabled={isDeleting}
                      className="flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-red-500/20 bg-red-500/10 px-3 py-2.5 font-['Kodchasan'] text-xs font-semibold text-red-400 transition-transform hover:bg-red-600 hover:text-white active:scale-95 disabled:cursor-wait disabled:opacity-60 sm:gap-2 sm:px-4 sm:py-3 sm:text-sm md:text-base"
                      title="Delete Squad"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>{isDeleting ? "Deleting…" : "Delete"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <StatusView
            tone="empty"
            icon={Shirt}
            title="No squads yet"
            description="Draft an XI from packs or build one freely, then save it to find it here."
            actions={
              <>
                <Button variant="volt" size="lg" asChild>
                  <Link to="/draft/play">Start a draft</Link>
                </Button>
                <Button variant="outline" size="lg" asChild>
                  <Link to="/draft">Free build</Link>
                </Button>
              </>
            }
          />
        )}
      </div>
    </div>
  );
}
