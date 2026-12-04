import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder the size of a picker candidate (`sm` card + the chemistry line under it). */
export default function CardSkeleton() {
  return (
    <div aria-hidden className="flex w-30 flex-col items-center gap-2">
      <Skeleton className="aspect-5/7 w-full rounded-panel" />
      <Skeleton className="h-3 w-14 rounded-chip" />
    </div>
  );
}
