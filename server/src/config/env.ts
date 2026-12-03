import { z } from "zod";

const LOG_LEVELS = ["fatal", "error", "warn", "info", "debug", "trace", "silent"] as const;

const EnvSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    CLIENT_ORIGIN: z.url().optional(),
    LOG_LEVEL: z.enum(LOG_LEVELS).optional(),
    /** Required outside tests (enforced below). */
    MONGO_URI: z
      .string()
      .regex(/^mongodb(\+srv)?:\/\//, "must start with mongodb:// or mongodb+srv://")
      .optional(),
    // Optional until the auth / rate-limit items land.
    REDIS_URL: z.string().optional(),
    JWT_ACCESS_SECRET: z.string().min(32).optional(),
    JWT_REFRESH_SECRET: z.string().min(32).optional(),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === "production" && !env.CLIENT_ORIGIN) {
      ctx.addIssue({
        code: "custom",
        path: ["CLIENT_ORIGIN"],
        message: "is required in production",
      });
    }
    if (env.NODE_ENV !== "test" && !env.MONGO_URI) {
      ctx.addIssue({ code: "custom", path: ["MONGO_URI"], message: "is required" });
    }
  })
  .transform((env) => ({
    ...env,
    CLIENT_ORIGIN: env.CLIENT_ORIGIN ?? "http://localhost:5173",
    LOG_LEVEL: env.LOG_LEVEL ?? (env.NODE_ENV === "test" ? "silent" : "info"),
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
