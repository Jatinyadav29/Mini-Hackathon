import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder the shape of a Collection squad card: title, meta, player grid, actions. */
export default function SquadCardSkeleton() {
  return (
    <div
      aria-hidden
      className="space-y-5 rounded-3xl border border-line bg-surface/60 p-5 sm:space-y-6 sm:p-6 md:p-8"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="w-2/3 space-y-2">
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-4 w-1/2" />
        </div>
        <Skeleton className="h-7 w-16" />
      </div>
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-sunken p-3 sm:grid-cols-3 sm:p-4">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-8" />
        ))}
      </div>
      <div className="flex gap-3 border-t border-line pt-4 sm:pt-6">
        <Skeleton className="h-10 flex-1 rounded-full" />
        <Skeleton className="h-10 w-24 rounded-full" />
      </div>
    </div>
  );
}
