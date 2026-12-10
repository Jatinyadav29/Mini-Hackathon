import { useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig } from "motion/react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { spring } from "@/lib/motion";
import type { PitchSlot, Player, SquadPlayers } from "@/types";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { usePlayers } from "../hooks/usePlayers";
import { activeFilterCount, DEFAULT_FILTERS, toPlayerQuery } from "../pickerFilters";
import PickerFilterBar from "./PickerFilterBar";
import PickerResults from "./PickerResults";
import PlayerDetailSheet from "./PlayerDetailSheet";

interface PlayerPickerProps {
  /** The slot being filled; `null` closes the picker. */
  slot: PitchSlot | null;
  formation: string;
  /** Current picks, for each candidate's chemistry gain. */
  picks: SquadPlayers;
  onSelect: (player: Player) => void;
  onClose: () => void;
  /**
   * Where focus goes once the sheet has closed (the slot it was opened from). Radix only
   * restores focus to a `SheetTrigger`, and the slot's element may have been replaced by then.
   */
  returnFocus?: (slotId: string) => void;
  /**
   * Budget build: the most the slot's player may cost (what's left, plus a refund for whoever is
   * in it). Only players within it are listed, and every card shows its price.
   */
  maxPrice?: number;
}

const SEARCH_DEBOUNCE_MS = 250;

/**
 * Side sheet for picking a player into a slot: search, filters, an infinite grid of `sm` cards
 * with the chemistry each would add. Nation and league filters carry over between slots.
 */
export default function PlayerPicker({
  slot,
  formation,
  picks,
  onSelect,
  onClose,
  returnFocus,
  maxPrice,
}: PlayerPickerProps) {
  // Keep showing the last slot while the sheet animates closed.
  const [shownSlot, setShownSlot] = useState(slot);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  if (slot && slot.id !== shownSlot?.id) {
    setShownSlot(slot);
    setFilters((f) => ({ ...DEFAULT_FILTERS, nation: f.nation, league: f.league }));
  }

  const search = useDebouncedValue(filters.search, SEARCH_DEBOUNCE_MS);
  const query = useMemo(
    () =>
      shownSlot
        ? {
            ...toPlayerQuery({ ...filters, search }, shownSlot),
            ...(maxPrice !== undefined && { maxPrice }),
          }
        : {},
    [filters, search, shownSlot, maxPrice],
  );
  const players = usePlayers(query, { enabled: shownSlot !== null });

  const excludeIds = useMemo(
    () => new Set(Object.values(picks).map((player) => player.id)),
    [picks],
  );

  const scrollRef = useRef<HTMLDivElement>(null);
  const queryKey = JSON.stringify(query);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [queryKey]);

  const current = shownSlot ? picks[shownSlot.id] : undefined;
  // A candidate opened in the detail sheet, which stacks on top of this one.
  const [inspected, setInspected] = useState<Player | null>(null);
  if (inspected && !slot) setInspected(null);

  return (
    <Sheet open={slot !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl"
        // On touch, focusing the search box would throw the keyboard over the results.
        onOpenAutoFocus={(e) => {
          if (window.matchMedia("(pointer: coarse)").matches) e.preventDefault();
        }}
        onCloseAutoFocus={(e) => {
          if (!returnFocus || !shownSlot) return;
          e.preventDefault();
          returnFocus(shownSlot.id);
        }}
      >
        {shownSlot && (
          <>
            <SheetHeader className="gap-4 border-b border-line bg-[linear-gradient(180deg,rgb(42_99_246/0.12),transparent_85%)] p-4 pr-14 sm:p-5 sm:pr-14">
              <div className="flex items-start gap-3.5">
                <span
                  aria-hidden
                  className="grid size-13 shrink-0 place-items-center bg-sunken font-display text-xl font-bold text-brand-bright shadow-[inset_0_0_0_1px_var(--hud-edge)] [--cut:9px] chamfer"
                >
                  {shownSlot.posCode}
                </span>
                <div className="min-w-0">
                  {/* One title, read as "Pick Striker". */}
                  <SheetTitle className="flex flex-col gap-1.5">
                    <span className="hud-label text-volt">{current ? "Replace" : "Pick"}</span>{" "}
                    <span className="display-game text-3xl leading-[0.9]">{shownSlot.label}</span>
                  </SheetTitle>
                  <SheetDescription className="mt-1.5">
                    {current
                      ? `${current.name} is in this slot now. Chemistry shows the change if you swap.`
                      : "Chemistry under each card is what they would add to your squad."}
                    {maxPrice !== undefined && (
                      <>
                        {" "}
                        Showing players up to{" "}
                        <span className="font-semibold text-rank-gold nums-tabular">
                          {maxPrice.toLocaleString()} coins
                        </span>
                        {current ? `, counting ${current.name}'s refund.` : "."}
                      </>
                    )}
                  </SheetDescription>
                </div>
              </div>
              <PickerFilterBar slot={shownSlot} filters={filters} onChange={setFilters} />
            </SheetHeader>
            <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5">
              <MotionConfig transition={{ type: "spring", ...spring.flight }}>
                <PickerResults
                  players={players}
                  slot={shownSlot}
                  formation={formation}
                  picks={picks}
                  excludeIds={excludeIds}
                  scrollRef={scrollRef}
                  hasFilters={activeFilterCount(filters) > 0}
                  showPrice={maxPrice !== undefined}
                  onClearFilters={() => setFilters(DEFAULT_FILTERS)}
                  onSelect={onSelect}
                  onInspect={setInspected}
                />
              </MotionConfig>
            </div>
            <PlayerDetailSheet
              player={inspected}
              onClose={() => setInspected(null)}
              action={{
                label: `${current ? "Swap in" : "Pick"} for ${shownSlot.label}`,
                onSelect: (player) => {
                  setInspected(null);
                  onSelect(player);
                },
              }}
            />
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
