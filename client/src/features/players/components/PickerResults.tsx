import { useMemo, type RefObject } from "react";
import { RotateCcw, SearchX, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getApiError } from "@/lib/api";
import { chemistryGain } from "@/lib/squad";
import type { PitchSlot, Player, SquadPlayers } from "@/types";
import type { usePlayers } from "../hooks/usePlayers";
import { useLoadMoreOnView } from "../hooks/useLoadMoreOnView";
import CardSkeleton from "./CardSkeleton";
import PickerCandidate from "./PickerCandidate";

interface PickerResultsProps {
  players: ReturnType<typeof usePlayers>;
  slot: PitchSlot;
  formation: string;
  picks: SquadPlayers;
  /** Players already on the pitch: never offered. */
  excludeIds: ReadonlySet<string>;
  /** The scroll box the grid lives in, for infinite scroll. */
  scrollRef: RefObject<HTMLElement | null>;
  hasFilters: boolean;
  onClearFilters: () => void;
  onSelect: (player: Player) => void;
  onInspect: (player: Player) => void;
}

const GRID =
  "grid grid-cols-[repeat(auto-fill,minmax(7.75rem,1fr))] justify-items-center gap-x-2 gap-y-4";

const skeletons = (count: number) =>
  Array.from({ length: count }, (_, i) => <CardSkeleton key={`skeleton-${i}`} />);

/** The picker's grid: skeletons, error, empty, results, and the next page loading on scroll. */
export default function PickerResults({
  players,
  slot,
  formation,
  picks,
  excludeIds,
  scrollRef,
  hasFilters,
  onClearFilters,
  onSelect,
  onInspect,
}: PickerResultsProps) {
  const candidates = useMemo(
    () =>
      (players.data?.pages ?? [])
        .flatMap((page) => page.players)
        .filter((player) => !excludeIds.has(player.id)),
    [players.data, excludeIds],
  );

  const canLoadMore =
    players.hasNextPage &&
    !players.isFetchingNextPage &&
    !players.isFetchNextPageError &&
    !players.isPlaceholderData;
  const sentinelRef = useLoadMoreOnView<HTMLDivElement>(() => void players.fetchNextPage(), {
    enabled: canLoadMore,
    root: scrollRef,
  });

  if (players.isPending) {
    return (
      <div className={GRID} role="status" aria-label="Loading players">
        {skeletons(12)}
      </div>
    );
  }

  if (players.isError && !players.isFetchNextPageError) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-3 py-16 text-center text-small text-dim"
      >
        <ShieldAlert aria-hidden className="size-10 text-danger" />
        <p>{getApiError(players.error).message}</p>
        <Button variant="outline" size="sm" onClick={() => void players.refetch()}>
          <RotateCcw aria-hidden /> Try again
        </Button>
      </div>
    );
  }

  if (candidates.length === 0 && !players.hasNextPage) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <SearchX aria-hidden className="size-10 text-faint" />
        <p className="text-title text-fg">No players found</p>
        <p className="max-w-64 text-small text-dim">
          {hasFilters
            ? "Nobody matches these filters. Try widening the position or clearing a filter."
            : "Every player for this position is already on your pitch."}
        </p>
        {hasFilters && (
          <Button variant="secondary" size="sm" onClick={onClearFilters}>
            Clear filters
          </Button>
        )}
      </div>
    );
  }

  return (
    <div
      aria-busy={players.isPlaceholderData || players.isFetchingNextPage}
      className="space-y-4 transition-opacity duration-(--dur-fast) aria-busy:data-placeholder:opacity-50"
      data-placeholder={players.isPlaceholderData || undefined}
    >
      <p className="sr-only" role="status">
        {candidates.length} players shown{players.hasNextPage ? ", more load as you scroll" : ""}.
      </p>
      <div className={GRID}>
        {candidates.map((player) => (
          <PickerCandidate
            key={player.id}
            player={player}
            gain={chemistryGain(formation, picks, slot.id, player)}
            slotLabel={slot.label}
            onSelect={onSelect}
            onInspect={onInspect}
          />
        ))}
        {players.isFetchingNextPage && skeletons(4)}
      </div>

      {players.isFetchNextPageError ? (
        <div role="alert" className="flex items-center justify-center gap-3 text-small text-dim">
          Couldn't load more players.
          <Button variant="outline" size="sm" onClick={() => void players.fetchNextPage()}>
            Retry
          </Button>
        </div>
      ) : (
        players.hasNextPage && (
          // Scrolling near it loads the next page; the button is the fallback (and for keyboards).
          <div ref={sentinelRef} className="flex justify-center">
            <Button
              variant="ghost"
              size="sm"
              disabled={!canLoadMore}
              onClick={() => void players.fetchNextPage()}
            >
              {players.isFetchingNextPage ? "Loading…" : "Load more"}
            </Button>
          </div>
        )
      )}
    </div>
  );
}
