import type { SquadPlayers } from "@/types";
import type { MeterTone } from "@/components/ui/Meter";

/** Budget mode coin caps, the same as the server's `BUDGET_CAPS`. */
export const BUDGET_CAPS = [650, 900, 1200] as const;
export type BudgetCap = (typeof BUDGET_CAPS)[number];

export interface BudgetTier {
  cap: BudgetCap;
  name: string;
  /** One line on the start screen. */
  line: string;
}

/** Tight → Rich. Prices run from about 50 coins (a 77) to about 190 (a 91). */
export const BUDGET_TIERS: readonly BudgetTier[] = [
  { cap: 650, name: "Tight", line: "Bargains only. Every star costs you two slots." },
  { cap: 900, name: "Standard", line: "A few big names, the rest has to be smart." },
  { cap: 1200, name: "Rich", line: "Stars across the pitch, but not everywhere." },
];

export const isBudgetCap = (value: unknown): value is BudgetCap =>
  (BUDGET_CAPS as readonly unknown[]).includes(value);

export function budgetTier(cap: number): BudgetTier | undefined {
  return BUDGET_TIERS.find((tier) => tier.cap === cap);
}

/** What the players on the pitch cost together (the server stores the same sum as `cost`). */
export function squadCost(picks: SquadPlayers): number {
  return Object.values(picks).reduce((sum, player) => sum + player.price, 0);
}

/**
 * The most a player for `slotId` may cost: what's left, plus the price of whoever is in the slot
 * now (swapping them out refunds them). Never below 0.
 */
export function slotAllowance(picks: SquadPlayers, cap: number, slotId: string): number {
  return Math.max(0, cap - squadCost(picks) + (picks[slotId]?.price ?? 0));
}

/**
 * Coins left per empty slot, rounded down: a hint for how much the rest of the XI may cost.
 * `null` when the pitch is full.
 */
export function perOpenSlot(left: number, open: number): number | null {
  return open > 0 ? Math.floor(Math.max(0, left) / open) : null;
}

/** Tiers a build costing `cost` still fits, for switching tier mid-build. */
export function fitsTier(cost: number, cap: number): boolean {
  return cost <= cap;
}

/** Meter colour: volt with room to spare, gold past 85%, legend red when over. */
export function budgetTone(cost: number, cap: number): MeterTone {
  if (cost > cap) return "legend";
  return cost > cap * 0.85 ? "gold" : "volt";
}
