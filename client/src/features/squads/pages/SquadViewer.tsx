import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router";
import { ArrowLeft, Calendar, SearchX } from "lucide-react";
import ApiErrorView from "@/components/feedback/ApiErrorView";
import StatusView from "@/components/feedback/StatusView";
import { Button } from "@/components/ui/button";
import { getApiError } from "@/lib/api";
import { MAX_SQUAD_CHEMISTRY } from "@/lib/chemistry";
import { formationSlots } from "@/lib/formation";
import { slotOf, squadChemistry, squadPlayers } from "@/lib/squad";
import { resolveVariant } from "@/components/cards/cardVariants";
import Pitch from "@/components/pitch/Pitch";
import { useSession } from "@/features/auth/hooks/useSession";
import PlayerDetailSheet from "@/features/players/components/PlayerDetailSheet";
import type { Player } from "@/types";
import ViewSlotCard from "../components/ViewSlotCard";
import CaptainMenu from "../components/CaptainMenu";
import CardThemeMenu from "../components/CardThemeMenu";
import ShareControls from "../components/ShareControls";
import SquadViewerSkeleton from "../components/SquadViewerSkeleton";
import { useSquad } from "../hooks/useSquad";
import { useUpdateSquad } from "../hooks/useUpdateSquad";

/** `/squad/:squadId`: open to everyone, so public squads work as share links. */
export default function SquadViewer() {
  const { squadId = "" } = useParams<{ squadId: string }>();
  const navigate = useNavigate();
  const { user } = useSession();
  const { data: squad, isPending, error, refetch } = useSquad(squadId);
  const [inspected, setInspected] = useState<Player | null>(null);
  const updateSquad = useUpdateSquad(squadId);
  // Signed-out visitors (share links) have no collection to go back to.
  const backTo = user ? "/collection" : "/";

  if (isPending) return <SquadViewerSkeleton />;

  const apiError = error ? getApiError(error) : null;
  // Private squads of other users are a 404 too, so the page can't tell "private" from "gone".
  const notFound = apiError?.status === 404 || apiError?.code === "INVALID_ID";

  if (apiError && !notFound) {
    return <ApiErrorView error={error} onRetry={() => void refetch()} />;
  }

  if (!squad) {
    return (
      <StatusView
        tone="empty"
        icon={SearchX}
        title="Squad not found"
        description="It was deleted, it's private, or the link is wrong."
        actions={
          <Button variant="volt" size="lg" asChild>
            <Link to={backTo}>{user ? "Back to your collection" : "Go home"}</Link>
          </Button>
        }
      />
    );
  }

  const players = squadPlayers(squad);
  // Live, so squads saved before chemistry existed (stored 0) show their real value.
  const chemistry = squadChemistry(squad.formation, players);
  const isOwner = user?.id === squad.owner.id;
  const theme = squad.cardTheme ?? "auto";
  const captainId = squad.captainSlot ? (players[squad.captainSlot]?.id ?? null) : null;
  const styleError = updateSquad.error ? getApiError(updateSquad.error).message : null;

  return (
    <div className="min-h-screen bg-[#000000] px-3 pt-4 pb-24 font-['Outfit'] text-slate-100 selection:bg-blue-600 selection:text-white sm:px-6 sm:pt-6 md:px-8">
      <div className="mx-auto max-w-7xl space-y-6 md:space-y-8">
        <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-slate-800/80 bg-slate-900/40 p-4 shadow-2xl backdrop-blur-md sm:flex-row sm:items-center sm:p-6">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <button
              onClick={() => navigate(backTo)}
              className="flex shrink-0 cursor-pointer items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 p-2.5 text-zinc-300 transition-transform hover:bg-blue-600 hover:text-white active:scale-95 sm:p-3"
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

        {isOwner && (
          <div className="flex flex-wrap items-center gap-2">
            <CardThemeMenu
              value={theme}
              disabled={updateSquad.isPending}
              onChange={(cardTheme) => updateSquad.mutate({ cardTheme })}
            />
            <CaptainMenu
              players={formationSlots(squad.formation).flatMap((s) => players[s.id] ?? [])}
              value={captainId}
              disabled={updateSquad.isPending}
              onChange={(id) => updateSquad.mutate({ captainSlot: slotOf(players, id) ?? null })}
            />
            {styleError && (
              <p role="alert" className="text-sm font-semibold text-danger">
                {styleError}
              </p>
            )}
          </div>
        )}

        <Pitch
          formation={squad.formation}
          chemistry={chemistry}
          renderSlot={(slot) => {
            const player = players[slot.id];
            const captain = slot.id === squad.captainSlot;
            return (
              <ViewSlotCard
                slot={slot}
                player={player}
                variant={player && resolveVariant(player, { theme, captain })}
                captain={captain}
                onInspect={setInspected}
              />
            );
          }}
        />
        <PlayerDetailSheet player={inspected} onClose={() => setInspected(null)} />
      </div>
    </div>
  );
}
