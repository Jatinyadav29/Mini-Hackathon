import { createServer } from "node:http";
import { io, type Socket } from "socket.io-client";
import { it, expect } from "vitest";
import { signAccessToken } from "../src/modules/auth/accessToken.js";
import { POSITIONS } from "../src/modules/players/player.constants.js";
import { PlayerModel } from "../src/modules/players/player.model.js";
import { UserModel } from "../src/modules/users/user.model.js";
import { attachLive } from "../src/sockets/live.js";
import { useTestDb } from "./helpers/db.js";

useTestDb();

interface State {
  code: string;
  phase: string;
  turn: number;
  active: string;
  cards: { id: string }[];
  members: {
    id: string;
    online: boolean;
    picks: { automatic: boolean; player: { id: string } }[];
  }[];
}
function next(socket: Socket, accept: (state: State) => boolean) {
  return new Promise<State>((resolve) => {
    function receive(state: State | null) {
      if (state && accept(state)) {
        socket.off("state", receive);
        resolve(state);
      }
    }
    socket.on("state", receive);
  });
}

it("rejects a refreshed token belonging to another account before joining a room", async () => {
  const user = await UserModel.create({ name: "Alice", email: "alice@example.com" });
  const server = createServer();
  const stop = attachLive(server);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error();
  const socket = io(`http://127.0.0.1:${address.port}/live`, {
    auth: { token: signAccessToken(user._id.toString()), userId: "previous-account" },
    transports: ["websocket"],
  });
  try {
    const error = await new Promise<Error>((resolve) => socket.once("connect_error", resolve));
    expect(error.message).toBe("Session changed");
  } finally {
    socket.disconnect();
    stop();
    server.close();
  }
});

it("authenticates, restores a seat and snakes to two complete unique XIs", async () => {
  const stats = { pac: 80, sho: 80, pas: 80, dri: 80, def: 80, phy: 80 };
  await PlayerModel.insertMany(
    POSITIONS.flatMap((position, p) =>
      Array.from({ length: 20 }, (_, i) => ({
        slug: `${position.toLowerCase()}-${i}`,
        name: `${position} Player ${i}`,
        nation: ["France", "Spain"][i % 2],
        nationCode: ["fr", "es"][i % 2],
        league: "Test League",
        club: `Club ${p}`,
        positions: [position],
        rating: 72 + ((i * 7 + p) % 22),
        stats,
        price: 10,
        imageUrl: "https://example.com/p.png",
      })),
    ),
  );
  const [a, b] = await Promise.all(
    ["Alice", "Bob"].map((name) => UserModel.create({ name, email: name + "@example.com" })),
  );
  const server = createServer();
  const stop = attachLive(server, 120);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error();
  const connect = (token: string) =>
    io("http://127.0.0.1:" + address.port + "/live", {
      auth: { token },
      transports: ["websocket"],
      forceNew: true,
    });
  const alice = connect(signAccessToken(a!.id as string)),
    bob = connect(signAccessToken(b!.id as string)),
    bad = connect("invalid");
  try {
    await new Promise<void>((resolve) => bad.once("connect_error", () => resolve()));
    alice.emit("command", { type: "create" });
    const { code } = await next(alice, () => true);
    bob.emit("command", { type: "join", code });
    await next(alice, (s) => s.members.length === 2);
    const rejected = () => new Promise<string>((resolve) => bob.once("notice", resolve));
    bob.emit("command", { type: "start" });
    expect(await rejected()).toContain("host");
    alice.emit("command", { type: "start" });
    const first = await next(alice, (s) => s.phase === "playing");
    expect(first.active).toBe(a!.id);
    const pick = { type: "pick", code, turn: 0, player: first.cards[1]!.id };
    bob.emit("command", pick);
    expect(await rejected()).toContain("turn");
    alice.emit("command", pick);
    const second = await next(alice, (s) => s.turn === 1);
    expect(second.active).toBe(b!.id);
    expect(second.cards).toHaveLength(5);
    expect(second.cards).not.toContainEqual(first.cards[1]);
    bob.disconnect();
    await next(alice, (s) => !s.members[1]!.online);
    bob.connect();
    const resumed = await next(bob, (s) => s.turn >= 1);
    expect(resumed.members[0]!.picks[0]?.player.id).toBe(pick.player);
    const third = await next(alice, (s) => s.turn === 2);
    expect(third.active).toBe(b!.id);
    expect(third.members[1]!.picks[0]?.automatic).toBe(true);
    bob.emit("command", { ...pick, turn: 1, player: third.cards[0]!.id });
    expect(await rejected()).toContain("turn");
    const end = await next(alice, (s) => s.phase === "finished");
    expect(end.members.map((m) => m.picks.length)).toEqual([11, 11]);
    expect(new Set(end.members.flatMap((m) => m.picks.map((p) => p.player.id))).size).toBe(22);
  } finally {
    alice.disconnect();
    bob.disconnect();
    bad.disconnect();
    stop();
    server.close();
  }
}, 10000);
