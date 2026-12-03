import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";

const app = createApp();

describe("GET /api/v1/health", () => {
  it("returns 200 with status, uptime and env", async () => {
    const res = await request(app).get("/api/v1/health");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      data: { status: "ok", uptime: expect.any(Number), env: "test" },
    });
  });

  it("sets a request id, reusing a valid incoming one", async () => {
    const generated = await request(app).get("/api/v1/health");
    expect(generated.headers["x-request-id"]).toMatch(/^[\w-]{36}$/);

    const echoed = await request(app).get("/api/v1/health").set("X-Request-Id", "abc-123");
    expect(echoed.headers["x-request-id"]).toBe("abc-123");
  });

  it("allows the client origin with credentials", async () => {
    const res = await request(app).get("/api/v1/health").set("Origin", "http://localhost:5173");

    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
    expect(res.headers["access-control-allow-credentials"]).toBe("true");
  });
});

describe("unknown routes", () => {
  it("returns 404 in the error shape", async () => {
    const res = await request(app).get("/api/v1/nope");

    expect(res.status).toBe(404);
    expect(res.body.error).toMatchObject({
      code: "NOT_FOUND",
      message: "Route GET /api/v1/nope not found",
    });
  });
});

describe("body parsing errors", () => {
  it("returns 400 INVALID_JSON for malformed JSON", async () => {
    const res = await request(app)
      .post("/api/v1/health")
      .set("Content-Type", "application/json")
      .send("{not json");

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("INVALID_JSON");
  });
});
