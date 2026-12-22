import { randomBytes } from "node:crypto";
import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { z } from "zod";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { verifyAccessToken } from "../modules/auth/accessToken.js";
import { UserModel } from "../modules/users/user.model.js";
import { deal, Room } from "./room.js";

const command = z.discriminatedUnion("type", [
  z.object({ type: z.literal("create") }),
  z.object({ type: z.literal("join"), code: z.string().regex(/^[A-F0-9]{8}$/) }),
  z.object({ type: z.literal("start") }),
  z.object({ type: z.literal("leave") }),
  z.object({
    type: z.literal("pick"),
    code: z.string(),
    turn: z.number().int(),
    player: z.string(),
  }),
]);

export function attachLive(server: HttpServer, turnMs = 30_000) {
  const io = new Server(server, { cors: { origin: env.CLIENT_ORIGIN }, maxHttpBufferSize: 4096 });
  const live = io.of("/live");
  const rooms = new Map<string, Room>();
  const seats = new Map<string, Room>();
  const grace = new Map<string, NodeJS.Timeout>();
  const online = (id: string) => live.adapter.rooms.has(id);
  function broadcast(room: Room) {
    const snapshot = room.snapshot(online);
    for (const member of room.members) live.to(member.id).emit("state", snapshot);
  }
  function remove(room: Room, id: string) {
    seats.delete(id);
    room.members = room.members.filter((m) => m.id !== id);
    live.to(id).emit("state", null);
    if (room.members.length) broadcast(room);
    else {
      clearTimeout(room.timer);
      rooms.delete(room.code);
    }
  }
  function expire(room: Room) {
    rooms.delete(room.code);
    for (const { id } of room.members) {
      seats.delete(id);
      live.to(id).emit("state", null);
      live.to(id).emit("notice", "Room expired.");
    }
  }
  function advance(room: Room) {
    clearTimeout(room.timer);
    if (room.phase === "finished") {
      room.timer = setTimeout(() => expire(room), 15 * 60_000);
    } else {
      room.deadline = Date.now() + turnMs;
      room.timer = setTimeout(() => {
        room.pick(0, true);
        advance(room);
      }, turnMs);
    }
    broadcast(room);
  }

  live.use(async (socket, next) => {
    const { token, userId } = socket.handshake.auth ?? {};
    let claims;
    try {
      claims = verifyAccessToken(z.string().parse(token));
    } catch {
      return next(new Error("Authentication required"));
    }
    const { userId: id, expires } = claims;
    if (userId !== undefined && userId !== id) return next(new Error("Session changed"));
    try {
      const user = await UserModel.findById(id).select("name");
      if (!user || expires <= Date.now()) return next(new Error("Authentication required"));
      socket.data = { id, name: user.name, expires };
      next();
    } catch {
      next(new Error("Live server unavailable"));
    }
  });
  live.on("connection", (socket) => {
    const { id, name, expires }: { id: string; name: string; expires: number } = socket.data;
    socket.join(id);
    const expiry = setTimeout(() => socket.disconnect(), expires - Date.now());
    clearTimeout(grace.get(id));
    grace.delete(id);
    const existing = seats.get(id);
    if (existing) broadcast(existing);
    else socket.emit("state", null);
    socket.on("disconnect", () => {
      clearTimeout(expiry);
      const room = seats.get(id);
      if (!room || online(id)) return;
      broadcast(room);
      if (room.phase === "lobby" || room.phase === "starting") {
        grace.set(
          id,
          setTimeout(() => {
            grace.delete(id);
            if (seats.get(id) === room && room.phase === "lobby" && !online(id)) remove(room, id);
          }, 60_000),
        );
      }
    });
    const warn = (message: string) => {
      socket.emit("notice", message);
    };
    let windowStart = Date.now(),
      count = 0;
    socket.on("command", async (raw: unknown) => {
      if (Date.now() >= expires) {
        socket.disconnect();
        return;
      }
      if (Date.now() - windowStart >= 1000) {
        windowStart = Date.now();
        count = 0;
      }
      if (++count > 12) return warn("Slow down and try again.");
      const parsed = command.safeParse(raw);
      if (!parsed.success) return warn("Check your room code or selection.");
      const action = parsed.data;
      const room = seats.get(id);
      if (action.type === "create" || action.type === "join") {
        if (room) return warn("Leave your current room first.");
        let target: Room | undefined;
        if (action.type === "create") {
          let code = randomBytes(4).toString("hex").toUpperCase();
          while (rooms.has(code)) code = randomBytes(4).toString("hex").toUpperCase();
          target = new Room(code);
          rooms.set(code, target);
          const created = target;
          target.timer = setTimeout(() => expire(created), 15 * 60_000);
        } else target = rooms.get(action.code);
        if (!target || target.phase !== "lobby" || target.members.length >= 4)
          return warn("Room unavailable or full.");
        target.members.push({ id, name, picks: [] });
        seats.set(id, target);
        broadcast(target);
        return;
      }
      if (!room) return warn("Join a room first.");
      if (action.type === "leave") {
        if (room.phase !== "lobby" && room.phase !== "finished")
          return warn("The draft is underway.");
        remove(room, id);
        return;
      }
      if (action.type === "start") {
        if (
          room.phase !== "lobby" ||
          room.members[0]?.id !== id ||
          room.members.length < 2 ||
          room.members.some((m) => !online(m.id))
        )
          return warn("The host needs 2–4 connected managers to start.");
        room.phase = "starting";
        broadcast(room);
        try {
          const packs = await deal();
          if (rooms.get(room.code) !== room) return;
          room.packs = packs;
          room.phase = "playing";
          advance(room);
        } catch (error) {
          if (rooms.get(room.code) !== room) return;
          logger.error({ err: error }, "live draft deal failed");
          room.phase = "lobby";
          broadcast(room);
          warn("Could not deal the packs. Check the player pool and try again.");
        }
        return;
      }
      if (
        room.code !== action.code ||
        room.phase !== "playing" ||
        room.turn !== action.turn ||
        room.current.id !== id ||
        Date.now() >= room.deadline
      )
        return warn("That turn is no longer available.");
      const index = room.pack.findIndex((card) => card.id === action.player);
      if (index < 0) return warn("Choose a player from this pack.");
      room.pick(index, false);
      advance(room);
    });
  });
  return () => {
    io.disconnectSockets(true);
    for (const socket of live.sockets.values()) socket.disconnect(true);
    for (const room of rooms.values()) clearTimeout(room.timer);
    for (const timer of grace.values()) clearTimeout(timer);
    rooms.clear();
    seats.clear();
  };
}
