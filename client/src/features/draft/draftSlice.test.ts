import { describe, expect, it } from "vitest";
import type { Player } from "@/types";
import reducer, { moveSlotPlayer, type DraftState } from "./draftSlice";

const player = (id: string) => ({ id, name: id }) as Player;
const state = (picks: Record<string, string>): DraftState => ({
  activeDraft: Object.fromEntries(Object.entries(picks).map(([slot, id]) => [slot, player(id)])),
  squadName: "XI",
  formation: "4-3-3",
});
const ids = (s: DraftState) =>
  Object.fromEntries(Object.entries(s.activeDraft).map(([slot, p]) => [slot, p.id]));

describe("moveSlotPlayer", () => {
  it("moves a player into an empty slot", () => {
    const next = reducer(state({ st: "a" }), moveSlotPlayer({ from: "st", to: "lw" }));
    expect(ids(next)).toEqual({ lw: "a" });
  });

  it("swaps two players", () => {
    const next = reducer(
      state({ st: "a", lw: "b", gk: "c" }),
      moveSlotPlayer({ from: "st", to: "lw" }),
    );
    expect(ids(next)).toEqual({ st: "b", lw: "a", gk: "c" });
  });

  it("ignores a drop on the same slot or a drag from an empty one", () => {
    const start = state({ st: "a" });
    expect(reducer(start, moveSlotPlayer({ from: "st", to: "st" }))).toEqual(start);
    expect(reducer(start, moveSlotPlayer({ from: "lw", to: "st" }))).toEqual(start);
  });
});
