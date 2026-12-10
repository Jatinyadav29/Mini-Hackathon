import { useState } from "react";
import { Link } from "react-router";
import { motion, type Variants } from "motion/react";
import { PackageOpenIcon, TrophyIcon, UsersIcon } from "lucide-react";
import ApiErrorView from "@/components/feedback/ApiErrorView";
import StatusView from "@/components/feedback/StatusView";
import { Button } from "@/components/ui/button";
import { GameButton } from "@/components/ui/GameButton";
import { Skeleton } from "@/components/ui/skeleton";
import { SortRail } from "@/components/ui/SortRail";
import { useSession } from "@/features/auth/hooks/useSession";
import { duration, ease, stagger } from "@/lib/motion";
import { timeAgo } from "../community";
import LeaderboardRow from "../components/LeaderboardRow";
import PodiumSpot from "../components/PodiumSpot";
import { useLeaderboard } from "../hooks/useLeaderboard";
import {
  emptyBoardText,
  LEADERBOARD_PERIODS,
  LEADERBOARD_SORTS,
  type LeaderboardPeriod,
  type LeaderboardSort,
} from "../leaderboard";

/** Menu boot (DESIGN.md): items rise 18px and fade in, one after another. */
const boot: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: stagger.menu } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: duration.slow, ease: ease.glide } },
};

const PODIUM = "grid grid-cols-1 gap-5 md:grid-cols-3 md:items-start";

/**
 * `/leaderboard`: the top public squads, this week or all time, by likes, OVR or chemistry.
 * The first three stand on a podium, the rest follow as rows. Open signed out, like the feed.
 */
export default function Leaderboard() {
  const { user } = useSession();
  const [period, setPeriod] = useState<LeaderboardPeriod>("week");
  const [sort, setSort] = useState<LeaderboardSort>("likes");
  const board = useLeaderboard(period, sort);
  const entries = board.data?.entries ?? [];
  const podium = entries.slice(0, 3);
  const rest = entries.slice(3);

  return (
    <div className="bg-stage font-ui">
      <div className="mx-auto max-w-page px-(--space-gutter) pt-6 pb-12 sm:pt-8">
        <header className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <p className="hud-label text-brand-bright">Community</p>
            <h1 className="mt-2 display-game text-4xl leading-none text-fg sm:text-5xl">
              Leaderboard
            </h1>
            <p className="mt-3 max-w-prose text-small text-dim">
              The best public XIs. Weekly likes count the likes a squad got in the last 7 days.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="secondary" asChild>
              <Link to="/community">
                <UsersIcon data-icon="inline-start" aria-hidden />
                Squad feed
              </Link>
            </Button>
            <GameButton size="md" asChild>
              <Link to={user ? "/draft/play" : "/register"}>
                <PackageOpenIcon aria-hidden />
                {user ? "New draft" : "Start drafting"}
              </Link>
            </GameButton>
          </div>
        </header>

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <SortRail
            label="Period"
            options={LEADERBOARD_PERIODS}
            value={period}
            onChange={setPeriod}
          />
          <SortRail label="Rank by" options={LEADERBOARD_SORTS} value={sort} onChange={setSort} />
          {board.data && (
            <p className="hud-label text-dim md:ml-auto" aria-live="polite">
              Updated {timeAgo(board.data.generatedAt)}
            </p>
          )}
        </div>

        <div
          className="mt-8 transition-opacity duration-(--dur-fast) aria-busy:opacity-60"
          aria-busy={board.isPlaceholderData || undefined}
        >
          {board.isPending ? (
            <ul role="status" aria-label="Loading leaderboard" className={PODIUM}>
              {Array.from({ length: 3 }, (_, i) => (
                <li key={i}>
                  <Skeleton className="aspect-[4/5] w-full" />
                </li>
              ))}
            </ul>
          ) : board.isError ? (
            <ApiErrorView error={board.error} onRetry={() => void board.refetch()} />
          ) : entries.length > 0 ? (
            <motion.div key={`${period}:${sort}`} variants={boot} initial="hidden" animate="show">
              <motion.ol aria-label="Top three" className={PODIUM} variants={boot}>
                {podium.map((entry, place) => (
                  <PodiumSpot
                    key={entry.squad.id}
                    entry={entry}
                    place={place}
                    sort={sort}
                    period={period}
                    variants={rise}
                  />
                ))}
              </motion.ol>
              {rest.length > 0 && (
                <motion.ol aria-label="The rest" className="mt-8 grid gap-2" variants={boot}>
                  {rest.map((entry) => (
                    <LeaderboardRow
                      key={entry.squad.id}
                      entry={entry}
                      sort={sort}
                      period={period}
                      variants={rise}
                    />
                  ))}
                </motion.ol>
              )}
            </motion.div>
          ) : (
            <StatusView
              tone="empty"
              icon={TrophyIcon}
              title="Nothing ranked yet"
              description={emptyBoardText(sort, period)}
              actions={
                <Button variant="volt" size="lg" asChild>
                  <Link to="/community">Open the squad feed</Link>
                </Button>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
