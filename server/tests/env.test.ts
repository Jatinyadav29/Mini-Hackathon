import { describe, expect, it } from "vitest";
import { parseEnv } from "../src/config/env.js";

describe("parseEnv", () => {
  it("applies defaults and treats empty strings as unset", () => {
    const result = parseEnv({ JWT_ACCESS_SECRET: "", PORT: "" });

    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({
      NODE_ENV: "development",
      PORT: 4000,
      CLIENT_ORIGIN: "http://localhost:5173",
    });
  });

  it("rejects bad values", () => {
    const result = parseEnv({ PORT: "abc", JWT_ACCESS_SECRET: "short" });

    expect(result.success).toBe(false);
    const paths = result.error?.issues.map((i) => i.path.join("."));
    expect(paths).toEqual(expect.arrayContaining(["PORT", "JWT_ACCESS_SECRET"]));
  });

  it("requires CLIENT_ORIGIN in production", () => {
    const result = parseEnv({ NODE_ENV: "production" });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["CLIENT_ORIGIN"]);
  });
});
