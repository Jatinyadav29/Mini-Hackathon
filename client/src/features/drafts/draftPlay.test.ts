import { describe, expect, it } from "vitest";
import { FORMATIONS } from "@/lib/formation";
import { chemistryGain } from "@/lib/squad";
import type { Draft, Player, Position } from "@/types";
import {
  bestSlotFor,
  draftPicks,
  draftStep,
  openPick,
  packProgress,
  revealKind,
  revealOrder,
} from "./draftPlay";

const player = (id: string, positions: Position[], extra: Partial<Player> = {}) =>
  ({
    id,
    name: id,
    rating: 80,
    positions,
    nation: "France",
    league: "Ligue 1",
    club: "PSG",
    ...extra,
  }) as Player;

describe("bestSlotFor", () => {
  it("takes the slot drawn as the primary position", () => {
    expect(bestSlotFor(player("a", ["ST"]), "4-3-3").id).toBe("st");
    expect(bestSlotFor(player("a", ["ST"]), "4-4-2").id).toBe("lst");
    expect(bestSlotFor(player("a", ["GK"]), "3-5-2").id).toBe("gk");
    expect(bestSlotFor(player("a", ["CDM"]), "4-2-3-1").id).toBe("lcdm");
  });

  it("falls back to a secondary, related, then same-line slot", () => {
    expect(bestSlotFor(player("a", ["CF", "ST"]), "4-3-3").id).toBe("st");
    expect(bestSlotFor(player("a", ["CF"]), "4-3-3").id).toBe("st");
    expect(bestSlotFor(player("a", ["LW"]), "4-4-2").id).toBe("lm");
    expect(bestSlotFor(player("a", ["LW"]), "4-2-3-1").id).toBe("st");
    expect(bestSlotFor(player("a", ["RWB"]), "4-3-3").id).toBe("rb");
  });

  it("always returns a slot of the formation", () => {
    const positions: Position[] = [
      "GK",
      "RB",
      "RWB",
      "CB",
      "LB",
      "LWB",
      "CDM",
      "CM",
      "CAM",
      "RM",
      "LM",
      "RW",
      "LW",
      "CF",
      "ST",
    ];
    for (const formation of FORMATIONS) {
      for (const pos of positions) {
        expect(bestSlotFor(player("a", [pos]), formation)).toBeDefined();
      }
    }
  });
});

describe("reveal", () => {
  it("flips lowest first, ties in order", () => {
    expect(revealOrder([{ rating: 90 }, { rating: 80 }, { rating: 85 }, { rating: 80 }])).toEqual([
      1, 3, 2, 0,
    ]);
  });

  it("walkout from 90, burst from 86", () => {
    expect(revealKind(91)).toBe("walkout");
    expect(revealKind(90)).toBe("walkout");
    expect(revealKind(89)).toBe("burst");
    expect(revealKind(86)).toBe("burst");
    expect(revealKind(85)).toBe("plain");
  });
});

describe("draft state", () => {
  const gk = player("gk", ["GK"]);
  const st = player("st", ["ST"]);
  const draft = {
    formation: "4-3-3",
    picks: [
      { slotId: "st", candidates: [st], chosen: st },
      { slotId: "gk", candidates: [gk] },
    ],
  } as unknown as Draft;

  it("draftPicks keeps chosen players only", () => {
    expect(draftPicks(draft)).toEqual({ st });
  });

  it("openPick finds the pending pack", () => {
    expect(openPick(draft)?.slotId).toBe("gk");
  });

  it("chemistryGain compares with and without the candidate", () => {
    const lw = player("lw", ["LW"]);
    const stranger = player("x", ["LW"], { nation: "Spain", league: "LaLiga", club: "Real" });
    expect(chemistryGain("4-3-3", { st }, "lw", lw)).toBeGreaterThan(
      chemistryGain("4-3-3", { st }, "lw", stranger),
    );
  });
});

describe("draftStep / packProgress", () => {
  const base = {
    id: "d",
    status: "drafting",
    formation: "4-3-3",
    captainCandidates: [],
  } as unknown as Draft;
  const picks = (n: number) =>
    ["gk", "lb", "lcb", "rcb", "rb", "lcm", "cm", "rcm", "lw", "st", "rw"]
      .slice(0, n)
      .map((slotId, i) => ({ slotId, candidates: [], chosen: player(`p${i}`, ["ST"]) }));

  it("is the captain step until the captain is confirmed", () => {
    expect(draftStep({ ...base, status: "captain", picks: [] })).toBe("captain");
  });

  it("is packs while slots are empty, save once all 11 are picked", () => {
    expect(draftStep({ ...base, picks: picks(1) })).toBe("packs");
    expect(draftStep({ ...base, picks: [...picks(10), { slotId: "rw", candidates: [] }] })).toBe(
      "packs",
    );
    expect(draftStep({ ...base, picks: picks(11) })).toBe("save");
  });

  it("counts picked packs, not the captain or a pack still open", () => {
    expect(packProgress({ ...base, picks: [] })).toEqual({ opened: 0, total: 10 });
    expect(packProgress({ ...base, picks: picks(1) })).toEqual({ opened: 0, total: 10 });
    expect(
      packProgress({ ...base, picks: [...picks(4), { slotId: "rb", candidates: [] }] }),
    ).toEqual({ opened: 3, total: 10 });
    expect(packProgress({ ...base, picks: picks(11) })).toEqual({ opened: 10, total: 10 });
  });
});
