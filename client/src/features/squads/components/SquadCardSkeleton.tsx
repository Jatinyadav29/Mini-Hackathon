import { HudPanel } from "@/components/ui/HudPanel";
import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder the shape of a collection tile: art window, kicker, name, readouts, footer. */
export default function SquadCardSkeleton() {
  return (
    <li aria-hidden className="flex min-w-0">
      <HudPanel tone="none" pad="none" className="w-full">
        <Skeleton className="m-2 mb-0 aspect-[16/10] rounded-none [--cut:12px] chamfer" />
        <div className="p-5 pt-4">
          <Skeleton className="h-3.5 w-1/2" />
          <Skeleton className="mt-2.5 h-7 w-3/4" />
          <div className="mt-4 grid grid-cols-3 gap-3">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
          <div className="mt-4 flex justify-between border-t border-line pt-4">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-20" />
          </div>
        </div>
      </HudPanel>
    </li>
  );
}
