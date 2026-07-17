import type { NextFunction, Request, Response } from "express";
import "dotenv/config";
import cors from "cors";
import path from "node:path";
import express from "express";
import { fileURLToPath } from "node:url";
import uploadRoutes from "./routes/upload.js";
import { createServer } from "node:http";
import authRoutes from "./routes/auth.js";
import eventRoutes from "./routes/events.js";
import guestRoutes from "./routes/guests.js";
import budgetRoutes from "./routes/budget.js";
import foodMenuRoutes from "./routes/foodMenu.js";
import taskRoutes from "./routes/tasks.js";
import photoRoutes from "./routes/photos.js";
import giftRoutes from "./routes/gifts.js";
import seatingRoutes from "./routes/seating.js";
import timelineRoutes from "./routes/timeline.js";
import vendorRoutes from "./routes/vendors.js";
import publicRoutes from "./routes/public.js";
import calendarRoutes from "./routes/calendar.js";
import telegramRoutes from "./routes/telegram.js";
import aiRoutes from "./routes/ai.js";
import ceremonyRoutes from "./routes/ceremonies.js";
import ceremonyCatalogRoutes from "./routes/ceremonyCatalog.js";
import aiCeremonyRoutes from "./routes/aiCeremony.js";
import reciprocityRoutes from "./routes/reciprocity.js";
import liveStreamRoutes from "./routes/liveStreams.js";
import collaboratorRoutes from "./routes/collaborators.js";
import { initSocket } from "./lib/socket.js";
import { corsOriginCallback } from "./lib/cors.js";

const app = express();
const server = createServer(app);
const port = Number(process.env.PORT ?? 4000);

app.use(
  cors({
    origin: corsOriginCallback,
    credentials: true,
  }),
);
app.use(express.json({ limit: "10mb" }));

const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "pithii-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/events/:eventId/collaborators", collaboratorRoutes);
app.use("/api/events/:eventId/guests", guestRoutes);
app.use("/api/events/:eventId/budget", budgetRoutes);
app.use("/api/events/:eventId/food-menu", foodMenuRoutes);
app.use("/api/events/:eventId/tasks", taskRoutes);
app.use("/api/events/:eventId/photos", photoRoutes);
app.use("/api/events/:eventId/gifts", giftRoutes);
app.use("/api/events/:eventId/seating", seatingRoutes);
app.use("/api/events/:eventId/timeline", timelineRoutes);
app.use("/api/events/:eventId/ceremonies", ceremonyRoutes);
app.use("/api/events/:eventId/ai-ceremony", aiCeremonyRoutes);
app.use("/api/events/:eventId/live-streams", liveStreamRoutes);
app.use("/api/ceremonies", ceremonyCatalogRoutes);
app.use("/api/reciprocity", reciprocityRoutes);
app.use("/api/vendors", vendorRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/calendar", calendarRoutes);
app.use("/api/telegram", telegramRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/upload", uploadRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: err.message || "Internal server error" });
});

initSocket(server);

server.listen(port, "0.0.0.0", () => {
  console.log(`Pithii API running on port ${port}`);
});
