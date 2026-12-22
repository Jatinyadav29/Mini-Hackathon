import { z } from "zod";

const LOG_LEVELS = ["fatal", "error", "warn", "info", "debug", "trace", "silent"] as const;

/** Every variable the API reads, as set in the environment. */
const EnvVars = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  CLIENT_ORIGIN: z.url().optional(),
  LOG_LEVEL: z.enum(LOG_LEVELS).optional(),
  MONGO_URI: z
    .string({ error: "is required" })
    .regex(/^mongodb(\+srv)?:\/\//, "must start with mongodb:// or mongodb+srv://"),
  /** Signs access tokens (HS256). Tests get theirs from vitest.config.ts. */
  JWT_ACCESS_SECRET: z.string({ error: "is required" }).min(32),
  /**
   * SameSite for the refresh cookie. `lax` works when client and API share a site (localhost, or
   * app.example.com + api.example.com). Use `none` only if they are on different sites.
   */
  REFRESH_COOKIE_SAMESITE: z.enum(["lax", "strict", "none"]).default("lax"),
  /** Rate-limit counters. Optional outside production: without it they live in memory. */
  REDIS_URL: z
    .string()
    .regex(/^rediss?:\/\//, "must start with redis:// or rediss://")
    .optional(),
  /** Proxies in front of the API (Render: 1). 0 means `req.ip` is the socket address. */
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  /**
   * Outgoing mail (verification and password reset), e.g. smtps://user:pass@smtp.example.com:465.
   * Required in production. Without it in dev the emails are written to the log instead.
   */
  SMTP_URL: z
    .string()
    .regex(/^smtps?:\/\//, "must start with smtp:// or smtps://")
    .optional(),
  /** The From header of every email. */
  MAIL_FROM: z.string().min(3).default("Squad Draft Studio <no-reply@squad-draft.local>"),
  /** Google sign-in (OAuth client from Google Cloud). Both or neither: without them it's off. */
  GOOGLE_CLIENT_ID: z.string().min(1).optional(),
  GOOGLE_CLIENT_SECRET: z.string().min(1).optional(),
  /**
   * Where Google sends the user back: this API's `/api/v1/auth/google/callback`, on the origin
   * the app calls the API on (so the refresh cookie lands where the app reads it). Must be listed
   * in the OAuth client's redirect URIs. Defaults to the local API.
   */
  GOOGLE_CALLBACK_URL: z.url().optional(),
  AI_CHAT_URL: z.url({ protocol: /^https?$/ }).optional(),
  AI_MODEL: z.string().trim().min(1).optional(),
  AI_API_KEY: z.string().trim().min(1).optional(),
});

/** Their names, for the check that `.env.example` documents them all. */
export const ENV_VAR_NAMES = Object.keys(EnvVars.shape);

const EnvSchema = EnvVars.refine((env) => env.NODE_ENV !== "production" || env.CLIENT_ORIGIN, {
  path: ["CLIENT_ORIGIN"],
  message: "is required in production",
})
  .refine((env) => env.NODE_ENV !== "production" || env.REDIS_URL, {
    path: ["REDIS_URL"],
    message: "is required in production",
  })
  .refine((env) => env.NODE_ENV !== "production" || env.SMTP_URL, {
    path: ["SMTP_URL"],
    message: "is required in production",
  })
  .refine((env) => !env.GOOGLE_CLIENT_ID === !env.GOOGLE_CLIENT_SECRET, {
    path: ["GOOGLE_CLIENT_SECRET"],
    message: "GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be set together",
  })
  .refine(
    (env) => env.NODE_ENV !== "production" || !env.GOOGLE_CLIENT_ID || env.GOOGLE_CALLBACK_URL,
    { path: ["GOOGLE_CALLBACK_URL"], message: "is required in production with Google sign-in" },
  )
  .refine((env) => Boolean(env.AI_CHAT_URL) === Boolean(env.AI_MODEL), {
    path: ["AI_MODEL"],
    message: "Set AI_CHAT_URL and AI_MODEL together",
  })
  .transform(({ GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_CALLBACK_URL, ...env }) => ({
    ...env,
    CLIENT_ORIGIN: env.CLIENT_ORIGIN ?? "http://localhost:5173",
    LOG_LEVEL: env.LOG_LEVEL ?? (env.NODE_ENV === "test" ? "silent" : "info"),
    /** Google sign-in's OAuth client, or null when it's off (the refine above: both or neither). */
    GOOGLE_OAUTH:
      GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET
        ? {
            clientID: GOOGLE_CLIENT_ID,
            clientSecret: GOOGLE_CLIENT_SECRET,
            callbackURL:
              GOOGLE_CALLBACK_URL ?? `http://localhost:${env.PORT}/api/v1/auth/google/callback`,
          }
        : null,
  }));

export type Env = z.output<typeof EnvSchema>;

/** Parses raw env vars. Empty strings count as unset, so a copied `.env.example` is valid. */
export function parseEnv(raw: NodeJS.ProcessEnv) {
  const cleaned = Object.fromEntries(Object.entries(raw).filter(([, value]) => value !== ""));
  return EnvSchema.safeParse(cleaned);
}

function loadDotEnv() {
  if (process.env.NODE_ENV === "test") return;
  try {
    process.loadEnvFile(); // ./.env, relative to cwd (server/)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
}

loadDotEnv();
const result = parseEnv(process.env);

if (!result.success) {
  console.error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  process.exit(1);
}

export const env: Env = result.data;
export const isProduction = env.NODE_ENV === "production";
