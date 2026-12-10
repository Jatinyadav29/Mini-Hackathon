import { describe, expect, it } from "vitest";
import type { Player, SquadPlayers } from "@/types";
import {
  BUDGET_CAPS,
  budgetTier,
  budgetTone,
  isBudgetCap,
  perOpenSlot,
  slotAllowance,
  squadCost,
} from "./budget";

const player = (id: string, price: number) => ({ id, name: id, price }) as Player;
const picks: SquadPlayers = { st: player("a", 190), gk: player("b", 60), lw: player("c", 100) };

describe("budget", () => {
  it("matches the server's caps, Tight → Rich", () => {
    expect(BUDGET_CAPS).toEqual([650, 900, 1200]);
    expect(budgetTier(900)?.name).toBe("Standard");
    expect(budgetTier(1)).toBeUndefined();
    expect(isBudgetCap(1200)).toBe(true);
    expect(isBudgetCap(1000)).toBe(false);
  });

  it("adds up the picks' prices", () => {
    expect(squadCost({})).toBe(0);
    expect(squadCost(picks)).toBe(350);
  });

  it("allows what's left for an empty slot, plus a refund for a filled one", () => {
    expect(slotAllowance(picks, 650, "rw")).toBe(300);
    expect(slotAllowance(picks, 650, "st")).toBe(490);
    expect(slotAllowance(picks, 300, "rw")).toBe(0);
  });

  it("spreads what's left over the open slots", () => {
    expect(perOpenSlot(300, 8)).toBe(37);
    expect(perOpenSlot(-20, 4)).toBe(0);
    expect(perOpenSlot(100, 0)).toBeNull();
  });

  it("turns the meter gold past 85% and red when over", () => {
    expect(budgetTone(500, 900)).toBe("volt");
    expect(budgetTone(800, 900)).toBe("gold");
    expect(budgetTone(901, 900)).toBe("legend");
  });
});
