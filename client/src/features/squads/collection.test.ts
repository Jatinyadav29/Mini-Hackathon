import { describe, expect, it } from "vitest";
import type { Player, Squad } from "@/types";
import { featuredPlayers, isRankUp, sortSquads, squadRank } from "./collection";

const player = (id: string, rating: number) => ({ id, name: id, rating }) as Player;

const squad = (id: string, over: Partial<Squad> = {}) =>
  ({
    id,
    ovr: 80,
    chemistry: 20,
    createdAt: "2026-12-01T00:00:00Z",
    slots: [],
    ...over,
  }) as Squad;

describe("squadRank", () => {
  it.each([
    [50, "bronze"],
    [64, "bronze"],
    [65, "silver"],
    [74, "silver"],
    [75, "gold"],
    [82, "gold"],
    [83, "elite"],
    [86, "elite"],
    [87, "legend"],
    [99, "legend"],
  ])("OVR %i is %s", (ovr, rank) => {
    expect(squadRank(ovr)).toBe(rank);
  });
});

describe("sortSquads", () => {
  const a = squad("a", { ovr: 84, chemistry: 30, createdAt: "2026-12-01T00:00:00Z" });
  const b = squad("b", { ovr: 88, chemistry: 12, createdAt: "2026-12-03T00:00:00Z" });
  const c = squad("c", { ovr: 84, chemistry: 30, createdAt: "2026-12-05T00:00:00Z" });
  const ids = (list: Squad[]) => list.map((s) => s.id);

  it("sorts newest first", () => {
    expect(ids(sortSquads([a, b, c], "newest"))).toEqual(["c", "b", "a"]);
  });

  it("sorts by OVR, ties newest first", () => {
    expect(ids(sortSquads([a, b, c], "ovr"))).toEqual(["b", "c", "a"]);
  });

  it("sorts by chemistry, ties newest first", () => {
    expect(ids(sortSquads([a, b, c], "chemistry"))).toEqual(["c", "a", "b"]);
  });

  it("doesn't mutate its input", () => {
    const list = [a, b, c];
    sortSquads(list, "ovr");
    expect(ids(list)).toEqual(["a", "b", "c"]);
  });
});

describe("featuredPlayers", () => {
  const slots = [
    { slotId: "gk", player: player("keeper", 80) },
    { slotId: "st", player: player("striker", 91) },
    { slotId: "cm", player: player("mid", 86) },
    { slotId: "lb", player: null },
    { slotId: "rb", player: player("back", 75) },
  ];

  it("leads with the captain, then the highest rated", () => {
    const list = featuredPlayers(squad("s", { slots, captainSlot: "gk" }));
    expect(list.map((p) => p.id)).toEqual(["keeper", "striker", "mid"]);
  });

  it("takes the highest rated without a captain, skipping deleted players", () => {
    const list = featuredPlayers(squad("s", { slots }), 5);
    expect(list.map((p) => p.id)).toEqual(["striker", "mid", "keeper", "back"]);
  });
});

describe("isRankUp", () => {
  it("is true only for a higher rank", () => {
    expect(isRankUp("silver", "gold")).toBe(true);
    expect(isRankUp("bronze", "legend")).toBe(true);
    expect(isRankUp("gold", "gold")).toBe(false);
    expect(isRankUp("elite", "gold")).toBe(false);
  });

  it("ignores gaining a first rank and losing every player", () => {
    expect(isRankUp(null, "gold")).toBe(false);
    expect(isRankUp("gold", null)).toBe(false);
  });
});
