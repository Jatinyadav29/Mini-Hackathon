import { QueryClient } from "@tanstack/react-query";
import { AxiosError, AxiosHeaders, type AxiosAdapter, type AxiosResponse } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api, getAccessToken, setAccessToken } from "@/lib/api";
import { endSession, initAuth, loadSession, sessionQueryKey, startSession } from "./session";

const user = { id: "u1", name: "Ada" };

/** Answers `url` → [status, body]; anything else is a network error. */
function serve(routes: Record<string, [number, unknown]>) {
  const adapter: AxiosAdapter = async (config) => {
    const route = routes[config.url ?? ""];
    if (!route) throw new AxiosError("Network Error", "ERR_NETWORK", config);
    const [status, data] = route;
    const response: AxiosResponse = {
      status,
      data,
      statusText: "",
      headers: new AxiosHeaders(),
      config,
    };
    if (status >= 400) throw new AxiosError("failed", "ERR_BAD_REQUEST", config, null, response);
    return response;
  };
  api.defaults.adapter = adapter;
}

const denied: [number, unknown] = [
  401,
  { error: { code: "REFRESH_TOKEN_INVALID", message: "no" } },
];

beforeEach(() => setAccessToken(null));

describe("loadSession", () => {
  it("restores from the refresh cookie after a reload", async () => {
    serve({ "/auth/refresh": [200, { data: { user, accessToken: "t" } }] });
    await expect(loadSession()).resolves.toEqual(user);
    expect(getAccessToken()).toBe("t");
  });

  it("asks /auth/me when a token is already in memory", async () => {
    setAccessToken("t");
    serve({ "/auth/me": [200, { data: { user } }] });
    await expect(loadSession()).resolves.toEqual(user);
  });

  it("is null when there is no session, and throws when the API is unreachable", async () => {
    serve({ "/auth/refresh": denied });
    await expect(loadSession()).resolves.toBeNull();

    serve({});
    await expect(loadSession()).rejects.toMatchObject({ code: "ERR_NETWORK" });
  });
});

describe("startSession / endSession", () => {
  it("sets and clears the token, the user and other cached data", () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(["squads", "me"], ["s1"]);

    startSession(queryClient, { user: user as never, accessToken: "t" });
    expect(getAccessToken()).toBe("t");
    expect(queryClient.getQueryData(sessionQueryKey)).toEqual(user);

    endSession(queryClient);
    expect(getAccessToken()).toBeNull();
    expect(queryClient.getQueryData(sessionQueryKey)).toBeNull();
    expect(queryClient.getQueryData(["squads", "me"])).toBeUndefined();
  });
});

describe("initAuth", () => {
  it("removes v1's localStorage accounts and signs out when a refresh is refused", async () => {
    const storage = new Map([
      ["registeredUsers", "[]"],
      ["currentUser", "{}"],
      ["savedSquads", "[]"],
    ]);
    vi.stubGlobal("localStorage", { removeItem: (key: string) => storage.delete(key) });
    const queryClient = new QueryClient();
    initAuth(queryClient);
    expect([...storage.keys()]).toEqual(["savedSquads"]);

    setAccessToken("old");
    queryClient.setQueryData(sessionQueryKey, user);
    serve({
      "/squads/me": [401, { error: { code: "TOKEN_EXPIRED", message: "no" } }],
      "/auth/refresh": denied,
    });
    await expect(api.get("/squads/me")).rejects.toBeInstanceOf(AxiosError);

    expect(queryClient.getQueryData(sessionQueryKey)).toBeNull();
    vi.unstubAllGlobals();
  });
});
