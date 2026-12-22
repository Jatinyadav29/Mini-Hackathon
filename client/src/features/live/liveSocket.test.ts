import { QueryClient } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";
import { sessionQueryKey } from "@/features/auth/api/session";
import { getAccessToken, setAccessToken } from "@/lib/api";
import { createLiveSocket } from "./liveSocket";

const refresh = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api", async (load) => ({
  ...(await load<typeof import("@/lib/api")>()),
  refreshSession: refresh,
}));

afterEach(() => {
  refresh.mockReset();
  setAccessToken(null);
});

function setup() {
  const client = new QueryClient();
  client.setQueryData(sessionQueryKey, { id: "alice" });
  setAccessToken("old");
  const notice = vi.fn();
  const { connection, dispose } = createLiveSocket("https://example.org", "alice", client, notice);
  const connect = vi.spyOn(connection, "connect").mockReturnThis();
  const auth = vi.fn();
  if (typeof connection.auth !== "function") throw new Error("Expected dynamic socket auth");
  connection.auth(auth);
  expect(auth).toHaveBeenCalledWith({ token: "old", userId: "alice" });
  const reject = () =>
    connection
      .listeners("connect_error")
      .forEach((listener) => listener(new Error("Authentication required")));
  return { connect, reject, notice, dispose, client };
}

it("stops retrying after a second rejection", async () => {
  const { connect, reject, notice, dispose } = setup();
  refresh.mockResolvedValue({ user: { id: "alice" } });
  reject();
  await Promise.resolve();
  reject();
  expect(connect).toHaveBeenCalledTimes(1);
  expect(refresh).toHaveBeenCalledTimes(1);
  expect(notice).toHaveBeenCalledWith(expect.stringContaining("Reload"));
  dispose();
});

it("reconnects with an already rotated token without refreshing", () => {
  const { connect, reject, dispose } = setup();
  setAccessToken("new");
  reject();
  expect(connect).toHaveBeenCalledTimes(1);
  expect(refresh).not.toHaveBeenCalled();
  dispose();
});

it("clears stale account state if the refresh cookie belongs to another user", async () => {
  const { connect, reject, dispose, client } = setup();
  refresh.mockResolvedValue({ user: { id: "bob" } });
  reject();
  await Promise.resolve();
  expect(connect).not.toHaveBeenCalled();
  expect(client.getQueryData(sessionQueryKey)).toBeNull();
  expect(getAccessToken()).toBeNull();
  dispose();
});

it("does not revive a disposed socket after a pending refresh", async () => {
  const { connect, reject, dispose } = setup();
  refresh.mockResolvedValue({ user: { id: "alice" } });
  reject();
  dispose();
  await Promise.resolve();
  expect(connect).not.toHaveBeenCalled();
});
