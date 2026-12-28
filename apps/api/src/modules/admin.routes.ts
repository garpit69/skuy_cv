import { Router } from "express";
import { asyncHandler, ok } from "../middleware/errors.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { prisma } from "../lib/prisma.js";
import { ApiError } from "../middleware/errors.js";
import { broadcastAdminEvent, broadcastSessionRevoked } from "../ws/index.js";

export const adminRouter = Router();
adminRouter.use(requireAuth, requireRole("ADMIN"));

adminRouter.get(
  "/metrics",
  asyncHandler(async (_req, res) => {
    const [users, cvs, sessions, exports, photos, applications] = await Promise.all([
      prisma.user.count(),
      prisma.cv.count(),
      prisma.session.count({ where: { revokedAt: null, expiresAt: { gt: new Date() } } }),
      prisma.auditLog.count({ where: { action: "CV_EXPORTED" } }),
      prisma.photo.count(),
      prisma.application.count(),
    ]);
    const newUsers7d = await prisma.user.count({
      where: { createdAt: { gt: new Date(Date.now() - 7 * 86_400_000) } },
    });
    const failedLogins24h = await prisma.loginEvent.count({
      where: { success: false, createdAt: { gt: new Date(Date.now() - 86_400_000) } },
    });
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const dailyActivity = await Promise.all(
      Array.from({ length: 7 }, async (_, index) => {
        const day = new Date(today.getTime() - (6 - index) * 86_400_000);
        const nextDay = new Date(day.getTime() + 86_400_000);
        const [newUsers, newCvs] = await Promise.all([
          prisma.user.count({ where: { createdAt: { gte: day, lt: nextDay } } }),
          prisma.cv.count({ where: { createdAt: { gte: day, lt: nextDay } } }),
        ]);
        return { date: day.toISOString(), users: newUsers, cvs: newCvs };
      }),
    );
    ok(res, { users, newUsers7d, cvs, sessions, exports, photos, applications, failedLogins24h, dailyActivity });
  }),
);

adminRouter.get(
  "/users",
  asyncHandler(async (_req, res) => {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        emailVerifiedAt: true,
        createdAt: true,
      },
    });
    ok(res, { users });
  }),
);

adminRouter.patch(
  "/users/:id/status",
  asyncHandler(async (req, res) => {
    if (req.params.id === req.user!.id) {
      throw new ApiError(400, "CANNOT_SUSPEND_SELF", "Admin tidak dapat menangguhkan akunnya sendiri.");
    }
    const { status } = req.body as { status?: string };
    if (!["ACTIVE", "SUSPENDED"].includes(status ?? "")) {
      throw new ApiError(400, "INVALID_STATUS", "Status harus ACTIVE atau SUSPENDED");
    }
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { status: status! },
      select: { id: true, status: true },
    });
    if (status === "SUSPENDED") {
      broadcastSessionRevoked(req.params.id, "all", "suspended");
    }
    broadcastAdminEvent("admin:refresh", { reason: "user_status" });
    ok(res, user);
  }),
);
