import type { Server as HttpServer } from "node:http";
import type { Server } from "socket.io";
import { Server as SocketServer } from "socket.io";
import jwt from "jsonwebtoken";
import { corsOriginCallback } from "./cors.js";
import { getEventById } from "./eventAccess.js";

let io: Server | null = null;

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function parseUserId(token?: string): string | null {
  if (!token || !process.env.JWT_SECRET) return null;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET) as { userId?: string };
    return payload.userId ?? null;
  } catch {
    return null;
  }
}

export function initSocket(server: HttpServer) {
  io = new SocketServer(server, {
    cors: { origin: corsOriginCallback, credentials: true },
  });

  io.on("connection", (socket) => {
    const authToken =
      typeof socket.handshake.auth?.token === "string"
        ? socket.handshake.auth.token
        : undefined;
    const userId = parseUserId(authToken);

    socket.on("join-event", async (eventId: unknown) => {
      if (typeof eventId !== "string" || !UUID_RE.test(eventId)) {
        socket.emit("join-error", { error: "Invalid event id" });
        return;
      }

      const event = await getEventById(eventId);
      if (!event) {
        socket.emit("join-error", { error: "Event not found" });
        return;
      }

      socket.join(`event:${eventId}`);
      socket.emit("joined-event", { eventId, authenticated: Boolean(userId) });
    });
  });

  return io;
}

export function getIo(): Server {
  if (!io) throw new Error("Socket.io not initialized");
  return io;
}

export function emitToEvent(eventId: string, event: string, payload: unknown) {
  if (io) io.to(`event:${eventId}`).emit(event, payload);
}
