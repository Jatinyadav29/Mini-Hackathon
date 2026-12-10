import { describe, expect, it } from "vitest";
import type { Player, Squad } from "@/types";
import { remixDraft, remixName } from "./remix";

const player = (id: string) => ({ id, name: id }) as Player;

const squad = (overrides: Partial<Squad> = {}): Squad =>
  ({
    id: "sq1",
    name: "Alice XI",
    owner: { id: "u1", name: "Alice", avatar: "" },
    formation: "4-4-2",
    slots: [
      { slotId: "gk", player: player("keeper") },
      { slotId: "lst", player: player("striker") },
    ],
    cardTheme: "chrome",
    captainSlot: "lst",
    ...overrides,
  }) as Squad;

describe("remixName", () => {
  it("adds (remix) while it fits in 40 characters", () => {
    expect(remixName("Alice XI")).toBe("Alice XI (remix)");
    expect(remixName("x".repeat(32))).toBe(`${"x".repeat(32)} (remix)`);
    expect(remixName("x".repeat(33))).toBe("x".repeat(33));
  });
});

describe("remixDraft", () => {
  it("copies the lineup, formation, theme and captain, and links the original", () => {
    const draft = remixDraft(squad());
    expect(draft).toMatchObject({
      squadName: "Alice XI (remix)",
      formation: "4-4-2",
      cardTheme: "chrome",
      captainId: "striker",
      remixOf: { id: "sq1", name: "Alice XI", ownerName: "Alice" },
    });
    expect(Object.keys(draft.activeDraft).sort()).toEqual(["gk", "lst"]);
  });

  it("leaves deleted players and unknown slots empty, and drops a captain without a player", () => {
    const draft = remixDraft(
      squad({
        slots: [
          { slotId: "gk", player: player("keeper") },
          { slotId: "lst", player: null },
          { slotId: "nope", player: player("ghost") },
        ],
      }),
    );
    expect(Object.keys(draft.activeDraft)).toEqual(["gk"]);
    expect(draft.captainId).toBeNull();
  });

  it("falls back to the default formation and auto theme", () => {
    const draft = remixDraft(
      squad({
        formation: "9-9-9",
        cardTheme: undefined as never,
        slots: [],
        captainSlot: undefined,
      }),
    );
    expect(draft.formation).toBe("4-3-3");
    expect(draft.cardTheme).toBe("auto");
  });
});
