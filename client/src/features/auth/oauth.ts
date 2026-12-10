/** Google sign-in (DECISIONS 057): a full-page trip through the API, not an XHR. */

/** Where the browser goes to start it. `next` is where the app lands once signed in. */
export function googleSignInUrl(apiUrl: string, next: string) {
  return `${apiUrl}/auth/google?${new URLSearchParams({ next })}`;
}

/** What the API's callback puts in `/login?oauth_error=` when it can't sign the user in. */
const OAUTH_ERRORS: Record<string, string> = {
  unavailable: "Google sign-in isn't available right now. Use your email and password instead.",
  cancelled: "Google sign-in was cancelled.",
  email_unverified:
    "Your Google account's email address isn't verified. Verify it with Google, or sign up with email.",
  account_conflict:
    "This email's account is linked to a different Google account. Use that one, or your password.",
  failed: "Couldn't sign in with Google. Please try again.",
};

/** The message for an `oauth_error` value, or null without one. Unknown values read as failed. */
export function oauthErrorMessage(code: string | null): string | null {
  if (!code) return null;
  return OAUTH_ERRORS[code] ?? OAUTH_ERRORS.failed!;
}
