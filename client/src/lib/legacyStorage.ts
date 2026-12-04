/**
 * v1 kept accounts (with plaintext passwords) and squads (with ids of the old local player list)
 * in localStorage. Neither can be migrated, so they are deleted on startup.
 */
const LEGACY_KEYS = ["registeredUsers", "currentUser", "savedSquads"];

export function clearLegacyStorage() {
  LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
}
