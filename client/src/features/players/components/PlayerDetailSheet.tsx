import { lazy, Suspense, useRef, useState } from "react";
import { GameButton } from "@/components/ui/GameButton";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import type { Player } from "@/types";

const PlayerDetailBody = lazy(() => import("./PlayerDetailBody"));

export interface PlayerDetailAction {
  label: string;
  onSelect: (player: Player) => void;
}

interface PlayerDetailSheetProps {
  /** The player to show; `null` closes the sheet. */
  player: Player | null;
  onClose: () => void;
  /** Optional main action in the footer (e.g. "Pick for CB" from the picker). */
  action?: PlayerDetailAction;
}

function BodySkeleton() {
  return (
    <div role="status" aria-label="Loading player" className="space-y-6">
      <Skeleton className="mx-auto aspect-5/7 w-75 rounded-panel" />
      <Skeleton className="h-24 w-full rounded-panel" />
      <Skeleton className="mx-auto size-64 rounded-full" />
    </div>
  );
}

/**
 * Side sheet with one player up close: an `lg` card floating over the stat radar
 * (CARD_DESIGNS.md showcase). Can sit on top of the picker sheet.
 */
export default function PlayerDetailSheet({ player, onClose, action }: PlayerDetailSheetProps) {
  // Keep showing the last player while the sheet animates closed.
  const [shown, setShown] = useState(player);
  if (player && player !== shown) setShown(player);
  // Radix returns focus only to a `SheetTrigger`, so remember what opened the sheet ourselves.
  const opener = useRef<HTMLElement | null>(null);
  // After the action the sheet that opened us may be closing too: don't fight it for focus.
  const acted = useRef(false);

  return (
    <Sheet open={player !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md"
        onOpenAutoFocus={() => {
          acted.current = false;
          // Focus hasn't moved into the sheet yet.
          opener.current =
            document.activeElement instanceof HTMLElement ? document.activeElement : null;
        }}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          if (!acted.current && opener.current?.isConnected) opener.current.focus();
        }}
      >
        {shown && (
          <>
            <SheetHeader className="flex-row items-center gap-4 border-b border-line bg-[linear-gradient(180deg,rgb(42_99_246/0.12),transparent_85%)] p-4 pr-14 sm:p-5 sm:pr-14">
              <span className="flex shrink-0 flex-col items-center justify-center bg-sunken px-3 py-2 shadow-[inset_0_0_0_1px_var(--hud-edge)] [--cut:9px] chamfer">
                <span className="font-display text-3xl leading-none font-bold text-rank-gold nums-tabular">
                  {shown.rating}
                </span>
                <span className="mt-1 hud-label text-[0.6875rem] text-dim">OVR</span>
              </span>
              <div className="min-w-0">
                <SheetTitle className="truncate display-game text-3xl leading-[0.95]">
                  {shown.name}
                </SheetTitle>
                <SheetDescription className="mt-1 truncate">
                  <span className="sr-only">{shown.rating} OVR · </span>
                  {shown.positions[0]} · {shown.club}
                </SheetDescription>
              </div>
            </SheetHeader>
            <div className="flex-1 overflow-x-hidden overflow-y-auto overscroll-contain p-4 sm:p-5">
              <Suspense fallback={<BodySkeleton />}>
                <PlayerDetailBody player={shown} />
              </Suspense>
            </div>
            {action && (
              <SheetFooter className="border-t border-line p-4 sm:p-5">
                <GameButton
                  size="md"
                  className="w-full"
                  onClick={() => {
                    acted.current = true;
                    action.onSelect(shown);
                  }}
                >
                  {action.label}
                </GameButton>
              </SheetFooter>
            )}
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
