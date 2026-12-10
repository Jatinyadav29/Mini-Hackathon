import { describe, expect, it } from "vitest";
import type { Player } from "@/types";
import reducer, {
  clearDraft,
  dropRemix,
  moveSlotPlayer,
  resetDraft,
  setCaptain,
  setCardTheme,
  setFormation,
  startRemix,
  type DraftState,
} from "./draftSlice";

const player = (id: string) => ({ id, name: id }) as Player;
const state = (picks: Record<string, string>): DraftState => ({
  activeDraft: Object.fromEntries(Object.entries(picks).map(([slot, id]) => [slot, player(id)])),
  squadName: "XI",
  formation: "4-3-3",
  cardTheme: "auto",
  captainId: null,
  remixOf: null,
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

describe("card theme and captain", () => {
  it("keeps the captain on their player through swaps and formation changes", () => {
    let next = reducer(state({ st: "a", lw: "b" }), setCaptain("a"));
    next = reducer(next, moveSlotPlayer({ from: "st", to: "lw" }));
    next = reducer(next, setFormation("4-4-2"));
    expect(next.captainId).toBe("a");
    expect(Object.values(next.activeDraft).map((p) => p.id)).toContain("a");
  });

  it("sets the theme, and reset clears the captain but keeps the theme", () => {
    let next = reducer(state({ st: "a" }), setCardTheme("nation"));
    next = reducer(next, setCaptain("a"));
    next = reducer(next, resetDraft());
    expect(next).toMatchObject({ cardTheme: "nation", captainId: null, activeDraft: {} });
    expect(reducer(next, clearDraft()).cardTheme).toBe("auto");
  });
});

describe("remix", () => {
  const remixOf = { id: "sq1", name: "Alice XI", ownerName: "Alice" };
  const remix = { ...state({ st: "a", gk: "b" }), captainId: "a", remixOf };

  it("replaces the whole build with the squad to remix", () => {
    expect(reducer(state({ lw: "z" }), startRemix(remix))).toEqual(remix);
  });

  it("reset drops the remix link with the players; dropRemix keeps the players", () => {
    const started = reducer(undefined, startRemix(remix));
    expect(reducer(started, resetDraft()).remixOf).toBeNull();
    const dropped = reducer(started, dropRemix());
    expect(dropped.remixOf).toBeNull();
    expect(ids(dropped)).toEqual({ st: "a", gk: "b" });
    expect(reducer(started, clearDraft()).remixOf).toBeNull();
  });
});
