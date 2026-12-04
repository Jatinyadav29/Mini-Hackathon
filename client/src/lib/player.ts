import type { Player, PlayerStats } from "@/types";

/** The player's cutout, or a generated initials avatar when there is none. */
export const playerAvatarUrl = (player: Player): string =>
  player.imageUrl ||
  `https://ui-avatars.com/api/?name=${encodeURIComponent(player.name)}&background=0284c7&color=fff`;

/** Three-letter nation label, e.g. "Argentina" → "ARG". */
export const countryCode = (player: Player): string =>
  player.nation ? player.nation.slice(0, 3).toUpperCase() : "N/A";

/** Flag emoji from a two-letter nation code ("ar" → 🇦🇷). Home nations (`gb-eng`) get a ball. */
export const flagEmoji = (player: Pick<Player, "nationCode">): string =>
  /^[a-z]{2}$/.test(player.nationCode)
    ? String.fromCodePoint(...[...player.nationCode].map((c) => 0x1f1e6 - 97 + c.charCodeAt(0)))
    : "⚽";

/**
 * Name as printed on a card: short names stay whole ("Rodri", "Son Heung-min"),
 * longer ones become initial + surname ("Kevin De Bruyne" → "K. De Bruyne"),
 * and if that is still long, initial + first surname ("T. Ibarrondo").
 */
export const cardName = (player: Pick<Player, "name">): string => {
  const name = player.name.trim().replace(/\s+/g, " ");
  const [first, ...rest] = name.split(" ");
  if (name.length <= 13 || rest.length === 0) return name;
  const short = `${first[0]}. ${rest.join(" ")}`;
  if (short.length <= 16 || rest.length === 1) return short;
  return `${first[0]}. ${rest[0]}`;
};

/** Last word of the name, for the tiny `mini` card ("Kylian Mbappé" → "Mbappé"). */
export const surname = (player: Pick<Player, "name">): string =>
  player.name.trim().split(/\s+/).at(-1) ?? "";

const STAT_KEYS: (keyof PlayerStats)[] = ["pac", "sho", "pas", "dri", "def", "phy"];
const OUTFIELD_LABELS = ["PAC", "SHO", "PAS", "DRI", "DEF", "PHY"];
/** Keepers' stats sit in the same six slots (server seed, DECISIONS 017). */
const KEEPER_LABELS = ["DIV", "HAN", "KIC", "REF", "SPE", "POS"];

/** The six face stats in card order, labelled for outfield players or keepers. */
export const cardStats = (
  player: Pick<Player, "stats" | "positions">,
): { key: keyof PlayerStats; label: string; value: number }[] => {
  const labels = player.positions[0] === "GK" ? KEEPER_LABELS : OUTFIELD_LABELS;
  return STAT_KEYS.map((key, i) => ({ key, label: labels[i], value: player.stats[key] }));
};
