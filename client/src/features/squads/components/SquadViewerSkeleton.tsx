import { HudPanel } from "@/components/ui/HudPanel";
import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder for the squad viewer while it loads: header, then the pitch beside the HUD. */
export default function SquadViewerSkeleton() {
  return (
    <div role="status" aria-label="Loading squad" className="bg-stage font-ui">
      <div aria-hidden className="mx-auto max-w-page px-(--space-gutter) pt-6 pb-12 sm:pt-8">
        <div className="flex items-start gap-4">
          <Skeleton className="size-10 shrink-0" />
          <div className="w-full space-y-2.5">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-10 w-64 max-w-full sm:h-12 sm:w-80" />
            <Skeleton className="h-3.5 w-40" />
          </div>
        </div>
        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr] xl:gap-x-6">
          <HudPanel tone="none" className="lg:col-start-2 lg:row-start-1">
            <div className="grid grid-cols-3 gap-3 lg:grid-cols-2">
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
            </div>
            <div className="mt-5 space-y-4 border-t border-line pt-5">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="h-7" />
              ))}
            </div>
          </HudPanel>
          <Skeleton className="h-150 rounded-none bg-pitch/60 [--cut:28px] chamfer sm:h-190 md:h-210 lg:col-start-1 lg:row-span-2 lg:row-start-1" />
          <HudPanel tone="none" className="lg:col-start-2 lg:row-start-2 lg:self-start">
            <Skeleton className="h-10" />
            <Skeleton className="mt-3 h-4 w-3/4" />
          </HudPanel>
        </div>
      </div>
    </div>
  );
}
