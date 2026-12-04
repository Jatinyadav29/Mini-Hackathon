import {
  AxiosError,
  AxiosHeaders,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getAccessToken, setAccessToken } from "./accessToken";
import { api, onSessionExpired, refreshSession } from "./client";

type Reply = { status: number; data?: unknown } | "network-error";
type Handler = (config: InternalAxiosRequestConfig) => Reply | Promise<Reply>;

const sent: { url?: string; auth: string | null }[] = [];
const user = { id: "u1", name: "Ada" };

/** Fake transport: records every request and answers with `handler`, like axios' own adapters. */
function serve(handler: Handler) {
  const adapter: AxiosAdapter = async (config) => {
    const auth = config.headers.get("Authorization");
    sent.push({ url: config.url, auth: typeof auth === "string" ? auth : null });
    const reply = await handler(config);
    if (reply === "network-error") throw new AxiosError("Network Error", "ERR_NETWORK", config);
    const response: AxiosResponse = {
      status: reply.status,
      data: reply.data,
      statusText: "",
      headers: new AxiosHeaders(),
      config,
    };
    if (reply.status >= 400) {
      throw new AxiosError("failed", "ERR_BAD_REQUEST", config, null, response);
    }
    return response;
  };
  api.defaults.adapter = adapter;
}

const unauthorized = (code = "TOKEN_EXPIRED"): Reply => ({
  status: 401,
  data: { error: { code, message: "no" } },
});
const session = (accessToken: string): Reply => ({
  status: 200,
  data: { data: { user, accessToken } },
});

/** `/squads/me` accepts only `token`; `/auth/refresh` answers with `refresh` (a new token by default). */
function server({
  token = "new",
  refresh = session("new") as Reply | (() => Reply),
} = {}): Handler {
  return (config) => {
    if (config.url === "/auth/refresh") return typeof refresh === "function" ? refresh() : refresh;
    if (config.headers.get("Authorization") === `Bearer ${token}`)
      return { status: 200, data: { data: "ok" } };
    return unauthorized();
  };
}

const refreshCalls = () => sent.filter((r) => r.url === "/auth/refresh").length;

beforeEach(() => {
  sent.length = 0;
  setAccessToken(null);
});
afterEach(() => vi.restoreAllMocks());

describe("api", () => {
  it("sends the access token when there is one", async () => {
    serve(() => ({ status: 200 }));
    await api.get("/players");
    setAccessToken("abc");
    await api.get("/players");

    expect(sent.map((r) => r.auth)).toEqual([null, "Bearer abc"]);
  });

  it("refreshes once on a 401 and retries with the new token", async () => {
    setAccessToken("old");
    serve(server());

    const res = await api.get("/squads/me");

    expect(res.data).toEqual({ data: "ok" });
    expect(getAccessToken()).toBe("new");
    expect(sent.map((r) => `${r.url} ${r.auth}`)).toEqual([
      "/squads/me Bearer old",
      "/auth/refresh Bearer old",
      "/squads/me Bearer new",
    ]);
  });

  it("shares one refresh between concurrent 401s", async () => {
    setAccessToken("old");
    serve(server());

    const results = await Promise.all([
      api.get("/squads/me"),
      api.get("/squads/me"),
      api.get("/squads/me"),
    ]);

    expect(results.map((r) => r.data.data)).toEqual(["ok", "ok", "ok"]);
    expect(refreshCalls()).toBe(1);
  });

  it("holds requests made during a refresh until the new token arrives", async () => {
    let finish!: () => void;
    const gate = new Promise<void>((resolve) => (finish = resolve));
    serve(server());
    const original = api.defaults.adapter as AxiosAdapter;
    api.defaults.adapter = async (config) => {
      if (config.url === "/auth/refresh") await gate;
      return original(config);
    };

    const restoring = refreshSession();
    const request = api.get("/squads/me");
    finish();
    await restoring;

    expect((await request).data.data).toBe("ok");
    expect(sent.map((r) => `${r.url} ${r.auth}`)).toEqual([
      "/auth/refresh null",
      "/squads/me Bearer new",
    ]);
  });

  it("resends without refreshing when another request already refreshed", async () => {
    setAccessToken("old");
    serve((config) => {
      if (config.headers.get("Authorization") === "Bearer old") {
        setAccessToken("new"); // a refresh finished while this request was in flight
        return unauthorized();
      }
      return server()(config);
    });

    expect((await api.get("/squads/me")).data.data).toBe("ok");
    expect(refreshCalls()).toBe(0);
  });

  it("ends the session when the refresh is refused", async () => {
    const expired = vi.fn();
    const unsubscribe = onSessionExpired(expired);
    setAccessToken("old");
    serve(server({ refresh: unauthorized("REFRESH_TOKEN_INVALID") }));

    const error = await api.get("/squads/me").catch((e: AxiosError) => e);

    expect(error).toBeInstanceOf(AxiosError);
    expect((error as AxiosError).config?.url).toBe("/squads/me"); // the caller sees its own 401
    expect(getAccessToken()).toBeNull();
    expect(expired).toHaveBeenCalledTimes(1);
    unsubscribe();
  });

  it("keeps the session when the refresh fails for another reason", async () => {
    const expired = vi.fn();
    const unsubscribe = onSessionExpired(expired);
    setAccessToken("old");
    serve(server({ refresh: "network-error" }));

    await expect(api.get("/squads/me")).rejects.toMatchObject({ response: { status: 401 } });
    expect(getAccessToken()).toBe("old");
    expect(expired).not.toHaveBeenCalled();
    unsubscribe();
  });

  it("retries only once", async () => {
    setAccessToken("old");
    serve(server({ token: "never" }));

    await expect(api.get("/squads/me")).rejects.toMatchObject({ response: { status: 401 } });
    expect(refreshCalls()).toBe(1);
    expect(sent.filter((r) => r.url === "/squads/me")).toHaveLength(2);
  });

  it("does not refresh for signed-out requests or auth calls", async () => {
    serve(() => unauthorized("INVALID_CREDENTIALS"));
    await expect(api.get("/squads/me")).rejects.toBeInstanceOf(AxiosError);

    setAccessToken("old");
    await expect(api.post("/auth/login", {})).rejects.toBeInstanceOf(AxiosError);
    await expect(api.post("/auth/logout")).rejects.toBeInstanceOf(AxiosError);

    expect(refreshCalls()).toBe(0);
  });

  it("refreshSession stores the token and returns the session", async () => {
    serve(server());
    await expect(refreshSession()).resolves.toEqual({ user, accessToken: "new" });
    expect(getAccessToken()).toBe("new");
  });
});
