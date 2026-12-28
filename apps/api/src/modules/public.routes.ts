import { Router } from "express";
import { z } from "zod";
import { asyncHandler, ok, validate } from "../middleware/errors.js";
import { limiter } from "../middleware/rateLimit.js";
import { prisma } from "../lib/prisma.js";
import { anonymizeIp } from "../lib/crypto.js";
import { logger } from "../lib/logger.js";
import * as cvService from "./cv.service.js";

export const publicRouter = Router();

const publicLimiter = limiter({ windowMs: 60_000, max: 60, name: "public-cv" });
const feedbackLimiter = limiter({ windowMs: 60_000, max: 5, name: "public-feedback" });

// Percobaan sandi tautan publik dibatasi ketat per slug+IP (anti brute-force).
const unlockLimiter = limiter({
  windowMs: 60_000,
  max: 8,
  name: "public-unlock",
  keyFn: (req) => `public-unlock:${req.params.slug}:${req.ip ?? "unknown"}`,
});

const passwordSchema = z.object({ password: z.string().min(1).max(120) }).strict();

const feedbackSchema = z
  .object({
    name: z.string().trim().min(2, "Nama minimal 2 karakter").max(120),
    email: z.string().trim().email("Format email tidak valid").max(160),
    message: z.string().trim().min(5, "Pesan minimal 5 karakter").max(2000),
  })
  .strict();

publicRouter.post(
  "/feedback",
  feedbackLimiter,
  validate(feedbackSchema),
  asyncHandler(async (req, res) => {
    const { name, email, message } = req.body as z.infer<typeof feedbackSchema>;
    await prisma.auditLog
      .create({
        data: {
          userId: req.user?.id ?? null,
          action: "PUBLIC_FEEDBACK",
          ip: anonymizeIp(req.ip),
          meta: { name, email, message },
        },
      })
      .catch((err) => logger.error({ err }, "gagal menyimpan feedback"));
    logger.info({ email, len: message.length }, "feedback pengguna diterima");
    ok(res, { received: true }, 201);
  }),
);

publicRouter.get(
  "/cvs/:slug",
  publicLimiter,
  asyncHandler(async (req, res) => {
    const cv = await cvService.getPublicCv(req.params.slug);
    ok(res, {
      id: cv.id,
      title: cv.title,
      data: cv.data,
      theme: cv.theme,
      sectionOrder: cv.sectionOrder,
      hidden: cv.hidden,
    });
  }),
);

publicRouter.post(
  "/cvs/:slug/unlock",
  unlockLimiter,
  validate(passwordSchema),
  asyncHandler(async (req, res) => {
    const cv = await cvService.getPublicCv(req.params.slug, req.body.password);
    ok(res, {
      id: cv.id,
      title: cv.title,
      data: cv.data,
      theme: cv.theme,
      sectionOrder: cv.sectionOrder,
      hidden: cv.hidden,
    });
  }),
);
