import { describe, expect, it } from "vitest";
import {
  activeFilterCount,
  DEFAULT_FILTERS,
  scopeLabel,
  scopesFor,
  toPlayerQuery,
} from "./pickerFilters";

const cb = { posCode: "CB", category: "DEF" } as const;
const gk = { posCode: "GK", category: "GK" } as const;

describe("pickerFilters", () => {
  it("defaults to the slot's exact position and nothing else", () => {
    expect(toPlayerQuery(DEFAULT_FILTERS, cb)).toEqual({ position: "CB" });
    expect(activeFilterCount(DEFAULT_FILTERS)).toBe(0);
  });

  it("widens to the line or drops the position", () => {
    expect(toPlayerQuery({ ...DEFAULT_FILTERS, scope: "line" }, cb)).toEqual({ position: "DEF" });
    expect(toPlayerQuery({ ...DEFAULT_FILTERS, scope: "any" }, cb)).toEqual({});
  });

  it("offers no line scope for keepers", () => {
    expect(scopesFor(gk)).toEqual(["exact", "any"]);
    expect(scopesFor(cb).map((s) => scopeLabel(s, cb))).toEqual(["CB", "All DEF", "All"]);
  });

  it("sends every set filter", () => {
    const filters = {
      scope: "any",
      search: "  van dijk ",
      nation: "Netherlands",
      league: "Premier League",
      minRating: 85,
    } as const;
    expect(toPlayerQuery(filters, cb)).toEqual({
      q: "van dijk",
      nation: "Netherlands",
      league: "Premier League",
      minRating: 85,
    });
    expect(activeFilterCount(filters)).toBe(5);
  });

  it("skips search text the server would reject, keeps letters it folds", () => {
    expect(toPlayerQuery({ ...DEFAULT_FILTERS, search: " -- " }, cb)).toEqual({ position: "CB" });
    expect(toPlayerQuery({ ...DEFAULT_FILTERS, search: "日本" }, cb)).toEqual({ position: "CB" });
    expect(toPlayerQuery({ ...DEFAULT_FILTERS, search: "Ø" }, cb).q).toBe("Ø");
    expect(toPlayerQuery({ ...DEFAULT_FILTERS, search: "É" }, cb).q).toBe("É");
    expect(toPlayerQuery({ ...DEFAULT_FILTERS, search: "x".repeat(80) }, cb).q).toHaveLength(50);
  });
});
