import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { PackageOpenIcon, SearchX } from "lucide-react";
import ApiErrorView from "@/components/feedback/ApiErrorView";
import FormAlert from "@/components/feedback/FormAlert";
import StatusView from "@/components/feedback/StatusView";
import { Button } from "@/components/ui/button";
import { GameButton } from "@/components/ui/GameButton";
import { HudPanel } from "@/components/ui/HudPanel";
import { getApiError } from "@/lib/api";
import { formationSlots } from "@/lib/formation";
import { slotOf, squadChemistry, squadPlayers } from "@/lib/squad";
import { resolveVariant } from "@/components/cards/cardVariants";
import Pitch from "@/components/pitch/Pitch";
import { useSession } from "@/features/auth/hooks/useSession";
import CommentsPanel from "@/features/community/components/CommentsPanel";
import LikeButton from "@/features/community/components/LikeButton";
import ChallengeButton from "@/features/match/components/ChallengeButton";
import SquadHud from "@/features/draft/components/SquadHud";
import { lineRatings } from "@/features/draft/squadStats";
import PlayerDetailSheet from "@/features/players/components/PlayerDetailSheet";
import type { Player } from "@/types";
import CaptainMenu from "../components/CaptainMenu";
import CardThemeMenu from "../components/CardThemeMenu";
import ExportImageButton from "../components/ExportImageButton";
import RemixButton from "../components/RemixButton";
import SharePanel from "../components/SharePanel";
import SquadViewerSkeleton from "../components/SquadViewerSkeleton";
import ViewerHeader from "../components/ViewerHeader";
import ViewSlotCard from "../components/ViewSlotCard";
import { useSquad } from "../hooks/useSquad";
import { useUpdateSquad } from "../hooks/useUpdateSquad";

const MENU_TRIGGER = "w-full justify-start [&>svg:last-child]:ml-auto";

/**
 * `/squad/:squadId`: open to everyone, so public squads work as share links. The builder's
 * layout (pitch, squad HUD beside it); the owner gets Share and Card style panels, a visitor a
 * "build your own" panel.
 */
export default function SquadViewer() {
  const { squadId = "" } = useParams<{ squadId: string }>();
  const { user } = useSession();
  const { data: squad, isPending, error, refetch } = useSquad(squadId);
  const [inspected, setInspected] = useState<Player | null>(null);
  const updateSquad = useUpdateSquad(squadId);
  // Signed-out visitors (share links) have no collection to go back to.
  const backTo = user ? "/collection" : "/";

  const players = useMemo(() => (squad ? squadPlayers(squad) : {}), [squad]);
  const formation = squad?.formation ?? "";
  // Live, so squads saved before chemistry existed (stored 0) show their real value.
  const chemistry = useMemo(() => squadChemistry(formation, players), [formation, players]);
  const lines = useMemo(() => lineRatings(formation, players), [formation, players]);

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

  const isOwner = user?.id === squad.owner.id;
  // Likes and comments are for public squads; a private one is the owner's alone.
  const isPublic = squad.visibility === "public";
  const theme = squad.cardTheme ?? "auto";
  const captainId = squad.captainSlot ? (players[squad.captainSlot]?.id ?? null) : null;
  const styleError = updateSquad.error ? getApiError(updateSquad.error).message : null;

  return (
    <div className="bg-stage font-ui">
      <div className="mx-auto max-w-page px-(--space-gutter) pt-6 pb-12 sm:pt-8">
        <ViewerHeader
          squad={squad}
          isOwner={isOwner}
          backTo={backTo}
          actions={
            <>
              {isPublic && <LikeButton squad={squad} isOwner={isOwner} signedIn={user !== null} />}
              <RemixButton squad={squad} />
              <ChallengeButton squad={squad} isOwner={isOwner} />
              <ExportImageButton squad={squad} />
            </>
          }
        />

        {/* Below lg: HUD, pitch, side panels. lg+: pitch left; HUD over the panels on the right. */}
        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr] xl:gap-x-6">
          <SquadHud
            formation={squad.formation}
            ovr={squad.ovr}
            chemistry={chemistry.total}
            filled={Object.keys(players).length}
            lines={lines}
            className="lg:col-start-2 lg:row-start-1"
          />

          <section
            aria-label="Pitch"
            className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1"
          >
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
                    captain={captain && player !== undefined}
                    onInspect={setInspected}
                  />
                );
              }}
            />
          </section>

          <div className="grid content-start gap-5 lg:col-start-2 lg:row-start-2">
            {isOwner ? (
              <>
                <SharePanel squad={squad} />
                <HudPanel title="Card style" titleAs="h2" tone="none">
                  <div className="grid gap-2 xs:grid-cols-2 lg:grid-cols-1">
                    <CardThemeMenu
                      value={theme}
                      disabled={updateSquad.isPending}
                      onChange={(cardTheme) => updateSquad.mutate({ cardTheme })}
                      className={MENU_TRIGGER}
                    />
                    <CaptainMenu
                      players={formationSlots(squad.formation).flatMap((s) => players[s.id] ?? [])}
                      value={captainId}
                      disabled={updateSquad.isPending}
                      onChange={(id) =>
                        updateSquad.mutate({ captainSlot: slotOf(players, id) ?? null })
                      }
                      className={MENU_TRIGGER}
                    />
                  </div>
                  {styleError && (
                    <div className="mt-3">
                      <FormAlert message={styleError} />
                    </div>
                  )}
                </HudPanel>
              </>
            ) : (
              <HudPanel title="Your turn" titleAs="h2" tone="volt">
                <p className="text-small text-dim">
                  {squad.owner.name} built this XI. Remix it to make it yours, or open ten packs and
                  draft one of your own.
                </p>
                <GameButton size="md" asChild className="mt-4 w-full">
                  <Link to="/draft/play">
                    <PackageOpenIcon aria-hidden />
                    Start a draft
                  </Link>
                </GameButton>
              </HudPanel>
            )}
            {isPublic && <CommentsPanel squad={squad} viewerId={user?.id} />}
          </div>
        </div>
      </div>
      <PlayerDetailSheet player={inspected} onClose={() => setInspected(null)} />
    </div>
  );
}
