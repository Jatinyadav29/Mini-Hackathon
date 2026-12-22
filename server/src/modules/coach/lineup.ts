import { AppError } from "../../lib/AppError.js";
import type { PlayerDocument } from "../players/player.model.js";
import type { FormationSlot } from "../squads/squad.constants.js";
import { matchPositions } from "../squads/matchPositions.js";

function assign(slots: readonly FormationSlot[], ordered: PlayerDocument[]) {
  const picks = matchPositions(
    slots.map((slot) => slot.position),
    ordered,
    (player, position) => player.positions.includes(position),
  );
  if (!picks)
    throw new AppError(
      422,
      "NO_LINEUP",
      "There aren't enough players at every position. Try another formation.",
    );
  return {
    players: Object.fromEntries(slots.map((slot, i) => [slot.id, picks[i]!])),
    cost: picks.reduce((sum, p) => sum + p.price, 0),
  };
}

export function buildLineup(
  slots: readonly FormationSlot[],
  pool: PlayerDocument[],
  priorities: readonly (keyof PlayerDocument["stats"])[],
  cap: number | null,
) {
  const ranked = pool.map((player) => ({
    player,
    score: player.positions.includes("GK")
      ? player.rating
      : player.rating * 0.6 +
        (priorities.reduce((sum, key) => sum + player.stats[key], 0) * 0.4) / priorities.length,
  }));
  function choose(penalty: number) {
    ranked.sort((a, b) => b.score - a.score - penalty * (b.player.price - a.player.price));
    return assign(
      slots,
      ranked.map((entry) => entry.player),
    );
  }
  const best = choose(0);
  if (cap === null || best.cost <= cap) return best;
  // Cheapest-first matching gives the minimum feasible spend. Search for
  // a smaller price penalty to trade spare coins for tactical fit.
  let result = assign(
    slots,
    pool.slice().sort((a, b) => a.price - b.price),
  );
  if (result.cost > cap)
    throw new AppError(
      422,
      "NO_LINEUP",
      `This formation needs at least ${result.cost} coins. Raise the limit or change formation.`,
    );
  let low = 0,
    high = 100;
  for (let i = 0; i < 20; i++) {
    const mid = (low + high) / 2;
    const candidate = choose(mid);
    if (candidate.cost > cap) low = mid;
    else {
      high = mid;
      result = candidate;
    }
  }
  return result;
}
