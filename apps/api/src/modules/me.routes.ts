import { Router } from "express";
import { z } from "zod";
import { asyncHandler, ok, validate } from "../middleware/errors.js";
import { requireAuth } from "../middleware/auth.js";
import { originCheck } from "../middleware/origin.js";
import { limiter } from "../middleware/rateLimit.js";
import { clearRefreshCookie, readRefreshCookie } from "../middleware/auth.js";
import * as authService from "./auth.service.js";

export const meRouter = Router();
meRouter.use(requireAuth);

const twoFactorLimiter = limiter({
  windowMs: 15 * 60_000,
  max: 8,
  name: "two-factor",
  keyFn: (req) => `2fa:${req.user!.id}`,
});

const twoFactorCodeSchema = z.object({ code: z.string().trim().min(6).max(32) }).strict();

meRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    ok(res, { user: await authService.me(req.user!.id) });
  }),
);

meRouter.post(
  "/2fa/setup",
  originCheck,
  twoFactorLimiter,
  asyncHandler(async (req, res) => {
    ok(res, await authService.startTwoFactorEnrollment(req.user!.id));
  }),
);

meRouter.post(
  "/2fa/verify",
  originCheck,
  twoFactorLimiter,
  validate(twoFactorCodeSchema),
  asyncHandler(async (req, res) => {
    ok(res, await authService.confirmTwoFactorEnrollment(req.user!.id, req.body.code));
  }),
);

meRouter.delete(
  "/2fa",
  originCheck,
  twoFactorLimiter,
  validate(twoFactorCodeSchema),
  asyncHandler(async (req, res) => {
    await authService.disableTwoFactor(req.user!.id, req.body.code);
    ok(res, { disabled: true });
  }),
);

meRouter.delete(
  "/",
  originCheck,
  validate(z.object({ password: z.string().min(1).max(200) }).strict()),
  asyncHandler(async (req, res) => {
    await authService.deleteAccount(req.user!.id, req.body.password, req);
    const cookie = readRefreshCookie(req);
    if (cookie) clearRefreshCookie(res);
    ok(res, { deletionScheduled: true, graceDays: 7 });
  }),
);
