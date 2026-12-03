import { describe, expect, it } from "vitest";
import { parseEnv } from "../src/config/env.js";

const LOCAL_DB = "mongodb://localhost:27017/test";

describe("parseEnv", () => {
  it("applies defaults and treats empty strings as unset", () => {
    const result = parseEnv({ MONGO_URI: LOCAL_DB, JWT_ACCESS_SECRET: "", PORT: "" });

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
    const result = parseEnv({ NODE_ENV: "production", MONGO_URI: LOCAL_DB });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["CLIENT_ORIGIN"]);
  });

  it("requires a mongodb:// MONGO_URI outside tests", () => {
    expect(parseEnv({}).error?.issues.map((i) => i.path.join("."))).toEqual(["MONGO_URI"]);
    expect(parseEnv({ MONGO_URI: "postgres://x" }).success).toBe(false);
    expect(parseEnv({ MONGO_URI: "mongodb+srv://u:p@cluster.example.net/db" }).success).toBe(true);
    expect(parseEnv({ NODE_ENV: "test" }).success).toBe(true);
  });
});
