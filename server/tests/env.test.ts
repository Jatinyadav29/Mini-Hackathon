import { readFileSync } from "node:fs";
import { parseEnv as parseDotEnv } from "node:util";
import { describe, expect, it } from "vitest";
import { ENV_VAR_NAMES, parseEnv } from "../src/config/env.js";

/** The minimum a non-test environment needs. */
const REQUIRED = {
  MONGO_URI: "mongodb://localhost:27017/test",
  JWT_ACCESS_SECRET: "x".repeat(32),
};

describe("parseEnv", () => {
  it("applies defaults and treats empty strings as unset", () => {
    const result = parseEnv({ ...REQUIRED, PORT: "", REDIS_URL: "" });

    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({
      NODE_ENV: "development",
      PORT: 4000,
      CLIENT_ORIGIN: "http://localhost:5173",
      REFRESH_COOKIE_SAMESITE: "lax",
    });
    expect(result.data).not.toHaveProperty("REDIS_URL");
  });

  it("rejects bad values", () => {
    const result = parseEnv({ ...REQUIRED, PORT: "abc", JWT_ACCESS_SECRET: "short" });

    expect(result.success).toBe(false);
    const paths = result.error?.issues.map((i) => i.path.join("."));
    expect(paths).toEqual(expect.arrayContaining(["PORT", "JWT_ACCESS_SECRET"]));
  });

  it("requires CLIENT_ORIGIN, REDIS_URL and SMTP_URL in production", () => {
    const result = parseEnv({ ...REQUIRED, NODE_ENV: "production" });

    expect(result.success).toBe(false);
    expect(result.error?.issues.map((i) => i.path)).toEqual([
      ["CLIENT_ORIGIN"],
      ["REDIS_URL"],
      ["SMTP_URL"],
    ]);
  });

  it("checks SMTP_URL's scheme and defaults MAIL_FROM", () => {
    expect(parseEnv({ ...REQUIRED, SMTP_URL: "mail.example.com:587" }).success).toBe(false);
    expect(parseEnv({ ...REQUIRED, SMTP_URL: "smtps://u:p@mail.example.com:465" }).success).toBe(
      true,
    );
    expect(parseEnv(REQUIRED).data?.MAIL_FROM).toMatch(/Squad Draft Studio/);
  });

  it("takes the Google client id and secret together, and defaults the callback URL", () => {
    expect(parseEnv({ ...REQUIRED, GOOGLE_CLIENT_ID: "id" }).success).toBe(false);
    expect(parseEnv({ ...REQUIRED, GOOGLE_CLIENT_SECRET: "secret" }).success).toBe(false);
    const google = { GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: "secret" };
    expect(parseEnv(REQUIRED).data?.GOOGLE_OAUTH).toBeNull();
    expect(parseEnv({ ...REQUIRED, ...google, PORT: "4100" }).data?.GOOGLE_OAUTH).toEqual({
      clientID: "id",
      clientSecret: "secret",
      callbackURL: "http://localhost:4100/api/v1/auth/google/callback",
    });
    expect(parseEnv({ ...REQUIRED, ...google, GOOGLE_CALLBACK_URL: "nope" }).success).toBe(false);
  });

  it("requires GOOGLE_CALLBACK_URL in production only with Google sign-in on", () => {
    const production = {
      ...REQUIRED,
      NODE_ENV: "production",
      CLIENT_ORIGIN: "https://app.example.com",
      REDIS_URL: "rediss://h:6380",
      SMTP_URL: "smtps://u:p@mail.example.com:465",
    };
    expect(parseEnv(production).success).toBe(true);
    const google = { GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: "secret" };
    const result = parseEnv({ ...production, ...google });
    expect(result.error?.issues.map((i) => i.path)).toEqual([["GOOGLE_CALLBACK_URL"]]);
    const callback = "https://app.example.com/api/v1/auth/google/callback";
    expect(parseEnv({ ...production, ...google, GOOGLE_CALLBACK_URL: callback }).success).toBe(
      true,
    );
  });

  it("checks REDIS_URL's scheme and parses TRUST_PROXY", () => {
    expect(parseEnv({ ...REQUIRED, REDIS_URL: "localhost:6379" }).success).toBe(false);
    expect(parseEnv({ ...REQUIRED, TRUST_PROXY: "-1" }).success).toBe(false);

    const result = parseEnv({ ...REQUIRED, REDIS_URL: "rediss://h:6380", TRUST_PROXY: "1" });
    expect(result.data).toMatchObject({ REDIS_URL: "rediss://h:6380", TRUST_PROXY: 1 });
    expect(parseEnv(REQUIRED).data?.TRUST_PROXY).toBe(0);
  });

  it("requires a mongodb:// MONGO_URI and a JWT_ACCESS_SECRET", () => {
    const paths = parseEnv({}).error?.issues.map((i) => i.path.join("."));
    expect(paths).toEqual(["MONGO_URI", "JWT_ACCESS_SECRET"]);

    expect(parseEnv({ ...REQUIRED, MONGO_URI: "postgres://x" }).success).toBe(false);
    expect(
      parseEnv({ ...REQUIRED, MONGO_URI: "mongodb+srv://u:p@cluster.example.net/db" }).success,
    ).toBe(true);
  });

  it("accepts .env.example as copied, once JWT_ACCESS_SECRET is filled in", () => {
    const example = parseDotEnv(readFileSync(new URL("../.env.example", import.meta.url), "utf8"));
    expect(example.JWT_ACCESS_SECRET).toBe("");

    const result = parseEnv({ ...example, JWT_ACCESS_SECRET: REQUIRED.JWT_ACCESS_SECRET });
    expect(result.success).toBe(true);
    // Every variable the API reads is documented there.
    expect(Object.keys(example)).toEqual(expect.arrayContaining(ENV_VAR_NAMES));
  });
});
