import { describe, expect, it } from "vitest";
import { CAPTAIN_TIERS, SLOT_TIERS } from "../src/modules/drafts/draft.constants.js";
import {
  drawPack,
  hashSeed,
  mulberry32,
  packRng,
  type PoolPlayer,
} from "../src/modules/drafts/draftRandom.js";

const pool: PoolPlayer[] = Array.from({ length: 200 }, (_, i) => ({
  id: `p${i}`,
  rating: 60 + (i % 35), // 60–94
  primary: ["ST", "CM", "CB", "GK", "LW"][i % 5],
}));

describe("mulberry32 / packRng", () => {
  it("is deterministic per seed and key", () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    expect(packRng(7, "st")()).toBe(packRng(7, "st")());
    expect(packRng(7, "st")()).not.toBe(packRng(7, "gk")());
    expect(hashSeed(1, "x")).not.toBe(hashSeed(2, "x"));
  });

  it("stays in [0, 1)", () => {
    const rng = mulberry32(1);
    for (let i = 0; i < 10_000; i++) {
      const x = rng();
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });
});

describe("drawPack", () => {
  it("draws distinct players, the same pack for the same seed", () => {
    const first = drawPack(pool, 5, SLOT_TIERS, packRng(99, "st"));
    const again = drawPack(pool, 5, SLOT_TIERS, packRng(99, "st"));
    expect(first).toHaveLength(5);
    expect(new Set(first.map((p) => p.id)).size).toBe(5);
    expect(again).toEqual(first);
  });

  it("returns what there is when the pool is small", () => {
    expect(drawPack(pool.slice(0, 3), 5, SLOT_TIERS, mulberry32(1))).toHaveLength(3);
    expect(drawPack([], 5, SLOT_TIERS, mulberry32(1))).toEqual([]);
  });

  it("falls back to another band when the rolled one is empty", () => {
    const onlyLow = pool.filter((p) => p.rating < 80);
    const onlyHigh = pool.filter((p) => p.rating >= 90);
    for (let seed = 0; seed < 50; seed++) {
      expect(drawPack(onlyLow, 5, SLOT_TIERS, mulberry32(seed))).toHaveLength(5);
      expect(drawPack(onlyHigh, 5, SLOT_TIERS, mulberry32(seed))).toHaveLength(5);
    }
  });

  it("follows the band weights over many packs", () => {
    const counts = [0, 0, 0, 0];
    const runs = 4000;
    for (let seed = 0; seed < runs; seed++) {
      const [card] = drawPack(pool, 1, SLOT_TIERS, mulberry32(seed));
      counts[SLOT_TIERS.findIndex((t) => card!.rating >= t.min)]! += 1;
    }
    const total = SLOT_TIERS.reduce((s, t) => s + t.weight, 0);
    SLOT_TIERS.forEach((tier, i) => {
      expect(counts[i]! / runs).toBeCloseTo(tier.weight / total, 1);
    });
  });

  it("keeps primaries distinct when asked and possible", () => {
    const high = pool.filter((p) => p.rating >= 84);
    for (let seed = 0; seed < 50; seed++) {
      const pack = drawPack(high, 5, CAPTAIN_TIERS, mulberry32(seed), { distinctPrimary: true });
      expect(new Set(pack.map((p) => p.primary)).size).toBe(5);
    }
    const oneRole = high.map((p) => ({ ...p, primary: "ST" }));
    expect(
      drawPack(oneRole, 5, CAPTAIN_TIERS, mulberry32(3), { distinctPrimary: true }),
    ).toHaveLength(5);
  });
});
