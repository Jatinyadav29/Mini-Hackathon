import type { PitchSlot, Position, PositionGroup } from "@/types";

/** How wide the position filter reaches from the slot: its exact position, its line, or anyone. */
export type PositionScope = "exact" | "line" | "any";

export interface PickerFilters {
  scope: PositionScope;
  /** Raw search text as typed; `toPlayerQuery` decides whether it is sendable. */
  search: string;
  /** Nation name, `""` for any. */
  nation: string;
  /** League name, `""` for any. */
  league: string;
  /** Minimum rating, `0` for any. */
  minRating: number;
}

/** Players query the picker sends (`GET /players`). */
export interface PlayerQuery {
  position?: Position | PositionGroup;
  q?: string;
  nation?: string;
  league?: string;
  minRating?: number;
  /** Budget build: the most a candidate may cost. Not a picker filter; the builder sets it. */
  maxPrice?: number;
}

export const RATING_FLOORS = [0, 80, 85, 90] as const;

export const DEFAULT_FILTERS: PickerFilters = {
  scope: "exact",
  search: "",
  nation: "",
  league: "",
  minRating: 0,
};

/** Scopes worth offering for a slot. A keeper slot's position and line are the same thing. */
export const scopesFor = (slot: Pick<PitchSlot, "posCode" | "category">): PositionScope[] =>
  slot.posCode === slot.category ? ["exact", "any"] : ["exact", "line", "any"];

export const scopeLabel = (
  scope: PositionScope,
  slot: Pick<PitchSlot, "posCode" | "category">,
): string => (scope === "exact" ? slot.posCode : scope === "line" ? `All ${slot.category}` : "All");

/**
 * The server folds `q` to `[a-z0-9 ]` (`toSearchName`) and rejects it when nothing is left, so
 * only send text that keeps a character after the same fold ("Ø" → "o"; "--" or "日本" would 400).
 */
const searchable = (text: string) =>
  /[a-z0-9øæœßłđðþı]/.test(text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase());

export function toPlayerQuery(
  filters: PickerFilters,
  slot: Pick<PitchSlot, "posCode" | "category">,
): PlayerQuery {
  const search = filters.search.trim().slice(0, 50);
  return {
    ...(filters.scope === "exact" && { position: slot.posCode }),
    ...(filters.scope === "line" && { position: slot.category }),
    ...(searchable(search) && { q: search }),
    ...(filters.nation && { nation: filters.nation }),
    ...(filters.league && { league: filters.league }),
    ...(filters.minRating > 0 && { minRating: filters.minRating }),
  };
}

/** Filters changed from the defaults, for the "Clear (n)" button. Scope counts only when not exact. */
export const activeFilterCount = (filters: PickerFilters): number =>
  [
    filters.scope !== "exact",
    filters.search.trim() !== "",
    filters.nation !== "",
    filters.league !== "",
    filters.minRating > 0,
  ].filter(Boolean).length;
