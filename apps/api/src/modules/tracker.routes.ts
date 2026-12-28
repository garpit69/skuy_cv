import { Router } from "express";
import { z } from "zod";
import { asyncHandler, ok, validate } from "../middleware/errors.js";
import { requireAuth } from "../middleware/auth.js";
import { prisma } from "../lib/prisma.js";
import { broadcastAdminEvent, broadcastUserEvent } from "../ws/index.js";

export const trackerRouter = Router();
trackerRouter.use(requireAuth);

const STATUSES = ["saved", "applied", "interview", "offer", "rejected"] as const;

const createSchema = z
  .object({
    position: z.string().trim().min(1).max(160),
    company: z.string().trim().min(1).max(160),
    cvId: z.string().max(64).optional(),
    url: z.string().max(300).default(""),
    status: z.enum(STATUSES).default("saved"),
    deadline: z.string().datetime().optional(),
    notes: z.string().max(2000).default(""),
  })
  .strict();

const updateSchema = z
  .object({
    status: z.enum(STATUSES).optional(),
    position: z.string().trim().min(1).max(160).optional(),
    company: z.string().trim().min(1).max(160).optional(),
    url: z.string().max(300).optional(),
    deadline: z.string().datetime().nullable().optional(),
    notes: z.string().max(2000).optional(),
    cvId: z.string().max(64).nullable().optional(),
  })
  .strict();

trackerRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const applications = await prisma.application.findMany({
      where: { userId: req.user!.id },
      orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
      take: 200,
    });
    ok(res, { applications });
  }),
);

trackerRouter.post(
  "/",
  validate(createSchema),
  asyncHandler(async (req, res) => {
    const app = await prisma.application.create({
      data: {
        userId: req.user!.id,
        position: req.body.position,
        company: req.body.company,
        cvId: req.body.cvId ?? null,
        url: req.body.url,
        status: req.body.status,
        deadline: req.body.deadline ? new Date(req.body.deadline) : null,
        notes: req.body.notes,
      },
    });
    broadcastUserEvent(req.user!.id, "applications:changed", { id: app.id });
    broadcastAdminEvent("admin:refresh", { reason: "application" });
    ok(res, app, 201);
  }),
);

trackerRouter.patch(
  "/:id",
  validate(updateSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.application.findFirst({
      where: { id: req.params.id, userId: req.user!.id },
    });
    if (!existing) {
      res.status(404).json({
        ok: false,
        error: { code: "NOT_FOUND", message: "Lamaran tidak ditemukan" },
      });
      return;
    }
    const app = await prisma.application.update({
      where: { id: req.params.id },
      data: {
        ...req.body,
        deadline:
          req.body.deadline === null
            ? null
            : req.body.deadline
              ? new Date(req.body.deadline)
              : undefined,
      },
    });
    broadcastUserEvent(req.user!.id, "applications:changed", { id: app.id });
    broadcastAdminEvent("admin:refresh", { reason: "application" });
    ok(res, app);
  }),
);

trackerRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const existing = await prisma.application.findFirst({
      where: { id: req.params.id, userId: req.user!.id },
    });
    if (existing) {
      await prisma.application.delete({ where: { id: req.params.id } });
      broadcastUserEvent(req.user!.id, "applications:changed", { id: req.params.id });
      broadcastAdminEvent("admin:refresh", { reason: "application" });
    }
    ok(res, { deleted: true });
  }),
);
