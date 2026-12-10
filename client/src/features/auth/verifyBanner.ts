/** The "confirm your email" banner: where it shows and how dismissing it is remembered. */

const DISMISSED_KEY = "verify-banner-dismissed";

/** Screens that already talk about the account, where the banner would only repeat them. */
const HIDDEN_ON = ["/verify-email", "/login", "/register", "/forgot-password", "/reset-password"];

export function bannerHiddenOn(pathname: string) {
  return HIDDEN_ON.includes(pathname);
}

/** Dismissed for this browser tab's session, per user (another account still sees it). */
export function isBannerDismissed(userId: string, storage: Storage = sessionStorage) {
  try {
    return storage.getItem(DISMISSED_KEY) === userId;
  } catch {
    return false;
  }
}

export function dismissBanner(userId: string, storage: Storage = sessionStorage) {
  try {
    storage.setItem(DISMISSED_KEY, userId);
  } catch {
    // Storage blocked: it just comes back on the next page load.
  }
}
