import { useCallback, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { motion, useReducedMotionConfig, type Variants } from "motion/react";
import {
  ArrowLeftIcon,
  LockIcon,
  PlayIcon,
  RotateCcwIcon,
  SearchX,
  SwordsIcon,
} from "lucide-react";
import ApiErrorView from "@/components/feedback/ApiErrorView";
import FormAlert from "@/components/feedback/FormAlert";
import PageFallback from "@/components/feedback/PageFallback";
import StatusView from "@/components/feedback/StatusView";
import { Button } from "@/components/ui/button";
import { GameButton } from "@/components/ui/GameButton";
import { HudPanel } from "@/components/ui/HudPanel";
import { useSession } from "@/features/auth/hooks/useSession";
import { getApiError } from "@/lib/api";
import { duration, ease, stagger } from "@/lib/motion";
import KeyEvents from "../components/KeyEvents";
import MatchStats from "../components/MatchStats";
import MatchTicker from "../components/MatchTicker";
import PlayerOfMatch from "../components/PlayerOfMatch";
import PlayerRatings from "../components/PlayerRatings";
import Scoreboard from "../components/Scoreboard";
import ShareMatchButton from "../components/ShareMatchButton";
import { useMatch } from "../hooks/useMatch";
import { usePlayMatch } from "../hooks/usePlayMatch";
import { finalScore, RESULT_WORD, resultFor, scorers } from "../match";

const boot: Variants = { hidden: {}, show: { transition: { staggerChildren: stagger.menu } } };
const rise: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: duration.slow, ease: ease.glide } },
};

/**
 * `/match/:matchId`: right after kick-off (`state.live`) the match plays out as a ticker, then
 * the report: final score and scorers, key moments, stats, ratings, player of the match. Open
 * to anyone for public matches (share links); a private one only for whoever played it.
 */
export default function MatchReport() {
  const { matchId = "" } = useParams<{ matchId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useSession();
  const reducedMotion = useReducedMotionConfig();
  const { data: match, isPending, error, refetch } = useMatch(matchId);
  const rematch = usePlayMatch();
  const live = (location.state as { live?: boolean } | null)?.live === true;
  const [replaying, setReplaying] = useState(false);
  const watching = (live || replaying) && !reducedMotion;

  // Done watching: drop `live` from history so a reload or Back opens the report, not the ticker.
  const finish = useCallback(() => {
    setReplaying(false);
    if (live) void navigate(location.pathname, { replace: true, state: null });
  }, [live, navigate, location.pathname]);

  const sides = useMemo(
    () => (match ? { home: scorers(match, "home"), away: scorers(match, "away") } : undefined),
    [match],
  );

  if (isPending) return <PageFallback />;

  const apiError = error ? getApiError(error) : null;
  const notFound = apiError?.status === 404 || apiError?.code === "INVALID_ID";
  if (apiError && !notFound) return <ApiErrorView error={error} onRetry={() => void refetch()} />;
  if (!match) {
    return (
      <StatusView
        tone="empty"
        icon={SearchX}
        title="Match not found"
        description="The link is wrong, or the match is private."
        actions={
          <Button variant="volt" size="lg" asChild>
            <Link to={user ? "/match" : "/"}>{user ? "Play a match" : "Go home"}</Link>
          </Button>
        }
      />
    );
  }

  const isOwner = user?.id === match.owner;
  const score = finalScore(match);
  const result = resultFor(score, "home");
  const rematchError = rematch.error ? getApiError(rematch.error).message : null;

  const playAgain = () =>
    rematch.mutate(
      { home: match.home.squad, away: match.away.squad },
      { onSuccess: (next) => navigate(`/match/${next.id}`, { state: { live: true } }) },
    );

  return (
    <div className="bg-stage font-ui">
      <div className="mx-auto max-w-page px-(--space-gutter) pt-6 pb-12 sm:pt-8">
        <header className="flex flex-wrap items-start gap-4">
          <Button
            variant="outline"
            size="icon"
            asChild
            className="mt-0.5 shrink-0"
            aria-label={user ? "Back to matches" : "Go home"}
          >
            <Link to={user ? "/match" : "/"}>
              <ArrowLeftIcon aria-hidden />
            </Link>
          </Button>
          <div className="min-w-0 flex-1">
            <p className="hud-label text-brand-bright">{watching ? "Live" : "Match report"}</p>
            <h1 className="mt-2 display-game text-4xl leading-none text-fg sm:text-5xl">
              {watching ? "Kick-off" : isOwner ? RESULT_WORD[result] : "Full time"}
            </h1>
            <p className="mt-2 hud-label text-dim">
              {new Date(match.createdAt).toLocaleDateString()}
              {match.visibility === "private" && (
                <>
                  {" "}
                  · <LockIcon aria-hidden className="inline size-3 align-[-1px]" /> Private
                </>
              )}
            </p>
          </div>
          {!watching && (
            <div className="flex w-full shrink-0 flex-wrap gap-2 pl-14 sm:mt-1 sm:w-auto sm:pl-0">
              {!reducedMotion && (
                <Button variant="outline" onClick={() => setReplaying(true)}>
                  <PlayIcon data-icon="inline-start" aria-hidden />
                  Replay
                </Button>
              )}
              {match.visibility === "public" && <ShareMatchButton matchId={match.id} />}
              {isOwner && (
                <GameButton size="md" onClick={playAgain} disabled={rematch.isPending}>
                  <RotateCcwIcon aria-hidden />
                  {rematch.isPending ? "Kicking off…" : "Rematch"}
                </GameButton>
              )}
            </div>
          )}
        </header>
        {rematchError && (
          <div className="mt-4 max-w-md sm:ml-auto">
            <FormAlert message={rematchError} />
          </div>
        )}

        <div className="mt-6">
          {watching ? (
            <MatchTicker key={replaying ? "replay" : "live"} match={match} onDone={finish} />
          ) : (
            <motion.div variants={boot} initial="hidden" animate="show" className="grid gap-5">
              <motion.div variants={rise}>
                <HudPanel feature tone="volt" pad="lg">
                  <Scoreboard
                    match={match}
                    score={score}
                    status="Full time"
                    scorers={sides}
                    linkTeams
                  />
                </HudPanel>
              </motion.div>
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
                <div className="grid min-w-0 content-start gap-5">
                  <motion.div variants={rise}>
                    <PlayerRatings match={match} />
                  </motion.div>
                  <motion.div variants={rise}>
                    <KeyEvents match={match} />
                  </motion.div>
                </div>
                <div className="grid content-start gap-5">
                  <motion.div variants={rise}>
                    <PlayerOfMatch match={match} />
                  </motion.div>
                  <motion.div variants={rise}>
                    <MatchStats match={match} />
                  </motion.div>
                  {!isOwner && (
                    <motion.div variants={rise}>
                      <HudPanel title="Your turn" titleAs="h2" tone="volt">
                        <p className="text-small text-dim">
                          Think your XI would do better? Take on either squad.
                        </p>
                        <GameButton size="md" asChild className="mt-4 w-full">
                          <Link to={`/match?away=${match.away.squad}`}>
                            <SwordsIcon aria-hidden />
                            Play a match
                          </Link>
                        </GameButton>
                      </HudPanel>
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
