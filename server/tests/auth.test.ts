import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { RefreshTokenModel } from "../src/modules/auth/refreshToken.model.js";
import { UserModel } from "../src/modules/users/user.model.js";
import { useTestDb } from "./helpers/db.js";

useTestDb();
const app = createApp({ rateLimit: false });

const credentials = { name: "Jo Bloggs", email: "Jo@Example.com", password: "correct-horse" };

/** The full `Set-Cookie` header for the refresh cookie, or undefined if none was set. */
function refreshSetCookie(res: request.Response): string | undefined {
  const headers = ([] as string[]).concat(res.headers["set-cookie"] ?? []);
  return headers.find((header) => header.startsWith("refresh_token="));
}

/** The `refresh_token=...` pair from a response, for sending back as a Cookie. */
function refreshCookieOf(res: request.Response): string {
  const header = refreshSetCookie(res);
  if (!header) throw new Error("no refresh cookie set");
  return header.split(";")[0]!;
}

async function registerUser() {
  const res = await request(app).post("/api/v1/auth/register").send(credentials);
  expect(res.status).toBe(201);
  return { res, cookie: refreshCookieOf(res), accessToken: res.body.data.accessToken as string };
}

describe("POST /auth/register", () => {
  it("creates the user, returns an access token and sets the refresh cookie", async () => {
    const { res } = await registerUser();

    expect(res.body.data.user).toMatchObject({
      name: "Jo Bloggs",
      email: "jo@example.com",
      emailVerified: false,
    });
    expect(res.body.data.user).not.toHaveProperty("passwordHash");
    expect(res.body.data.accessToken).toEqual(expect.any(String));

    const cookie = refreshSetCookie(res);
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/Path=\/api\/v1\/auth/);
    expect(cookie).toMatch(/SameSite=Lax/);

    const stored = await UserModel.findOne({ email: "jo@example.com" }).select("+passwordHash");
    expect(stored?.passwordHash).toMatch(/^\$2b\$/);
    expect(stored?.passwordHash).not.toContain(credentials.password);
  });

  it("rejects a taken email (any case) with 409 EMAIL_TAKEN", async () => {
    await registerUser();
    const res = await request(app)
      .post("/api/v1/auth/register")
      .send({ ...credentials, email: "JO@example.COM" });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("EMAIL_TAKEN");
  });

  it("validates the body", async () => {
    const res = await request(app)
      .post("/api/v1/auth/register")
      .send({ name: "", email: "nope", password: "short" });

    expect(res.status).toBe(400);
    expect(res.body.error.details.map((d: { path: string }) => d.path)).toEqual([
      "body.name",
      "body.email",
      "body.password",
    ]);
  });
});

describe("POST /auth/login", () => {
  it("logs in with the right password", async () => {
    await registerUser();
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: " jo@EXAMPLE.com ", password: credentials.password });

    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe("jo@example.com");
    expect(refreshCookieOf(res)).toMatch(/^refresh_token=.+/);
  });

  it("gives the same 401 for a wrong password and an unknown email", async () => {
    await registerUser();
    const wrong = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: credentials.email, password: "wrong-password" });
    const unknown = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "nobody@example.com", password: "whatever-123" });

    for (const res of [wrong, unknown]) {
      expect(res.status).toBe(401);
      expect(res.body.error).toMatchObject({
        code: "INVALID_CREDENTIALS",
        message: "Email or password is incorrect",
      });
      expect(refreshSetCookie(res)).toBeUndefined();
    }
  });
});

describe("GET /auth/me", () => {
  it("returns the current user for a valid access token", async () => {
    const { accessToken } = await registerUser();
    const res = await request(app)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe("jo@example.com");
  });

  it("rejects missing and invalid tokens", async () => {
    const missing = await request(app).get("/api/v1/auth/me");
    const invalid = await request(app).get("/api/v1/auth/me").set("Authorization", "Bearer abc");

    expect(missing.status).toBe(401);
    expect(missing.body.error.code).toBe("UNAUTHORIZED");
    expect(invalid.status).toBe(401);
    expect(invalid.body.error.code).toBe("UNAUTHORIZED");
  });
});

describe("POST /auth/refresh", () => {
  it("rotates the refresh token and returns a new access token", async () => {
    const { cookie } = await registerUser();
    const res = await request(app).post("/api/v1/auth/refresh").set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe("jo@example.com");
    const rotated = refreshCookieOf(res);
    expect(rotated).not.toBe(cookie);

    const me = await request(app)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${res.body.data.accessToken}`);
    expect(me.status).toBe(200);

    // Same family, old one revoked, new one live.
    const tokens = await RefreshTokenModel.find().sort({ createdAt: 1 });
    expect(tokens).toHaveLength(2);
    expect(tokens[0]!.family).toBe(tokens[1]!.family);
    expect(tokens[0]!.revokedAt).toBeInstanceOf(Date);
    expect(tokens[1]!.revokedAt).toBeUndefined();
  });

  it("revokes the whole family when an old token is reused", async () => {
    const { cookie: first } = await registerUser();
    const second = refreshCookieOf(
      await request(app).post("/api/v1/auth/refresh").set("Cookie", first),
    );

    const replay = await request(app).post("/api/v1/auth/refresh").set("Cookie", first);
    expect(replay.status).toBe(401);
    expect(replay.body.error.code).toBe("REFRESH_TOKEN_REUSED");

    // The legitimate latest token is now dead too.
    const afterReuse = await request(app).post("/api/v1/auth/refresh").set("Cookie", second);
    expect(afterReuse.status).toBe(401);
    expect(await RefreshTokenModel.countDocuments({ revokedAt: null })).toBe(0);
  });

  it("lets only one of two concurrent refreshes with the same token win", async () => {
    const { cookie } = await registerUser();
    const results = await Promise.all([
      request(app).post("/api/v1/auth/refresh").set("Cookie", cookie),
      request(app).post("/api/v1/auth/refresh").set("Cookie", cookie),
    ]);

    expect(results.map((r) => r.status).sort()).toEqual([200, 401]);
  });

  it("rejects a missing, unknown or expired token and clears the cookie", async () => {
    const missing = await request(app).post("/api/v1/auth/refresh");
    expect(missing.status).toBe(401);

    const unknown = await request(app)
      .post("/api/v1/auth/refresh")
      .set("Cookie", "refresh_token=made-up");
    expect(unknown.status).toBe(401);
    expect(unknown.body.error.code).toBe("REFRESH_TOKEN_INVALID");
    expect(refreshSetCookie(unknown)).toMatch(/refresh_token=;.*Expires=Thu, 01 Jan 1970/);

    const { cookie } = await registerUser();
    await RefreshTokenModel.updateMany({}, { expiresAt: new Date(Date.now() - 1000) });
    const expired = await request(app).post("/api/v1/auth/refresh").set("Cookie", cookie);
    expect(expired.status).toBe(401);
    expect(expired.body.error.code).toBe("REFRESH_TOKEN_INVALID");
  });
});

describe("POST /auth/logout", () => {
  it("revokes the session and clears the cookie", async () => {
    const { cookie } = await registerUser();
    const res = await request(app).post("/api/v1/auth/logout").set("Cookie", cookie);

    expect(res.status).toBe(204);
    expect(refreshSetCookie(res)).toMatch(/refresh_token=;/);

    const refresh = await request(app).post("/api/v1/auth/refresh").set("Cookie", cookie);
    expect(refresh.status).toBe(401);
  });

  it("succeeds without a cookie", async () => {
    const res = await request(app).post("/api/v1/auth/logout");
    expect(res.status).toBe(204);
  });
});
