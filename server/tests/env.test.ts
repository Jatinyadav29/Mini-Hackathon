import { describe, expect, it } from "vitest";
import { parseEnv } from "../src/config/env.js";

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

  it("requires CLIENT_ORIGIN in production", () => {
    const result = parseEnv({ ...REQUIRED, NODE_ENV: "production" });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["CLIENT_ORIGIN"]);
  });

  it("requires MONGO_URI and JWT_ACCESS_SECRET outside tests", () => {
    const paths = parseEnv({}).error?.issues.map((i) => i.path.join("."));
    expect(paths).toEqual(["MONGO_URI", "JWT_ACCESS_SECRET"]);

    expect(parseEnv({ ...REQUIRED, MONGO_URI: "postgres://x" }).success).toBe(false);
    expect(
      parseEnv({ ...REQUIRED, MONGO_URI: "mongodb+srv://u:p@cluster.example.net/db" }).success,
    ).toBe(true);
  });

  it("needs neither under tests, and uses a test-only JWT secret", () => {
    const result = parseEnv({ NODE_ENV: "test" });

    expect(result.success).toBe(true);
    expect(result.data?.JWT_ACCESS_SECRET).toMatch(/^test-only/);
  });
});
