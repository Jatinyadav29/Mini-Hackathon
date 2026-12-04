import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder for the squad viewer while the squad loads: header bar, then the pitch. */
export default function SquadViewerSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading squad"
      className="min-h-screen bg-bg px-3 pt-4 pb-24 sm:px-6 sm:pt-6 md:px-8"
    >
      <div aria-hidden className="mx-auto max-w-7xl space-y-6 md:space-y-8">
        <div className="flex flex-col gap-4 rounded-3xl border border-line bg-surface/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-center gap-3 sm:gap-4">
            <Skeleton className="size-10 rounded-2xl sm:size-11" />
            <div className="space-y-2">
              <Skeleton className="h-7 w-48 sm:h-8 sm:w-64" />
              <Skeleton className="h-4 w-40" />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Skeleton className="h-14 w-24 rounded-2xl" />
            <Skeleton className="h-14 w-24 rounded-2xl" />
          </div>
        </div>
        <Skeleton className="h-150 rounded-sheet bg-pitch/60 sm:h-190 md:h-210" />
      </div>
    </div>
  );
}
