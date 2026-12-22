import { randomInt } from "node:crypto";
import { PlayerModel, type PlayerDocument } from "../modules/players/player.model.js";
import { FORMATION_SLOTS } from "../modules/squads/squad.constants.js";
import { matchPositions } from "../modules/squads/matchPositions.js";

const packSize = 6;
const slots = FORMATION_SLOTS["4-3-3"];
export interface Member {
  id: string;
  name: string;
  picks: { slotId: string; player: PlayerDocument; automatic: boolean }[];
}

// Deal before starting the clock. Reserve each card once, including multi-position players.
export async function deal() {
  const positions = [...new Set(slots.map((s) => s.position))];
  const candidates = new Map<string, PlayerDocument>();
  const pools = new Map(
    await Promise.all(
      positions.map(async (position) => {
        const cards = await PlayerModel.find({ positions: position })
          .sort({ rating: -1, _id: -1 })
          .limit(60);
        for (const card of cards) candidates.set(card.id, card);
        return [position, new Set(cards.map((card) => card.id))] as const;
      }),
    ),
  );
  // Shuffle once, then match all packs together. A versatile card can only
  // cover positions where it actually made the top 60.
  const ordered = [...candidates.values()];
  for (let i = ordered.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [ordered[i], ordered[j]] = [ordered[j]!, ordered[i]!];
  }
  const picks = matchPositions(
    slots.flatMap(({ position }) => Array.from({ length: packSize }, () => position)),
    ordered,
    (player, position) => pools.get(position)!.has(player.id),
  );
  if (!picks) throw new Error("Insufficient players");
  return slots.map((_, i) =>
    picks.slice(i * packSize, (i + 1) * packSize).sort((a, b) => b.rating - a.rating),
  );
}

export class Room {
  members: Member[] = [];
  phase: "lobby" | "starting" | "playing" | "finished" = "lobby";
  turn = 0;
  deadline = 0;
  packs: PlayerDocument[][] = [];
  timer?: NodeJS.Timeout;

  constructor(readonly code: string) {}
  get round() {
    return Math.floor(this.turn / this.members.length);
  }
  get current() {
    const count = this.members.length;
    const index = this.turn % count;
    return this.members[this.round % 2 ? count - 1 - index : index]!;
  }
  get pack() {
    return this.packs[this.round]!;
  }

  pick(index: number, automatic: boolean) {
    const slot = slots[this.round]!;
    const player = this.pack.splice(index, 1)[0]!;
    this.current.picks.push({ slotId: slot.id, player, automatic });
    this.turn++;
    if (this.round === slots.length) this.phase = "finished";
  }

  snapshot(online: (id: string) => boolean) {
    const playing = this.phase === "playing";
    return {
      code: this.code,
      phase: this.phase,
      turn: this.turn,
      members: this.members.map((member) => ({ ...member, online: online(member.id) })),
      active: playing ? this.current.id : null,
      position: playing ? slots[this.round]!.position : null,
      cards: playing ? this.pack : [],
      remaining: playing ? Math.max(0, this.deadline - Date.now()) : 0,
    };
  }
}
