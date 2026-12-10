import { Link } from "react-router";
import { ChevronRightIcon } from "lucide-react";
import ApiErrorView from "@/components/feedback/ApiErrorView";
import { HudPanel } from "@/components/ui/HudPanel";
import { Skeleton } from "@/components/ui/skeleton";
import { timeAgo } from "@/features/community/community";
import { cn } from "@/lib/utils";
import { finalScore, RESULT_CHIP, RESULT_LABEL, RESULT_WORD, resultFor } from "../match";
import { useMyMatches } from "../hooks/useMyMatches";

/** The caller's latest results, each a link to its report. You always play as home. */
export default function RecentMatches({ className }: { className?: string }) {
  const matches = useMyMatches();

  return (
    <HudPanel title="Recent matches" titleAs="h2" tone="none" className={className}>
      {matches.isPending ? (
        <div role="status" aria-label="Loading matches" className="grid gap-2">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : matches.isError ? (
        <ApiErrorView error={matches.error} onRetry={() => void matches.refetch()} size="inline" />
      ) : matches.data.length === 0 ? (
        <p className="text-small text-dim">No matches yet. Your results land here.</p>
      ) : (
        <ol className="grid gap-1.5">
          {matches.data.map((match) => {
            const score = finalScore(match);
            const result = resultFor(score, "home");
            return (
              <li key={match.id}>
                <Link
                  to={`/match/${match.id}`}
                  className="group flex items-center gap-3 rounded-control px-2 py-2 outline-none hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring/60"
                >
                  <span
                    className={cn(
                      "grid size-7 shrink-0 place-items-center rounded-chip font-display text-sm font-bold",
                      RESULT_CHIP[result],
                    )}
                  >
                    <span aria-hidden>{RESULT_LABEL[result]}</span>
                    <span className="sr-only">{RESULT_WORD[result]}:</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline gap-2 text-sm">
                      <span className="truncate font-semibold text-fg">{match.home.name}</span>
                      <span className="shrink-0 font-display text-base font-bold text-fg nums-tabular">
                        {score.home}–{score.away}
                      </span>
                      <span className="truncate text-dim">{match.away.name}</span>
                    </span>
                    <span className="block text-xs text-faint">{timeAgo(match.createdAt)}</span>
                  </span>
                  <ChevronRightIcon
                    aria-hidden
                    className="size-4 shrink-0 text-faint group-hover:text-fg"
                  />
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </HudPanel>
  );
}
