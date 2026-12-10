import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { env } from "../src/config/env.js";
import { EmailTokenModel } from "../src/modules/auth/emailToken.model.js";
import { UserModel } from "../src/modules/users/user.model.js";
import { useTestDb } from "./helpers/db.js";
import { createOutbox, tokenOf } from "./helpers/mailer.js";

useTestDb();
const outbox = createOutbox();
const app = createApp({ rateLimit: false, mailer: outbox.mailer });

const credentials = { name: "Jo Bloggs", email: "jo@example.com", password: "correct-horse" };

beforeEach(() => {
  outbox.clear();
  outbox.fail(false);
});

/** Background sends (sign-up, forgot password) finish shortly after the response. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 150));

function refreshCookieOf(res: request.Response): string {
  const headers = ([] as string[]).concat(res.headers["set-cookie"] ?? []);
  const header = headers.find((h) => h.startsWith("refresh_token="));
  if (!header) throw new Error("no refresh cookie set");
  return header.split(";")[0]!;
}

async function registerUser(body = credentials) {
  const res = await request(app).post("/api/v1/auth/register").send(body);
  expect(res.status).toBe(201);
  await vi.waitFor(() => expect(outbox.sent.length).toBeGreaterThan(0));
  return { accessToken: res.body.data.accessToken as string, cookie: refreshCookieOf(res) };
}

/** Lets the next email of each kind skip the one-a-minute cooldown. */
async function expireCooldown() {
  // Straight to the collection: Mongoose won't let an update touch `createdAt`.
  await EmailTokenModel.collection.updateMany(
    {},
    { $set: { createdAt: new Date(Date.now() - 2 * 60 * 1000) } },
  );
}

const verify = (token: string) => request(app).post("/api/v1/auth/verify-email").send({ token });
const forgot = (email: string) => request(app).post("/api/v1/auth/forgot-password").send({ email });
const reset = (token: string, password = "brand-new-pass") =>
  request(app).post("/api/v1/auth/reset-password").send({ token, password });
const resend = (accessToken?: string) => {
  const req = request(app).post("/api/v1/auth/resend-verification");
  return accessToken ? req.set("Authorization", `Bearer ${accessToken}`) : req;
};

describe("verification email on sign-up", () => {
  it("sends a confirm link to the web app, with the name escaped in the HTML", async () => {
    await registerUser({ ...credentials, name: "<b>Jo</b>" });

    expect(outbox.sent).toHaveLength(1);
    const [mail] = outbox.sent;
    expect(mail!.to).toBe("jo@example.com");
    expect(mail!.subject).toMatch(/confirm your email/i);
    expect(mail!.text).toContain(`${env.CLIENT_ORIGIN}/verify-email?token=`);
    expect(mail!.html).toContain("&lt;b&gt;Jo&lt;/b&gt;");
    expect(mail!.html).not.toContain("<b>Jo</b>");

    // Only the hash is stored.
    const stored = await EmailTokenModel.findOne();
    expect(stored?.purpose).toBe("verify-email");
    expect(stored?.tokenHash).not.toBe(tokenOf(mail!));
  });

  it("still signs up when the email can't be sent", async () => {
    outbox.fail();
    const res = await request(app).post("/api/v1/auth/register").send(credentials);
    expect(res.status).toBe(201);
    expect(res.body.data.user.emailVerified).toBe(false);
  });
});

describe("POST /auth/verify-email", () => {
  it("marks the email verified, once", async () => {
    const { accessToken } = await registerUser();
    const token = tokenOf(outbox.sent[0]!);

    expect((await verify(token)).status).toBe(204);
    const me = await request(app)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${accessToken}`);
    expect(me.body.data.user.emailVerified).toBe(true);

    const again = await verify(token);
    expect(again.status).toBe(400);
    expect(again.body.error.code).toBe("EMAIL_TOKEN_INVALID");
  });

  it("rejects an expired link and a malformed token", async () => {
    await registerUser();
    await EmailTokenModel.updateMany({}, { expiresAt: new Date(Date.now() - 1000) });

    const expired = await verify(tokenOf(outbox.sent[0]!));
    expect(expired.status).toBe(400);
    expect(expired.body.error.code).toBe("EMAIL_TOKEN_INVALID");

    const malformed = await verify("not-a-token");
    expect(malformed.status).toBe(400);
    expect(malformed.body.error.code).toBe("VALIDATION_ERROR");
  });
});

describe("POST /auth/resend-verification", () => {
  it("needs a signed-in user", async () => {
    expect((await resend()).status).toBe(401);
  });

  it("sends a new link that replaces the old one, at most once a minute", async () => {
    const { accessToken } = await registerUser();
    const first = tokenOf(outbox.sent[0]!);

    // Within the cooldown: accepted, but nothing is sent.
    expect((await resend(accessToken)).status).toBe(204);
    expect(outbox.sent).toHaveLength(1);

    await expireCooldown();
    expect((await resend(accessToken)).status).toBe(204);
    expect(outbox.sent).toHaveLength(2);

    expect((await verify(first)).status).toBe(400);
    expect((await verify(tokenOf(outbox.sent[1]!))).status).toBe(204);
  });

  it("refuses once verified, and reports a mail outage", async () => {
    const { accessToken } = await registerUser();
    await expireCooldown();
    outbox.fail();
    const down = await resend(accessToken);
    expect(down.status).toBe(503);
    expect(down.body.error.code).toBe("MAIL_UNAVAILABLE");

    await UserModel.updateOne({}, { emailVerified: true });
    const verified = await resend(accessToken);
    expect(verified.status).toBe(409);
    expect(verified.body.error.code).toBe("EMAIL_ALREADY_VERIFIED");
  });
});

describe("POST /auth/forgot-password", () => {
  it("answers 202 for an unknown email and sends nothing", async () => {
    const res = await forgot("nobody@example.com");
    expect(res.status).toBe(202);
    await settle();
    expect(outbox.sent).toHaveLength(0);
    expect(await EmailTokenModel.countDocuments()).toBe(0);
  });

  it("sends a reset link to a known email (any case), at most once a minute", async () => {
    await registerUser();
    outbox.clear();

    expect((await forgot("JO@Example.com")).status).toBe(202);
    await vi.waitFor(() => expect(outbox.sent).toHaveLength(1));
    const [mail] = outbox.sent;
    expect(mail!.subject).toMatch(/reset your/i);
    expect(mail!.text).toContain(`${env.CLIENT_ORIGIN}/reset-password?token=`);

    expect((await forgot("jo@example.com")).status).toBe(202);
    await settle();
    expect(outbox.sent).toHaveLength(1);
  });

  it("validates the email", async () => {
    const res = await forgot("nope");
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });
});

describe("POST /auth/reset-password", () => {
  async function resetToken() {
    const session = await registerUser();
    outbox.clear();
    await forgot(credentials.email);
    await vi.waitFor(() => expect(outbox.sent).toHaveLength(1));
    return { ...session, token: tokenOf(outbox.sent[0]!) };
  }

  it("sets the password, signs in, verifies the email and ends every other session", async () => {
    const { token, cookie: oldCookie } = await resetToken();

    const res = await reset(token);
    expect(res.status).toBe(200);
    expect(res.body.data.user).toMatchObject({ email: "jo@example.com", emailVerified: true });
    expect(res.body.data.accessToken).toEqual(expect.any(String));
    const newCookie = refreshCookieOf(res);

    const login = (password: string) =>
      request(app).post("/api/v1/auth/login").send({ email: credentials.email, password });
    expect((await login(credentials.password)).status).toBe(401);
    expect((await login("brand-new-pass")).status).toBe(200);

    const oldRefresh = await request(app).post("/api/v1/auth/refresh").set("Cookie", oldCookie);
    expect(oldRefresh.status).toBe(401);
    const newRefresh = await request(app).post("/api/v1/auth/refresh").set("Cookie", newCookie);
    expect(newRefresh.status).toBe(200);

    // Single use, and the sign-up's verify link is gone too.
    expect((await reset(token)).status).toBe(400);
    expect(await EmailTokenModel.countDocuments()).toBe(0);
  });

  it("rejects a short password, an unknown token and an expired link", async () => {
    const { token } = await resetToken();

    const short = await reset(token, "short");
    expect(short.status).toBe(400);
    expect(short.body.error.details[0].path).toBe("body.password");

    const unknown = await reset("A".repeat(43));
    expect(unknown.status).toBe(400);
    expect(unknown.body.error.code).toBe("EMAIL_TOKEN_INVALID");

    await EmailTokenModel.updateMany({}, { expiresAt: new Date(Date.now() - 1000) });
    const expired = await reset(token);
    expect(expired.status).toBe(400);
    expect(expired.body.error.code).toBe("EMAIL_TOKEN_INVALID");
  });

  it("does not accept a verify-email token", async () => {
    await registerUser();
    const verifyToken = tokenOf(outbox.sent[0]!);
    const res = await reset(verifyToken);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("EMAIL_TOKEN_INVALID");
    // ...and it still works for what it is for.
    expect((await verify(verifyToken)).status).toBe(204);
  });

  it("lets a Google-only account (no password) set one", async () => {
    await UserModel.create({ name: "G User", email: "g@example.com", googleId: "g-123" });
    await forgot("g@example.com");
    await vi.waitFor(() => expect(outbox.sent).toHaveLength(1));

    expect((await reset(tokenOf(outbox.sent[0]!))).status).toBe(200);
    const login = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "g@example.com", password: "brand-new-pass" });
    expect(login.status).toBe(200);
  });
});

describe("rate limits", () => {
  it("allows 5 forgot-password requests per hour per IP", async () => {
    const limited = createApp({ mailer: createOutbox().mailer });
    for (let i = 0; i < 5; i++) {
      const res = await request(limited)
        .post("/api/v1/auth/forgot-password")
        .send({ email: "x@example.com" });
      expect(res.status).toBe(202);
    }
    const res = await request(limited)
      .post("/api/v1/auth/forgot-password")
      .send({ email: "x@example.com" });
    expect(res.status).toBe(429);
  });
});
