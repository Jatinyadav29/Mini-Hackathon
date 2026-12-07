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

/** The panel's heading per screen. */
export const AUTH_COPY: Record<AuthMode, { kicker: string; title: string; line: string }> = {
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
};

/** `/register` is the sign-up screen; anything else under the auth layout is sign in. */
export function authMode(pathname: string): AuthMode {
  return pathname === "/register" ? "register" : "login";
}
