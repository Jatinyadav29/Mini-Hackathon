import { describe, expect, it } from "vitest";
import type { Player } from "@/types";
import { lineRatings } from "./squadStats";

const player = (id: string, rating: number) => ({ id, name: id, rating }) as Player;

describe("lineRatings", () => {
  it("is empty for every line with no picks", () => {
    expect(lineRatings("4-3-3", {})).toEqual([
      { id: "attack", label: "Attack", rating: null, filled: 0, slots: 3 },
      { id: "midfield", label: "Midfield", rating: null, filled: 0, slots: 3 },
      { id: "defence", label: "Defence", rating: null, filled: 0, slots: 5 },
    ]);
  });

  it("averages each line's filled slots, the keeper with the defence", () => {
    const lines = lineRatings("4-3-3", {
      st: player("a", 90),
      lw: player("b", 85),
      gk: player("c", 80),
      lcb: player("d", 83),
    });
    expect(lines.map((l) => [l.id, l.rating, l.filled])).toEqual([
      ["attack", 88, 2],
      ["midfield", null, 0],
      ["defence", 82, 2],
    ]);
  });

  it("follows the formation's slot groups", () => {
    // 3-5-2: two strikers, five midfielders, three centre backs + keeper.
    expect(lineRatings("3-5-2", {}).map((l) => l.slots)).toEqual([2, 5, 4]);
  });

  it("ignores picks in slots the formation doesn't have", () => {
    expect(lineRatings("4-4-2", { lw: player("a", 99) })[0].rating).toBeNull();
  });
});
