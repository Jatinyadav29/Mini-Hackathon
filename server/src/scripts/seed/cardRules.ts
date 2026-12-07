import type { CardVariant } from "../../modules/players/player.constants.js";

/**
 * Stored card rules (CARD_DESIGNS.md → Themed variant rules), applied at seed time so the
 * server stays the source of truth. Everyone else keeps `cardVariant` unset and gets a rating tier.
 * Ages and potentials are the dataset's (FC 24), not today's.
 */
export const ICON = { minAge: 33, minRating: 85 } as const;
export const FUTURE_STAR = { maxAge: 21, minGrowth: 8, minPotential: 90 } as const;

export interface CardRuleInput {
  rating: number;
  age?: number;
  potential?: number;
}

export interface CardRuleResult {
  cardVariant?: CardVariant;
  tags: string[];
}

export function cardRules({ rating, age, potential }: CardRuleInput): CardRuleResult {
  if (age === undefined) return { tags: [] };
  if (age >= ICON.minAge && rating >= ICON.minRating) {
    return { cardVariant: "marble", tags: ["icon"] };
  }
  // A big jump still to come, or already headed for 90+ (Pedri, Musiala: gap 6–7, potential 92+).
  if (
    age <= FUTURE_STAR.maxAge &&
    potential !== undefined &&
    (potential - rating >= FUTURE_STAR.minGrowth || potential >= FUTURE_STAR.minPotential)
  ) {
    return { cardVariant: "frost", tags: ["future-star"] };
  }
  return { tags: [] };
}
