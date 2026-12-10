import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { motion, type Variants } from "motion/react";
import { HammerIcon, PlayIcon, ShuffleIcon, SwordsIcon } from "lucide-react";
import ApiErrorView from "@/components/feedback/ApiErrorView";
import FormAlert from "@/components/feedback/FormAlert";
import StatusView from "@/components/feedback/StatusView";
import { Button } from "@/components/ui/button";
import { GameButton } from "@/components/ui/GameButton";
import { HudPanel } from "@/components/ui/HudPanel";
import { Skeleton } from "@/components/ui/skeleton";
import { SortRail } from "@/components/ui/SortRail";
import { useSession } from "@/features/auth/hooks/useSession";
import { usePublicSquads } from "@/features/community/hooks/usePublicSquads";
import { useMySquads } from "@/features/squads/hooks/useMySquads";
import { useSquad } from "@/features/squads/hooks/useSquad";
import { getApiError } from "@/lib/api";
import { duration, ease, stagger } from "@/lib/motion";
import type { Squad } from "@/types";
import RecentMatches from "../components/RecentMatches";
import SquadChoice from "../components/SquadChoice";
import SquadChoiceList from "../components/SquadChoiceList";
import { usePlayMatch } from "../hooks/usePlayMatch";
import { isFullXi } from "../match";

type OpponentTab = "community" | "mine";
const OPPONENT_TABS: readonly { id: OpponentTab; label: string }[] = [
  { id: "community", label: "Community" },
  { id: "mine", label: "My squads" },
];
const RANDOM = "random";

const boot: Variants = { hidden: {}, show: { transition: { staggerChildren: stagger.menu } } };
const rise: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: duration.slow, ease: ease.glide } },
};

const listSkeleton = (label: string) => (
  <div role="status" aria-label={label} className="grid gap-2">
    {Array.from({ length: 4 }, (_, i) => (
      <Skeleton key={i} className="h-15 w-full" />
    ))}
  </div>
);

/**
 * `/match`: pick one of your full XIs, then an opponent (a public squad, a random one near your
 * OVR, or another of your own), and kick off. `?home=` and `?away=` preselect (Challenge, Rematch).
 */
export default function MatchSetup() {
  const { user } = useSession();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const challenged = params.get("away");
  const mine = useMySquads();
  const feed = usePublicSquads("new");
  const play = usePlayMatch();

  // A squad challenged from its viewer may not be on the feed's first page: load it by id.
  const challengedSquad = useSquad(challenged ?? "", {
    enabled: challenged !== null && challenged !== RANDOM,
  });

  const [homePick, setHome] = useState<string | null>(params.get("home"));
  const [away, setAway] = useState<string | null>(challenged);
  const challengeIsMine = challengedSquad.data?.owner.id === user?.id;
  const [tabPick, setTab] = useState<OpponentTab | null>(null);
  const tab = tabPick ?? (challengeIsMine ? "mine" : "community");

  const squads = mine.data ?? [];
  const firstFull = squads.find(isFullXi);
  const home = homePick ?? firstFull?.id ?? null;
  const homeSquad = squads.find((s) => s.id === home);

  // Community: full public XIs of other people, the challenged one first.
  const communitySquads = dedupe([
    ...(challengedSquad.data && !challengeIsMine ? [challengedSquad.data] : []),
    ...(feed.data?.pages.flatMap((page) => page.items) ?? []),
  ]).filter((s) => s.owner.id !== user?.id && isFullXi(s));

  const awayName =
    away === RANDOM
      ? "Random opponent"
      : [...squads, ...communitySquads].find((s) => s.id === away)?.name;
  const canPlay = home !== null && away !== null && away !== home && !play.isPending;
  const playError = play.error ? getApiError(play.error).message : null;

  const kickOff = () => {
    if (!home || !away) return;
    play.mutate(
      { home, away },
      { onSuccess: (match) => navigate(`/match/${match.id}`, { state: { live: true } }) },
    );
  };

  const noSquads = mine.isSuccess && !firstFull;

  return (
    <div className="bg-stage font-ui">
      <motion.div
        variants={boot}
        initial="hidden"
        animate="show"
        className="mx-auto max-w-page px-(--space-gutter) pt-6 pb-12 sm:pt-8"
      >
        <motion.header variants={rise}>
          <p className="hud-label text-brand-bright">Match</p>
          <h1 className="mt-2 display-game text-4xl leading-none text-fg sm:text-5xl">
            Play a match
          </h1>
          <p className="mt-3 max-w-prose text-small text-dim">
            Your XI against any public squad. Ratings, chemistry and players in position decide the
            odds; the rest is football.
          </p>
        </motion.header>

        {noSquads ? (
          <motion.div variants={rise} className="mt-8">
            <StatusView
              tone="empty"
              icon={SwordsIcon}
              title="You need a full XI"
              description="Fill all 11 slots in a squad and save it, then bring it here."
              actions={
                <>
                  <Button variant="volt" size="lg" asChild>
                    <Link to="/draft/play">Play a draft</Link>
                  </Button>
                  <Button variant="ghost" size="lg" asChild>
                    <Link to="/draft">
                      <HammerIcon aria-hidden />
                      Free build
                    </Link>
                  </Button>
                </>
              }
            />
          </motion.div>
        ) : (
          <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_20rem]">
            <motion.div variants={rise} className="min-w-0">
              <HudPanel title="1 · Your XI" titleAs="h2" tone="brand" meta={homeSquad?.formation}>
                {mine.isPending ? (
                  listSkeleton("Loading your squads")
                ) : mine.isError ? (
                  <ApiErrorView
                    error={mine.error}
                    onRetry={() => void mine.refetch()}
                    size="inline"
                  />
                ) : (
                  <SquadChoiceList
                    name="home"
                    label="Your XI"
                    squads={squads}
                    value={home}
                    onChange={setHome}
                    blocked={away && away !== RANDOM ? { id: away, reason: "Opponent" } : null}
                  />
                )}
              </HudPanel>
            </motion.div>

            <motion.div variants={rise} className="min-w-0">
              <HudPanel title="2 · Opponent" titleAs="h2" tone="danger">
                <SortRail
                  label="From"
                  options={OPPONENT_TABS}
                  value={tab}
                  onChange={setTab}
                  className="mb-4"
                />
                {tab === "mine" ? (
                  mine.isPending ? (
                    listSkeleton("Loading your squads")
                  ) : (
                    <SquadChoiceList
                      name="away"
                      label="Opponent from your squads"
                      squads={squads}
                      value={away}
                      onChange={setAway}
                      blocked={home ? { id: home, reason: "Your XI" } : null}
                    />
                  )
                ) : (
                  <>
                    <SquadChoiceList
                      name="away"
                      label="Opponent from the community"
                      squads={communitySquads}
                      value={away}
                      onChange={setAway}
                      showOwner
                      before={
                        <SquadChoice
                          name="away"
                          value={RANDOM}
                          checked={away === RANDOM}
                          onSelect={setAway}
                          title="Random opponent"
                          line="A public XI close to your OVR"
                          icon={<ShuffleIcon aria-hidden className="size-5 shrink-0 text-volt" />}
                        />
                      }
                    />
                    {feed.isPending ? (
                      <div className="mt-2">{listSkeleton("Loading community squads")}</div>
                    ) : feed.isError ? (
                      <div className="mt-3">
                        <ApiErrorView
                          error={feed.error}
                          onRetry={() => void feed.refetch()}
                          size="inline"
                        />
                      </div>
                    ) : (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs text-faint">Only full public XIs are listed.</p>
                        {feed.hasNextPage && (
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={feed.isFetchingNextPage}
                            onClick={() => void feed.fetchNextPage()}
                          >
                            {feed.isFetchingNextPage ? "Loading…" : "Load more"}
                          </Button>
                        )}
                      </div>
                    )}
                  </>
                )}
              </HudPanel>
            </motion.div>

            <motion.div variants={rise} className="grid content-start gap-5">
              <HudPanel feature tone="volt" title="Kick-off" titleAs="h2">
                <p className="text-sm text-dim">
                  <span className="font-semibold text-fg">{homeSquad?.name ?? "Pick your XI"}</span>
                  <span className="mx-2 hud-label text-faint">vs</span>
                  <span className="font-semibold text-fg">{awayName ?? "Pick an opponent"}</span>
                </p>
                <GameButton size="lg" onClick={kickOff} disabled={!canPlay} className="mt-4 w-full">
                  <PlayIcon aria-hidden />
                  {play.isPending ? "Kicking off…" : "Kick off"}
                </GameButton>
                {playError && (
                  <div className="mt-3">
                    <FormAlert message={playError} />
                  </div>
                )}
              </HudPanel>
              <RecentMatches />
            </motion.div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

function dedupe(squads: Squad[]): Squad[] {
  const seen = new Set<string>();
  return squads.filter((s) => !seen.has(s.id) && seen.add(s.id));
}
