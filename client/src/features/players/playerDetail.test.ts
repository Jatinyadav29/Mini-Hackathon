import { describe, expect, it } from "vitest";
import { statBand, statSummary, topStats } from "./playerDetail";

const outfield = {
  positions: ["ST" as const],
  stats: { pac: 97, sho: 89, pas: 80, dri: 92, def: 36, phy: 78 },
};

describe("statBand", () => {
  it("bands at 50, 70 and 80", () => {
    expect([1, 49, 50, 69, 70, 79, 80, 99].map(statBand)).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
  });
});

describe("statSummary", () => {
  it("lists outfield stats in card order", () => {
    expect(statSummary(outfield)).toBe("PAC 97, SHO 89, PAS 80, DRI 92, DEF 36, PHY 78");
  });

  it("uses keeper labels for goalkeepers", () => {
    expect(statSummary({ ...outfield, positions: ["GK"] })).toMatch(/^DIV 97, HAN 89/);
  });
});

describe("topStats", () => {
  it("returns the highest stats first", () => {
    expect(topStats(outfield).map((s) => s.label)).toEqual(["PAC", "DRI"]);
  });

  it("keeps card order on ties", () => {
    const tied = { ...outfield, stats: { pac: 80, sho: 85, pas: 85, dri: 70, def: 85, phy: 1 } };
    expect(topStats(tied, 3).map((s) => s.label)).toEqual(["SHO", "PAS", "DEF"]);
  });
});
