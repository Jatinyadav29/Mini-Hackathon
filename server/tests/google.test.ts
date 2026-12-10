import { createHash } from "node:crypto";
import type { Profile } from "passport-google-oauth20";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { env } from "../src/config/env.js";
import { createGoogleStrategy } from "../src/modules/auth/google/google.strategy.js";
import { safeNext } from "../src/modules/auth/google/oauthState.js";
import { UserModel } from "../src/modules/users/user.model.js";
import { useTestDb } from "./helpers/db.js";
import { createOutbox } from "./helpers/mailer.js";

useTestDb();

const CALLBACK_URL = "http://localhost:4000/api/v1/auth/google/callback";

/** What Google's userinfo endpoint answers in the next callback. */
let googleUser: Record<string, unknown>;
/** The token request's params, to check the PKCE verifier. */
let tokenParams: Record<string, string> | null;
let tokenError: Error | null;

const strategy = createGoogleStrategy({
  clientID: "test-client-id",
  clientSecret: "test-client-secret",
  callbackURL: CALLBACK_URL,
});
// Stub the two calls to Google: the code exchange and the userinfo request.
const internals = strategy as unknown as {
  _oauth2: { getOAuthAccessToken: (...args: unknown[]) => void };
  userProfile: (token: string, done: (err: Error | null, profile?: Profile) => void) => void;
};
internals._oauth2.getOAuthAccessToken = (_code, params, callback) => {
  tokenParams = params as Record<string, string>;
  const done = callback as (err: unknown, access?: string, refresh?: string, raw?: object) => void;
  if (tokenError) done({ statusCode: 400, data: tokenError.message });
  else done(null, "google-access-token", undefined, {});
};
internals.userProfile = (_token, done) => {
  done(null, {
    provider: "google",
    id: googleUser.sub as string,
    displayName: googleUser.name as string,
    _json: googleUser,
    _raw: JSON.stringify(googleUser),
  } as unknown as Profile);
};

const app = createApp({
  rateLimit: false,
  mailer: createOutbox().mailer,
  googleStrategy: strategy,
});

beforeEach(() => {
  googleUser = {
    sub: "google-123",
    email: "jo@example.com",
    email_verified: true,
    name: "Jo Bloggs",
    picture: "https://lh3.googleusercontent.com/a/jo",
  };
  tokenParams = null;
  tokenError = null;
});

afterEach(() => {
  vi.restoreAllMocks();
});

function cookiesOf(res: request.Response): string[] {
  return ([] as string[]).concat(res.headers["set-cookie"] ?? []);
}

function cookie(res: request.Response, name: string): string | undefined {
  return cookiesOf(res)
    .find((header) => header.startsWith(`${name}=`))
    ?.split(";")[0];
}

/** `/auth/google`: returns the state cookie and the query of the redirect to Google. */
async function start(next?: string) {
  const res = await request(app)
    .get("/api/v1/auth/google")
    .query(next === undefined ? {} : { next });
  expect(res.status).toBe(302);
  const location = new URL(res.headers.location as string);
  const stateCookie = cookie(res, "oauth_state");
  expect(stateCookie).toBeDefined();
  return { location, params: location.searchParams, stateCookie: stateCookie! };
}

function callback(query: Record<string, string>, stateCookie?: string) {
  const req = request(app).get("/api/v1/auth/google/callback").query(query);
  return stateCookie ? req.set("Cookie", stateCookie) : req;
}

/** The whole round trip, as a browser would make it. */
async function signInWithGoogle(next?: string) {
  const { params, stateCookie } = await start(next);
  return callback({ code: "auth-code", state: params.get("state")! }, stateCookie);
}

function errorOf(res: request.Response) {
  expect(res.status).toBe(303);
  const location = new URL(res.headers.location as string);
  expect(location.origin + location.pathname).toBe(`${env.CLIENT_ORIGIN}/login`);
  return location.searchParams.get("oauth_error");
}

async function refreshWith(refreshCookie: string) {
  return request(app).post("/api/v1/auth/refresh").set("Cookie", refreshCookie);
}

const password = "correct-horse";
async function registerWithPassword(email = "jo@example.com") {
  const res = await request(app)
    .post("/api/v1/auth/register")
    .send({ name: "Password Jo", email, password });
  expect(res.status).toBe(201);
  return cookie(res, "refresh_token")!;
}

const login = (email = "jo@example.com") =>
  request(app).post("/api/v1/auth/login").send({ email, password });

describe("GET /auth/providers", () => {
  it("says Google sign-in is on", async () => {
    const res = await request(app).get("/api/v1/auth/providers");
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ google: true });
  });

  it("says it's off without an OAuth client, and /auth/google sends back to sign-in", async () => {
    const off = createApp({
      rateLimit: false,
      mailer: createOutbox().mailer,
      googleStrategy: null,
    });
    expect((await request(off).get("/api/v1/auth/providers")).body.data).toEqual({ google: false });
    expect(errorOf(await request(off).get("/api/v1/auth/google"))).toBe("unavailable");
    expect(errorOf(await request(off).get("/api/v1/auth/google/callback"))).toBe("unavailable");
  });
});

describe("GET /auth/google", () => {
  it("redirects to Google's consent screen with state and a PKCE challenge", async () => {
    const { location, params, stateCookie } = await start();
    expect(location.origin).toBe("https://accounts.google.com");
    expect(params.get("client_id")).toBe("test-client-id");
    expect(params.get("redirect_uri")).toBe(CALLBACK_URL);
    expect(params.get("response_type")).toBe("code");
    expect(params.get("scope")).toBe("openid email profile");
    expect(params.get("prompt")).toBe("select_account");
    expect(params.get("code_challenge_method")).toBe("S256");
    expect(params.get("code_challenge")).toMatch(/^[\w-]{43}$/);
    expect(params.get("state")).toMatch(/^[\w-]{32}$/);
    // The cookie holds the verifier, not just the state: it must stay httpOnly and short-lived.
    const header = cookiesOf(await request(app).get("/api/v1/auth/google")).find((h) =>
      h.startsWith("oauth_state="),
    )!;
    expect(header).toMatch(/HttpOnly/);
    expect(header).toMatch(/SameSite=Lax/);
    expect(header).toMatch(/Path=\/api\/v1\/auth\/google/);
    expect(header).toMatch(/Max-Age=600/);
    expect(stateCookie).not.toContain(params.get("code_challenge"));
  });

  it("sends the verifier that matches the challenge when exchanging the code", async () => {
    const { params, stateCookie } = await start();
    await callback({ code: "auth-code", state: params.get("state")! }, stateCookie);
    expect(tokenParams?.code_verifier).toBeDefined();
    const challenge = createHash("sha256").update(tokenParams!.code_verifier!).digest("base64url");
    expect(challenge).toBe(params.get("code_challenge"));
    expect(tokenParams?.redirect_uri).toBe(CALLBACK_URL);
  });
});

describe("GET /auth/google/callback", () => {
  it("creates a verified, password-less account and lands on the app signed in", async () => {
    const res = await signInWithGoogle("/squad/abc?tab=pitch");
    expect(res.status).toBe(303);
    expect(res.headers.location).toBe(`${env.CLIENT_ORIGIN}/squad/abc?tab=pitch`);
    // The state cookie is spent, the refresh cookie set: no token travels in the URL.
    expect(cookiesOf(res).find((h) => h.startsWith("oauth_state="))).toMatch(
      /Expires=Thu, 01 Jan 1970/,
    );
    const refreshCookie = cookie(res, "refresh_token")!;
    expect(refreshCookie).toBeDefined();

    const refreshed = await refreshWith(refreshCookie);
    expect(refreshed.status).toBe(200);
    expect(refreshed.body.data.user).toMatchObject({
      name: "Jo Bloggs",
      email: "jo@example.com",
      emailVerified: true,
      avatar: "https://lh3.googleusercontent.com/a/jo",
    });
    expect(refreshed.body.data.user).not.toHaveProperty("googleId");

    const user = await UserModel.findOne({ email: "jo@example.com" }).select("+passwordHash");
    expect(user?.googleId).toBe("google-123");
    expect(user?.passwordHash).toBeUndefined();
    // A Google-only account can't sign in with a password.
    expect((await login()).status).toBe(401);
  });

  it("lands on / by default, and never on another origin", async () => {
    expect((await signInWithGoogle()).headers.location).toBe(`${env.CLIENT_ORIGIN}/`);
    expect((await signInWithGoogle("//evil.example/x")).headers.location).toBe(
      `${env.CLIENT_ORIGIN}/`,
    );
    expect((await signInWithGoogle("https://evil.example")).headers.location).toBe(
      `${env.CLIENT_ORIGIN}/`,
    );
  });

  it("signs a returning user into the same account, found by Google id", async () => {
    await signInWithGoogle();
    googleUser = { ...googleUser, email: "jo.new@example.com", name: "Renamed" };
    const res = await signInWithGoogle();
    const user = (await refreshWith(cookie(res, "refresh_token")!)).body.data.user;
    expect(user).toMatchObject({ email: "jo@example.com", name: "Jo Bloggs" });
    expect(await UserModel.countDocuments()).toBe(1);
  });

  it("links a verified password account with the same email and keeps its password", async () => {
    const oldSession = await registerWithPassword();
    await UserModel.updateOne({ email: "jo@example.com" }, { emailVerified: true });

    const res = await signInWithGoogle();
    const user = (await refreshWith(cookie(res, "refresh_token")!)).body.data.user;
    expect(user).toMatchObject({ name: "Password Jo", email: "jo@example.com" });
    expect(await UserModel.countDocuments()).toBe(1);
    expect((await UserModel.findOne())?.googleId).toBe("google-123");
    expect((await login()).status).toBe(200);
    expect((await refreshWith(oldSession)).status).toBe(200);
  });

  it("takes over an unverified account: drops its password and signs out its sessions", async () => {
    // Someone signed up with Jo's address but never confirmed it (account pre-hijacking).
    const squatterSession = await registerWithPassword();

    const res = await signInWithGoogle();
    expect(res.status).toBe(303);
    const user = (await refreshWith(cookie(res, "refresh_token")!)).body.data.user;
    expect(user).toMatchObject({ email: "jo@example.com", emailVerified: true });
    expect((await login()).status).toBe(401);
    expect((await refreshWith(squatterSession)).status).toBe(401);
  });

  it("looks again when the account changed after it was read: a password confirmed meanwhile stays", async () => {
    await registerWithPassword();
    const stale = await UserModel.findOne({ email: "jo@example.com" });
    await UserModel.updateOne({ email: "jo@example.com" }, { emailVerified: true });
    // The first pass reads the account from before its email was confirmed.
    const findOne = UserModel.findOne.bind(UserModel);
    vi.spyOn(UserModel, "findOne")
      .mockImplementationOnce(findOne)
      .mockImplementationOnce((() => Promise.resolve(stale)) as never);

    const res = await signInWithGoogle();
    expect(res.headers.location).toBe(`${env.CLIENT_ORIGIN}/`);
    expect((await UserModel.findOne())?.googleId).toBe("google-123");
    expect((await login()).status).toBe(200);
  });

  it("refuses a Google account whose email isn't verified", async () => {
    googleUser = { ...googleUser, email_verified: false };
    expect(errorOf(await signInWithGoogle())).toBe("email_unverified");
    expect(await UserModel.countDocuments()).toBe(0);
  });

  it("reads Google's string form of email_verified", async () => {
    googleUser = { ...googleUser, email_verified: "true" };
    expect((await signInWithGoogle()).headers.location).toBe(`${env.CLIENT_ORIGIN}/`);
  });

  it("refuses an email whose account is linked to another Google account", async () => {
    await signInWithGoogle();
    googleUser = { ...googleUser, sub: "google-other" };
    expect(errorOf(await signInWithGoogle())).toBe("account_conflict");
    expect(await UserModel.countDocuments()).toBe(1);
  });

  it("falls back to the email's name part when Google gives no name", async () => {
    googleUser = { ...googleUser, name: undefined, picture: "http://insecure.example/a.png" };
    const res = await signInWithGoogle();
    const user = (await refreshWith(cookie(res, "refresh_token")!)).body.data.user;
    expect(user).toMatchObject({ name: "jo", avatar: "" });
  });

  it("rejects a callback with the wrong state, or without the cookie, before calling Google", async () => {
    const { params, stateCookie } = await start();
    expect(errorOf(await callback({ code: "c", state: "forged" }, stateCookie))).toBe("failed");
    expect(errorOf(await callback({ code: "c", state: params.get("state")! }))).toBe("failed");
    expect(tokenParams).toBeNull();
  });

  it("spends the state: replaying the callback fails", async () => {
    const { params, stateCookie } = await start();
    const query = { code: "auth-code", state: params.get("state")! };
    expect((await callback(query, stateCookie)).headers.location).toBe(`${env.CLIENT_ORIGIN}/`);
    // The browser drops the cookie; a replay with a different one fails too.
    const other = await start();
    expect(errorOf(await callback(query, other.stateCookie))).toBe("failed");
  });

  it("reports a cancelled consent screen", async () => {
    const res = await callback({ error: "access_denied", state: "x" });
    expect(errorOf(res)).toBe("cancelled");
  });

  it("reports a failed code exchange", async () => {
    tokenError = new Error("invalid_grant");
    expect(errorOf(await signInWithGoogle())).toBe("failed");
    expect(await UserModel.countDocuments()).toBe(0);
  });
});

describe("safeNext", () => {
  it.each([
    ["/draft", "/draft"],
    ["/squad/1?x=2#y", "/squad/1?x=2#y"],
    ["", "/"],
    ["draft", "/"],
    ["//evil.example", "/"],
    ["/\\evil.example", "/"],
    ["https://evil.example", "/"],
    ["/a\nb", "/"],
    [`/${"x".repeat(250)}`, "/"],
    [["/a"], "/"],
    [undefined, "/"],
  ])("%j → %j", (input, expected) => {
    expect(safeNext(input)).toBe(expected);
  });
});
