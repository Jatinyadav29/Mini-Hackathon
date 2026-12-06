import { describe, expect, it } from "vitest";
import { errorTitle, isChunkLoadError } from "./errorState";

describe("isChunkLoadError", () => {
  it.each([
    "Failed to fetch dynamically imported module: http://x/assets/Home-abc.js",
    "Importing a module script failed.",
    "error loading dynamically imported module",
  ])("recognises %s", (message) => {
    expect(isChunkLoadError(new TypeError(message))).toBe(true);
  });

  it("recognises webpack-style ChunkLoadError by name", () => {
    const error = new Error("Loading chunk 3 failed");
    error.name = "ChunkLoadError";
    expect(isChunkLoadError(error)).toBe(true);
  });

  it("ignores other errors and non-errors", () => {
    expect(isChunkLoadError(new Error("Cannot read properties of undefined"))).toBe(false);
    expect(isChunkLoadError("Failed to fetch dynamically imported module")).toBe(false);
    expect(isChunkLoadError(null)).toBe(false);
  });
});

describe("errorTitle", () => {
  it("names network, rate-limit and server errors", () => {
    expect(errorTitle({ code: "NETWORK_ERROR" })).toBe("Can't reach the server");
    expect(errorTitle({ code: "RATE_LIMITED", status: 429 })).toBe("Too many requests");
    expect(errorTitle({ code: "INTERNAL", status: 500 })).toBe("Server trouble");
    expect(errorTitle({ code: "UNKNOWN_ERROR", status: 503 })).toBe("Server trouble");
  });

  it("falls back for everything else", () => {
    expect(errorTitle({ code: "FORBIDDEN", status: 403 })).toBe("Something went wrong");
    expect(errorTitle({ code: "UNKNOWN_ERROR" })).toBe("Something went wrong");
  });
});
