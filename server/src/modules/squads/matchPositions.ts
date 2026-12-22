import type { Position } from "../players/player.constants.js";
import type { PlayerDocument } from "../players/player.model.js";

// Supply each distinct player once in priority order. Move versatile players
// when necessary so a specialist can fit without dropping an earlier pick.
export function matchPositions(
  positions: readonly Position[],
  ordered: readonly PlayerDocument[],
  eligible: (player: PlayerDocument, position: Position) => boolean,
) {
  const picks: PlayerDocument[] = [];
  function place(player: PlayerDocument, visited: Set<number>): boolean {
    for (const [index, position] of positions.entries()) {
      if (visited.has(index) || !eligible(player, position)) continue;
      visited.add(index);
      const previous = picks[index];
      if (!previous || place(previous, visited)) {
        picks[index] = player;
        return true;
      }
    }
    return false;
  }
  let filled = 0;
  for (const player of ordered) {
    if (place(player, new Set())) filled++;
    if (filled === positions.length) return picks;
  }
  return null;
}
