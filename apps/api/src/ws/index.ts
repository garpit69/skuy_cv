import type { Server as HttpServer } from "node:http";
import { Server, type Socket } from "socket.io";
import { z } from "zod";
import { corsOrigins } from "../config.js";
import { logger } from "../lib/logger.js";
import { prisma } from "../lib/prisma.js";
import { verifyAccessToken } from "../middleware/auth.js";
import { cvDataSchema, cvThemeSchema, sanitizeSectionOrder } from "@skuy-cv/shared";
import { saveCvUpdate, updateCvSchema } from "../modules/cv.service.js";
import type { Request } from "express";

export interface WsUser {
  id: string;
  sid: string;
  role: string;
  emailVerified: boolean;
}

let io: Server | null = null;

export function getIo(): Server | null {
  return io;
}

export function userRoom(userId: string): string {
  return `user:${userId}`;
}

export const ADMIN_ROOM = "admin:telemetry";

export function broadcastUserEvent(userId: string, event: string, payload: unknown): void {
  io?.to(userRoom(userId)).emit(event, payload);
}

export function broadcastAdminEvent(event = "admin:refresh", payload: unknown = {}): void {
  io?.to(ADMIN_ROOM).emit(event, payload);
}

export function broadcastSessionRevoked(userId: string, sessionId: string, reason: string): void {
  io?.to(userRoom(userId)).emit("session:revoked", { sessionId, reason });
}

async function emitPresence(userId: string): Promise<void> {
  if (!io) return;
  const sockets = await io.in(userRoom(userId)).fetchSockets();
  io.to(userRoom(userId)).emit("presence:state", { devices: sockets.length });
}

const cvUpdatePayload = z
  .object({
    cvId: z.string().min(1).max(64),
    title: z.string().max(120).optional(),
    data: cvDataSchema,
    theme: cvThemeSchema,
    sectionOrder: z.array(z.string()).max(40),
    hidden: z.array(z.string()).max(40),
    revision: z.number().int().min(0),
    snapshot: z.boolean().optional(),
  })
  .passthrough();

function fakeRequest(socket: Socket, userId: string): Request {
  return {
    ip: socket.handshake.address,
    headers: { "user-agent": socket.handshake.headers["user-agent"] ?? "" },
    user: { id: userId, sid: "", role: "USER", emailVerified: false },
  } as unknown as Request;
}

export function setupSocket(httpServer: HttpServer): Server {
  io = new Server(httpServer, {
    path: "/ws",
    cors: {
      origin: corsOrigins,
      credentials: true,
    },
    maxHttpBufferSize: 3_000_000,
    pingInterval: 25_000,
    pingTimeout: 20_000,
  });

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (typeof token !== "string") return next(new Error("UNAUTHORIZED"));
    try {
      const user = await verifyAccessToken(token);
      const session = await prisma.session.findUnique({
        where: { id: user.sid },
        select: { revokedAt: true, expiresAt: true, userId: true },
      });
      if (!session || session.revokedAt || session.expiresAt.getTime() < Date.now()) {
        return next(new Error("SESSION_REVOKED"));
      }
      if (session.userId !== user.id) return next(new Error("UNAUTHORIZED"));
      socket.data.user = user;
      next();
    } catch {
      next(new Error("UNAUTHORIZED"));
    }
  });

  io.on("connection", async (socket) => {
    const user = socket.data.user as WsUser;
    socket.join(userRoom(user.id));
    if (user.role === "ADMIN") {
      socket.join(ADMIN_ROOM);
    }
    logger.info({ userId: user.id, sid: user.sid, role: user.role }, "ws connected");
    await emitPresence(user.id);
    broadcastAdminEvent("admin:refresh", { reason: "presence" });

    socket.on("cv:update", async (payload: unknown, ack?: (result: unknown) => void) => {
      try {
        const parsed = cvUpdatePayload.safeParse(payload);
        if (!parsed.success) {
          ack?.({ ok: false, error: "VALIDATION_ERROR" });
          return;
        }
        const owned = await prisma.cv.findFirst({
          where: { id: parsed.data.cvId, userId: user.id },
          select: { id: true },
        });
        if (!owned) {
          ack?.({ ok: false, error: "NOT_FOUND" });
          return;
        }
        const patch = updateCvSchema.parse({
          title: parsed.data.title,
          data: parsed.data.data,
          theme: parsed.data.theme,
          sectionOrder: parsed.data.sectionOrder,
          hidden: parsed.data.hidden,
          revision: parsed.data.revision,
          snapshot: parsed.data.snapshot,
        });
        const result = await saveCvUpdate(
          user.id,
          parsed.data.cvId,
          patch,
          fakeRequest(socket, user.id),
          true,
        );
        if (!result.ok) {
          socket.emit("cv:sync-conflict", {
            cvId: parsed.data.cvId,
            title: result.title,
            revision: result.revision,
            data: result.data,
            theme: result.theme,
            sectionOrder: sanitizeSectionOrder(result.sectionOrder, result.data),
            hidden: result.hidden,
          });
          ack?.({ ok: false, error: "REVISION_CONFLICT", revision: result.revision });
          return;
        }
        socket.to(userRoom(user.id)).emit("cv:updated", {
          cvId: parsed.data.cvId,
          title: parsed.data.title,
          revision: result.revision,
          data: parsed.data.data,
          theme: parsed.data.theme,
          sectionOrder: sanitizeSectionOrder(parsed.data.sectionOrder, parsed.data.data),
          hidden: parsed.data.hidden,
          by: user.sid,
        });
        broadcastUserEvent(user.id, "cvs:changed", { cvId: parsed.data.cvId });
        ack?.({ ok: true, revision: result.revision });
      } catch (err) {
        logger.error({ err }, "ws cv:update gagal");
        ack?.({ ok: false, error: "INTERNAL_ERROR" });
      }
    });

    socket.on("disconnect", () => {
      emitPresence(user.id).catch(() => undefined);
      broadcastAdminEvent("admin:refresh", { reason: "presence" });
      logger.debug({ userId: user.id }, "ws disconnected");
    });
  });

  return io;
}

export async function closeSocket(): Promise<void> {
  if (io) {
    await io.close();
    io = null;
  }
}
