import type { Server as HttpServer } from "node:http";
import type { Server } from "socket.io";
import { Server as SocketServer } from "socket.io";

let io: Server | null = null;

export function initSocket(server: HttpServer) {
  io = new SocketServer(server, {
    cors: { origin: process.env.CORS_ORIGIN ?? "*" },
  });

  io.on("connection", (socket) => {
    socket.on("join-event", (eventId: string) => {
      socket.join(`event:${eventId}`);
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
