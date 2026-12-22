import type { QueryClient } from "@tanstack/react-query";
import { io } from "socket.io-client";
import { endSession } from "@/features/auth/api/session";
import { getAccessToken, refreshSession } from "@/lib/api";

export function createLiveSocket(
  origin: string,
  userId: string,
  client: QueryClient,
  notice: (message: string) => void,
) {
  let disposed = false;
  let sent: string | null = null;
  let retried = false;
  const socket = io(new URL("/live", origin).href, {
    autoConnect: false,
    auth: (done) => {
      sent = getAccessToken();
      done({ token: sent, userId });
    },
  });
  // Only a successful handshake earns another retry. Socket.IO stops reconnecting
  // after a namespace rejection or an explicit server disconnect.
  async function renew() {
    if (retried) return notice("Live sign-in failed. Reload to retry.");
    retried = true;
    const current = getAccessToken();
    if (!current || sent === current) {
      try {
        const session = await refreshSession();
        if (disposed) return;
        if (session.user.id !== userId) return endSession(client);
      } catch {
        if (!disposed) notice("Could not refresh your session. Reload to retry.");
        return;
      }
    }
    socket.connect();
  }
  socket.on("connect", () => {
    retried = false;
  });
  socket.on("connect_error", (error) => {
    if (error.message === "Session changed") endSession(client);
    else if (error.message === "Authentication required") void renew();
    else
      notice(
        socket.active
          ? "Cannot reach the draft server. Retrying…"
          : "Live server unavailable. Reload to retry.",
      );
  });
  socket.on("disconnect", (reason) => {
    if (reason === "io server disconnect") void renew();
  });
  function dispose() {
    disposed = true;
    socket.off();
    socket.disconnect();
  }
  return { connection: socket, dispose };
}
