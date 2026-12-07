/**
 * Weekly "In-Form" event (CARD_DESIGNS.md → Themed variant rules). Not stored: a player is
 * in form when a hash of the ISO week and their id lands in a 1-in-`IN_FORM_ODDS` bucket, so
 * every response in the same week agrees, and the set changes every Monday without a job.
 */

/** Tag added to a player's `tags` in responses while they are in form. Renders as `neon`. */
export const IN_FORM_TAG = "in-form";

/** About 1 in 40 players (~30 of the 1200 seeded) are in form each week. */
export const IN_FORM_ODDS = 40;

/** ISO 8601 week, e.g. "2026-W49". Weeks start on Monday (UTC); week 1 holds the first Thursday. */
export function isoWeek(date: Date): string {
  const day = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const weekday = day.getUTCDay() || 7; // Monday 1 … Sunday 7
  day.setUTCDate(day.getUTCDate() + 4 - weekday); // the Thursday of this week decides the year
  const year = day.getUTCFullYear();
  const week = Math.ceil(((day.getTime() - Date.UTC(year, 0, 1)) / 86_400_000 + 1) / 7);
  return `${year}-W${String(week).padStart(2, "0")}`;
}

/** FNV-1a, 32-bit. Cheap and well spread for short strings. */
function fnv1a(value: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function isInForm(playerId: string, date: Date = new Date()): boolean {
  return fnv1a(`${isoWeek(date)}:${playerId.toLowerCase()}`) % IN_FORM_ODDS === 0;
}
