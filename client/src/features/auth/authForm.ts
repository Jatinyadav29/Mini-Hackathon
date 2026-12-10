/** Client-side form rules. The server (auth.schema.ts) has the final say; these mirror it. */
export const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
export const PASSWORD_MIN = 8;
export const NAME_MAX = 50;

export type AuthMode = "login" | "register";

/** The two tabs on top of the sign-in panel. */
export const AUTH_TABS: { mode: AuthMode; to: string; label: string }[] = [
  { mode: "login", to: "/login", label: "Sign in" },
  { mode: "register", to: "/register", label: "Create account" },
];

/** What a new account unlocks, shown as numbered steps beside the form. */
export const AUTH_STEPS = [
  { title: "Open 11 packs", line: "One pick per slot, no rerolls." },
  { title: "Build your XI", line: "Five formations, live chemistry." },
  { title: "Save and share", line: "Every squad gets its own link." },
] as const;

export interface PasswordStrength {
  /** 0 (empty) to 4. */
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
}

const LABELS = ["", "Weak", "Fair", "Good", "Strong"] as const;

/**
 * A rough strength score for the sign-up meter: a hint, not a rule. Under the minimum length
 * it is always Weak; past it, length and mixing character kinds earn points.
 */
export function passwordStrength(password: string): PasswordStrength {
  if (!password) return { score: 0, label: LABELS[0] };
  if (password.length < PASSWORD_MIN) return { score: 1, label: LABELS[1] };

  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) => re.test(password)).length;
  let score = 2;
  if (password.length >= 12) score++;
  if (kinds >= 3) score++;
  if (kinds <= 1 && password.length < 16) score--;
  const clamped = Math.min(4, Math.max(1, score)) as PasswordStrength["score"];
  return { score: clamped, label: LABELS[clamped] };
}

/** Where to go after signing in, carried between the two tabs so a share link isn't lost. */
export function fromState(state: unknown): { from: string } | undefined {
  const from = (state as { from?: unknown } | null)?.from;
  return typeof from === "string" ? { from } : undefined;
}

/** Every screen in the auth layout: the two tabs, plus the email-link flows. */
export type AuthScreen = AuthMode | "forgot" | "reset" | "verify";

export const AUTH_SCREEN_PATHS: Record<AuthScreen, string> = {
  login: "/login",
  register: "/register",
  forgot: "/forgot-password",
  reset: "/reset-password",
  verify: "/verify-email",
};

/** The panel's heading per screen. */
export const AUTH_COPY: Record<AuthScreen, { kicker: string; title: string; line: string }> = {
  login: {
    kicker: "Welcome back",
    title: "Sign in",
    line: "Pick up your squads where you left them.",
  },
  register: {
    kicker: "New manager",
    title: "Create account",
    line: "Free, and your squads are saved to it.",
  },
  forgot: {
    kicker: "Locked out",
    title: "Reset password",
    line: "Enter your account's email and we'll send you a link to choose a new one.",
  },
  reset: {
    kicker: "Almost back in",
    title: "New password",
    line: "Choose a new password. Every other device gets signed out.",
  },
  verify: {
    kicker: "Account",
    title: "Confirm email",
    line: "One tap, and your account can always be recovered.",
  },
};

/** Which auth screen a path is. Unknown paths count as sign in. */
export function authScreen(pathname: string): AuthScreen {
  const entry = Object.entries(AUTH_SCREEN_PATHS).find(([, path]) => path === pathname);
  return entry ? (entry[0] as AuthScreen) : "login";
}

/** Login and register carry the tab rail; the link flows stand alone. */
export function isAuthMode(screen: AuthScreen): screen is AuthMode {
  return screen === "login" || screen === "register";
}

/**
 * The `token` from an emailed link (`?token=...`), if it looks like one: 43 base64url characters,
 * what the server issues. Anything else is treated as no token.
 */
export function linkToken(search: string): string | null {
  const token = new URLSearchParams(search).get("token");
  return token && /^[A-Za-z0-9_-]{43}$/.test(token) ? token : null;
}
