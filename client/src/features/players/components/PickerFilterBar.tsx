import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { flagEmoji } from "@/lib/player";
import type { PitchSlot } from "@/types";
import { useFilterOptions } from "../hooks/useFilterOptions";
import {
  activeFilterCount,
  DEFAULT_FILTERS,
  RATING_FLOORS,
  scopeLabel,
  scopesFor,
  type PickerFilters,
} from "../pickerFilters";
import FilterSelect from "./FilterSelect";
import ToggleGroup from "./ToggleGroup";

interface PickerFilterBarProps {
  slot: PitchSlot;
  filters: PickerFilters;
  onChange: (filters: PickerFilters) => void;
}

const ratingOptions = RATING_FLOORS.map((floor) => ({
  value: floor,
  label: floor === 0 ? "Any OVR" : `${floor}+`,
}));

/** Search, position scope, rating floor, nation and league for the picker. */
export default function PickerFilterBar({ slot, filters, onChange }: PickerFilterBarProps) {
  const { nations, leagues } = useFilterOptions();
  const set = <K extends keyof PickerFilters>(key: K, value: PickerFilters[K]) =>
    onChange({ ...filters, [key]: value });
  const active = activeFilterCount(filters);

  return (
    <div className="space-y-2.5">
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-dim"
        />
        <Input
          type="search"
          value={filters.search}
          onChange={(e) => set("search", e.target.value)}
          placeholder="Search players"
          aria-label="Search players by name"
          maxLength={50}
          autoComplete="off"
          enterKeyHint="search"
          className="pl-8.5"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <ToggleGroup
          label="Position"
          value={filters.scope}
          options={scopesFor(slot).map((scope) => ({
            value: scope,
            label: scopeLabel(scope, slot),
          }))}
          onChange={(scope) => set("scope", scope)}
        />
        <ToggleGroup
          label="Minimum rating"
          value={filters.minRating}
          options={ratingOptions}
          onChange={(minRating) => set("minRating", minRating)}
        />
      </div>

      <div className="flex gap-2">
        <FilterSelect
          label="Nation"
          anyLabel="All nations"
          value={filters.nation}
          options={nations.map((n) => ({
            value: n.name,
            label: `${flagEmoji({ nationCode: n.code })} ${n.name} (${n.count})`,
          }))}
          onChange={(nation) => set("nation", nation)}
        />
        <FilterSelect
          label="League"
          anyLabel="All leagues"
          value={filters.league}
          options={leagues.map((l) => ({ value: l.name, label: `${l.name} (${l.count})` }))}
          onChange={(league) => set("league", league)}
        />
        {active > 0 && (
          <button
            type="button"
            onClick={() => onChange(DEFAULT_FILTERS)}
            className="flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-control px-2 text-caption font-semibold text-brand-bright outline-none hover:text-fg focus-visible:ring-3 focus-visible:ring-ring/60"
          >
            <X aria-hidden className="size-3.5" />
            Clear ({active})
          </button>
        )}
      </div>
    </div>
  );
}
