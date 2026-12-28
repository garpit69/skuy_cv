import { Router } from "express";
import { z } from "zod";
import { asyncHandler, ok, validate } from "../middleware/errors.js";
import { originCheck } from "../middleware/origin.js";
import { limiter } from "../middleware/rateLimit.js";
import {
  clearRefreshCookie,
  readRefreshCookie,
  requireAuth,
  setRefreshCookie,
} from "../middleware/auth.js";
import * as authService from "./auth.service.js";

export const authRouter = Router();

const authLimiter = limiter({ windowMs: 60_000, max: 10, name: "auth" });
const authStrictLimiter = limiter({ windowMs: 15 * 60_000, max: 30, name: "auth-strict" });
const checkLimiter = limiter({ windowMs: 60_000, max: 30, name: "auth-check" });

authRouter.post(
  "/register",
  authLimiter,
  validate(authService.registerSchema),
  asyncHandler(async (req, res) => {
    const user = await authService.register(req.body, req);
    ok(res, { user }, 201);
  }),
);

authRouter.post(
  "/login",
  authStrictLimiter,
  validate(authService.loginSchema),
  asyncHandler(async (req, res) => {
    const result = await authService.login(req.body, req);
    setRefreshCookie(res, result.refreshToken, result.sid);
    ok(res, { user: result.user, accessToken: result.accessToken });
  }),
);

authRouter.post(
  "/refresh",
  originCheck,
  authLimiter,
  asyncHandler(async (req, res) => {
    const cookie = readRefreshCookie(req);
    if (!cookie) {
      res.status(401).json({
        ok: false,
        error: { code: "NO_SESSION", message: "Tidak ada sesi aktif" },
      });
      return;
    }
    const result = await authService.refreshSession(cookie.sid, cookie.token, req);
    setRefreshCookie(res, result.refreshToken, result.sid);
    ok(res, { user: result.user, accessToken: result.accessToken });
  }),
);

authRouter.post(
  "/logout",
  originCheck,
  asyncHandler(async (req, res) => {
    const cookie = readRefreshCookie(req);
    if (cookie) await authService.logoutCurrent(cookie.sid, req);
    clearRefreshCookie(res);
    ok(res, { loggedOut: true });
  }),
);

authRouter.post(
  "/logout-all",
  requireAuth,
  originCheck,
  asyncHandler(async (req, res) => {
    await authService.revokeAllSessions(req.user!.id, req);
    clearRefreshCookie(res);
    ok(res, { loggedOut: true });
  }),
);

authRouter.get(
  "/sessions",
  requireAuth,
  asyncHandler(async (req, res) => {
    ok(res, await authService.listSessions(req.user!.id));
  }),
);

authRouter.delete(
  "/sessions/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    await authService.revokeSession(req.user!.id, req.params.id, req);
    ok(res, { revoked: true });
  }),
);

const checkSchema = z
  .object({
    email: z.string().trim().toLowerCase().email().max(160).optional(),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9_]{3,30}$/)
      .optional(),
  })
  .refine((v) => v.email || v.username, { message: "Isi email atau username" });

authRouter.get(
  "/check",
  checkLimiter,
  validate(checkSchema, "query"),
  asyncHandler(async (req, res) => {
    const { prisma } = await import("../lib/prisma.js");
    const { email, username } = req.body as { email?: string; username?: string };
    let available = true;
    if (email) {
      available = !(await prisma.user.findUnique({ where: { email }, select: { id: true } }));
    } else if (username) {
      available = !(await prisma.user.findUnique({ where: { username: username! }, select: { id: true } }));
    }
    ok(res, { available });
  }),
);

authRouter.post(
  "/otp/request",
  requireAuth,
  authLimiter,
  asyncHandler(async (req, res) => {
    await authService.requestEmailOtp(req.user!.id);
    ok(res, { sent: true });
  }),
);

authRouter.post(
  "/otp/confirm",
  requireAuth,
  authLimiter,
  validate(
    z.object({ code: z.string().regex(/^\d{6}$/, "Kode harus 6 digit") }).strict(),
  ),
  asyncHandler(async (req, res) => {
    const user = await authService.confirmEmailOtp(req.user!.id, req.body.code, req);
    ok(res, { user });
  }),
);

authRouter.post(
  "/password/forgot",
  authLimiter,
  validate(z.object({ email: z.string().trim().toLowerCase().email().max(160) }).strict()),
  asyncHandler(async (req, res) => {
    await authService.forgotPassword(req.body.email, req);
    ok(res, { sent: true });
  }),
);

authRouter.post(
  "/password/reset",
  authLimiter,
  validate(
    z
      .object({ token: z.string().min(20).max(200), password: authService.passwordSchema })
      .strict(),
  ),
  asyncHandler(async (req, res) => {
    await authService.resetPassword(req.body.token, req.body.password, req);
    ok(res, { reset: true });
  }),
);
