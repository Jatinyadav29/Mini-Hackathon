import type { Player } from "@/types";

/** The player's cutout, or a generated initials avatar when there is none. */
export const playerAvatarUrl = (player: Player): string =>
  player.imageUrl ||
  `https://ui-avatars.com/api/?name=${encodeURIComponent(player.name)}&background=0284c7&color=fff`;

/** Three-letter nation label, e.g. "Argentina" → "ARG". */
export const countryCode = (player: Player): string =>
  player.nation ? player.nation.slice(0, 3).toUpperCase() : "N/A";

/** Flag emoji from a two-letter nation code ("ar" → 🇦🇷). Home nations (`gb-eng`) get a ball. */
export const flagEmoji = (player: Player): string =>
  /^[a-z]{2}$/.test(player.nationCode)
    ? String.fromCodePoint(...[...player.nationCode].map((c) => 0x1f1e6 - 97 + c.charCodeAt(0)))
    : "⚽";
