import { Redis } from "ioredis";
import request from "supertest";
import { afterAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { AUTH_RATE_LIMITS } from "../src/modules/auth/auth.constants.js";
import { useTestDb } from "./helpers/db.js";

useTestDb();

const credentials = { name: "Jo Bloggs", email: "jo@example.com", password: "correct-horse" };

/** Sends `count` requests one after another and returns their statuses. */
async function hit(count: number, send: () => request.Test) {
  const statuses: number[] = [];
  for (let i = 0; i < count; i++) statuses.push((await send()).status);
  return statuses;
}

describe("auth rate limits (in-memory store)", () => {
  it("allows 5 registrations an hour per IP, then answers 429 RATE_LIMITED", async () => {
    const app = createApp();
    const register = () => request(app).post("/api/v1/auth/register").send({});

    const statuses = await hit(AUTH_RATE_LIMITS.register.limit, register);
    expect(statuses.every((status) => status === 400)).toBe(true); // invalid bodies still count

    const res = await register();
    expect(res.status).toBe(429);
    expect(res.body.error).toMatchObject({ code: "RATE_LIMITED" });
    expect(res.body.error.details.retryAfter).toBeGreaterThan(3500);
    expect(res.body.error.details.retryAfter).toBeLessThanOrEqual(3600);
    expect(Number(res.headers["retry-after"])).toBeGreaterThan(0);
    expect(res.headers["ratelimit-policy"]).toMatch(/q=5; w=3600/);
  });

  it("sends RateLimit headers on allowed requests", async () => {
    const res = await request(createApp()).post("/api/v1/auth/register").send({});

    expect(res.status).toBe(400);
    expect(res.headers.ratelimit).toMatch(/r=4/);
  });

  it("counts only failed logins", async () => {
    const app = createApp();
    await request(app).post("/api/v1/auth/register").send(credentials).expect(201);
    const login = (password: string) =>
      request(app).post("/api/v1/auth/login").send({ email: credentials.email, password });

    const ok = await hit(AUTH_RATE_LIMITS.login.limit + 2, () => login(credentials.password));
    expect(ok.every((status) => status === 200)).toBe(true);

    const failed = await hit(AUTH_RATE_LIMITS.login.limit, () => login("wrong-password"));
    expect(failed.every((status) => status === 401)).toBe(true);

    // Locked out now, even with the right password.
    expect((await login(credentials.password)).status).toBe(429);
  });

  it("limits refresh, but not logout or me", async () => {
    const app = createApp();
    const refresh = await hit(AUTH_RATE_LIMITS.refresh.limit + 1, () =>
      request(app).post("/api/v1/auth/refresh"),
    );
    expect(refresh.at(-1)).toBe(429);
    expect(refresh.slice(0, -1).every((status) => status === 401)).toBe(true);

    const others = await hit(40, () => request(app).post("/api/v1/auth/logout"));
    expect(others).not.toContain(429);
    const me = await hit(40, () => request(app).get("/api/v1/auth/me"));
    expect(me).not.toContain(429);
  });

  it("keeps each route's counter separate", async () => {
    const app = createApp();
    await hit(AUTH_RATE_LIMITS.register.limit + 1, () =>
      request(app).post("/api/v1/auth/register").send({}),
    );

    const res = await request(app).post("/api/v1/auth/login").send({});
    expect(res.status).toBe(400);
  });

  it("ignores X-Forwarded-For unless TRUST_PROXY is set", async () => {
    const app = createApp();
    const statuses = await hit(AUTH_RATE_LIMITS.register.limit + 1, () =>
      request(app)
        .post("/api/v1/auth/register")
        .set("X-Forwarded-For", `203.0.113.${Math.floor(Math.random() * 250)}`)
        .send({}),
    );

    expect(statuses.at(-1)).toBe(429);
  });

  it("is off with rateLimit: false", async () => {
    const app = createApp({ rateLimit: false });
    const statuses = await hit(AUTH_RATE_LIMITS.register.limit + 3, () =>
      request(app).post("/api/v1/auth/register").send({}),
    );

    expect(statuses).not.toContain(429);
  });
});

describe("auth rate limits (Redis store)", () => {
  // Never connected and no offline queue, so every command fails at once, like Redis being down.
  const redis = new Redis("redis://127.0.0.1:1", { lazyConnect: true, enableOfflineQueue: false });
  afterAll(() => redis.disconnect());

  it("lets requests through when Redis is unavailable", async () => {
    const app = createApp({ redis });
    const statuses = await hit(AUTH_RATE_LIMITS.register.limit + 3, () =>
      request(app).post("/api/v1/auth/register").send({}),
    );

    expect(statuses.every((status) => status === 400)).toBe(true);
  });
});
