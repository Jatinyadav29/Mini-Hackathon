import { useState } from "react";
import { Link } from "react-router";
import { motion, type Variants } from "motion/react";
import { LayersIcon, PackageOpenIcon, TrophyIcon, UsersIcon } from "lucide-react";
import ApiErrorView from "@/components/feedback/ApiErrorView";
import StatusView from "@/components/feedback/StatusView";
import { Button } from "@/components/ui/button";
import { GameButton } from "@/components/ui/GameButton";
import { SortRail } from "@/components/ui/SortRail";
import { useSession } from "@/features/auth/hooks/useSession";
import { useLoadMoreOnView } from "@/features/players/hooks/useLoadMoreOnView";
import SquadCardSkeleton from "@/features/squads/components/SquadCardSkeleton";
import SquadTile from "@/features/squads/components/SquadTile";
import { duration, ease, stagger } from "@/lib/motion";
import { FEED_SORTS, type FeedSort } from "../community";
import { usePublicSquads } from "../hooks/usePublicSquads";

/** Menu boot (DESIGN.md): tiles rise 18px and fade in, one after another. */
const boot: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: stagger.menu } },
};
const tile: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: duration.slow, ease: ease.glide } },
};

const GRID = "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3";

/**
 * `/community`: everyone's public squads as collectible tiles, newest or most liked first,
 * loading more as the end of the grid scrolls near. Open signed out too.
 */
export default function Community() {
  const { user } = useSession();
  const [sort, setSort] = useState<FeedSort>("new");
  const feed = usePublicSquads(sort);
  const squads = feed.data?.pages.flatMap((page) => page.items) ?? [];
  const canLoadMore = feed.hasNextPage && !feed.isFetchingNextPage;
  const sentinel = useLoadMoreOnView<HTMLDivElement>(() => void feed.fetchNextPage(), {
    enabled: canLoadMore,
  });

  return (
    <div className="bg-stage font-ui">
      <div className="mx-auto max-w-page px-(--space-gutter) pt-6 pb-12 sm:pt-8">
        <header className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <p className="hud-label text-brand-bright">Community</p>
            <h1 className="mt-2 display-game text-4xl leading-none text-fg sm:text-5xl">
              Squad feed
            </h1>
            <p className="mt-3 max-w-prose text-small text-dim">
              Public XIs from every player. Like the ones you rate and say why.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="secondary" asChild>
              <Link to="/leaderboard">
                <TrophyIcon data-icon="inline-start" aria-hidden />
                Leaderboard
              </Link>
            </Button>
            {user && (
              <Button variant="secondary" asChild>
                <Link to="/collection">
                  <LayersIcon data-icon="inline-start" aria-hidden />
                  My squads
                </Link>
              </Button>
            )}
            <GameButton size="md" asChild>
              <Link to={user ? "/draft/play" : "/register"}>
                <PackageOpenIcon aria-hidden />
                {user ? "New draft" : "Start drafting"}
              </Link>
            </GameButton>
          </div>
        </header>

        <SortRail options={FEED_SORTS} value={sort} onChange={setSort} className="mt-6" />

        <div className="mt-6">
          {feed.isPending ? (
            <ul role="status" aria-label="Loading squads" className={GRID}>
              {Array.from({ length: 3 }, (_, i) => (
                <SquadCardSkeleton key={i} />
              ))}
            </ul>
          ) : feed.isError ? (
            <ApiErrorView error={feed.error} onRetry={() => void feed.refetch()} />
          ) : squads.length > 0 ? (
            <>
              <motion.ul
                key={sort}
                aria-label="Public squads"
                className={GRID}
                variants={boot}
                initial="hidden"
                animate="show"
              >
                {squads.map((squad) => (
                  <SquadTile key={squad.id} squad={squad} variants={tile} />
                ))}
              </motion.ul>
              <div ref={sentinel} aria-hidden />
              {feed.hasNextPage && (
                <div className="mt-8 flex justify-center">
                  <Button
                    variant="secondary"
                    disabled={feed.isFetchingNextPage}
                    onClick={() => void feed.fetchNextPage()}
                  >
                    {feed.isFetchingNextPage ? "Loading…" : "Load more"}
                  </Button>
                </div>
              )}
            </>
          ) : (
            <StatusView
              tone="empty"
              icon={UsersIcon}
              title="No public squads yet"
              description="Make one of your squads public from its page and it shows up here."
              actions={
                <Button variant="volt" size="lg" asChild>
                  <Link to={user ? "/collection" : "/register"}>
                    {user ? "Go to my squads" : "Create an account"}
                  </Link>
                </Button>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
