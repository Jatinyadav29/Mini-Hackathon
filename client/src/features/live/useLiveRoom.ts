import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";
import { API_URL } from "@/lib/api";
import { createLiveSocket } from "./liveSocket";
import type { Player } from "@/types";

export interface Snapshot {
  code: string;
  phase: "lobby" | "starting" | "playing" | "finished";
  members: {
    id: string;
    name: string;
    online: boolean;
    picks: { slotId: string; player: Player; automatic: boolean }[];
  }[];
  turn: number;
  cards: Player[];
  active: string | null;
  position: string | null;
  remaining: number;
}
export type Command =
  | { type: "create" | "start" | "leave" }
  | { type: "join"; code: string }
  | { type: "pick"; turn: number; code: string; player: string };

export function useLiveRoom(userId: string) {
  const client = useQueryClient();
  const { data: room } = useQuery<(Snapshot & { deadline: number }) | null>({
    queryKey: ["live", userId],
    enabled: false,
    gcTime: 0,
  });
  const socket = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const origin = import.meta.env.VITE_SOCKET_URL || new URL(API_URL, window.location.href).origin;
    const { connection, dispose } = createLiveSocket(origin, userId, client, setNotice);
    socket.current = connection;
    connection.on("disconnect", () => setConnected(false));
    connection.on("notice", setNotice);
    connection.on("state", (state: Snapshot | null) => {
      client.setQueryData(
        ["live", userId],
        state && { ...state, deadline: Date.now() + state.remaining },
      );
      setConnected(true);
      setNotice("");
    });
    connection.connect();
    return () => {
      socket.current = null;
      dispose();
    };
  }, [client, userId]);
  function send(command: Command) {
    if (socket.current?.connected) socket.current.emit("command", command);
  }
  return { room, connected, notice, send };
}
