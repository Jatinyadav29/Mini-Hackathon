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
  budgetReducer,
  builderActions,
} from "./draftSlice";

const player = (id: string) => ({ id, name: id }) as Player;
const state = (picks: Record<string, string>): DraftState => ({
  activeDraft: Object.fromEntries(Object.entries(picks).map(([slot, id]) => [slot, player(id)])),
  squadName: "XI",
  formation: "4-3-3",
  cardTheme: "auto",
  captainId: null,
  remixOf: null,
  budget: null,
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

describe("budget builder", () => {
  const { startBudget, setBudget, setSlotPlayer, resetDraft, startRemix, clearDraft } =
    builderActions.budget;
  const priced = (id: string, price: number) => ({ id, name: id, price }) as Player;

  it("starts empty under the chosen cap, and keeps it on reset", () => {
    const started = budgetReducer(undefined, startBudget(900));
    expect(started).toMatchObject({ budget: 900, squadName: "Budget XI", activeDraft: {} });
    const filled = budgetReducer(
      started,
      setSlotPlayer({ slotId: "st", player: priced("a", 100) }),
    );
    expect(budgetReducer(filled, resetDraft())).toMatchObject({ budget: 900, activeDraft: {} });
    expect(budgetReducer(filled, clearDraft()).budget).toBeNull();
  });

  it("ignores a pick over the cap, counting the refund for a replaced player", () => {
    let s = budgetReducer(undefined, startBudget(650));
    s = budgetReducer(s, setSlotPlayer({ slotId: "st", player: priced("a", 500) }));
    s = budgetReducer(s, setSlotPlayer({ slotId: "gk", player: priced("b", 200) }));
    expect(Object.keys(s.activeDraft)).toEqual(["st"]);
    s = budgetReducer(s, setSlotPlayer({ slotId: "st", player: priced("c", 650) }));
    expect(s.activeDraft.st?.id).toBe("c");
  });

  it("only moves to a tier the picks still fit", () => {
    let s = budgetReducer(undefined, startBudget(1200));
    s = budgetReducer(s, setSlotPlayer({ slotId: "st", player: priced("a", 700) }));
    expect(budgetReducer(s, setBudget(650)).budget).toBe(1200);
    expect(budgetReducer(s, setBudget(900)).budget).toBe(900);
  });

  it("is separate from the free build, and a remix there is never budgeted", () => {
    const started = budgetReducer(undefined, startBudget(900));
    // Budget actions don't reach the free build, and the free build has no cap.
    expect(reducer(undefined, startBudget(900)).budget).toBeNull();
    const free = reducer(
      undefined,
      builderActions.free.setSlotPlayer({ slotId: "st", player: priced("a", 5000) }),
    );
    expect(free.activeDraft.st?.id).toBe("a");
    expect(started.budget).toBe(900);
    const remix = {
      activeDraft: {},
      squadName: "X (remix)",
      formation: "4-3-3" as const,
      cardTheme: "auto" as const,
      captainId: null,
      remixOf: { id: "s1", name: "X", ownerName: "Bob" },
    };
    expect(budgetReducer(started, startRemix(remix)).budget).toBeNull();
  });
});

it("applies a fresh XI without carrying over a captain or remix, respecting the tier", () => {
  const start: DraftState = { ...state({ st: "a" }), captainId: "a", budget: 650 };
  const apply = builderActions.budget.applyLineup;
  expect(budgetReducer(start, apply({ st: { ...player("b"), price: 651 } }))).toBe(start);
  const picks = { st: { ...player("b"), price: 650 } };
  expect(budgetReducer(start, apply(picks))).toEqual({
    ...start,
    activeDraft: picks,
    captainId: null,
  });
});
