import express, { type Express } from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { config, corsOrigins } from "./config.js";
import { limiter } from "./middleware/rateLimit.js";
import { attachAuthIfPresent } from "./middleware/auth.js";
import { ApiError, errorHandler, notFound } from "./middleware/errors.js";
import { authRouter } from "./modules/auth.routes.js";
import { cvRouter } from "./modules/cv.routes.js";
import { exportRouter } from "./modules/export.routes.js";
import { uploadRouter } from "./modules/upload.routes.js";
import { publicRouter } from "./modules/public.routes.js";
import { atsRouter } from "./modules/ats.routes.js";
import { importRouter } from "./modules/import.routes.js";
import { aiRouter } from "./modules/ai.routes.js";
import { adminRouter } from "./modules/admin.routes.js";
import { trackerRouter } from "./modules/tracker.routes.js";
import { meRouter } from "./modules/me.routes.js";

export function createApp(): Express {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'none'"],
          frameAncestors: ["'none'"],
          baseUri: ["'none'"],
          formAction: ["'none'"],
        },
      },
      crossOriginResourcePolicy: { policy: "same-site" },
      referrerPolicy: { policy: "no-referrer" },
      hsts: config.COOKIE_SECURE ? { maxAge: 31_536_000, includeSubDomains: true, preload: true } : false,
    }),
  );

  app.use(
    cors({
      origin(origin, cb) {
        if (!origin || corsOrigins.includes(origin)) cb(null, true);
        else cb(new ApiError(403, "CORS_BLOCKED", "Origin tidak diizinkan"));
      },
      credentials: true,
      methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    }),
  );

  app.use(express.json({ limit: "2mb" }));
  app.use(cookieParser());

  // Isi req.user bila token ada (tanpa cek sesi ke DB) supaya rate limiter
  // global bisa memakai identitas user, bukan hanya IP.
  app.use(attachAuthIfPresent);

  app.use(
    limiter({
      windowMs: 60_000,
      max: 300,
      name: "global",
      keyFn: (req) => `global:${req.user?.id ?? req.ip ?? "anon"}`,
    }),
  );

  app.get("/health", (_req, res) => {
    res.json({ ok: true, name: "skuy-cv-api", time: new Date().toISOString() });
  });

  app.get("/.well-known/security.txt", (_req, res) => {
    res.type("text/plain").send(
      `Contact: mailto:security@skuycv.id\nExpires: 2027-01-01T00:00:00.000Z\nPreferred-Languages: id, en\nCanonical: https://skuycv.id/.well-known/security.txt\nPolicy: https://skuycv.id/keamanan\n`,
    );
  });

  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/me", meRouter);
  app.use("/api/v1/cvs", cvRouter);
  app.use("/api/v1/cvs/:id/export", exportRouter);
  app.use("/api/v1/uploads", uploadRouter);
  app.use("/api/v1/public", publicRouter);
  app.use("/api/v1/ats", atsRouter);
  app.use("/api/v1/import", importRouter);
  app.use("/api/v1/ai", aiRouter);
  app.use("/api/v1/admin", adminRouter);
  app.use("/api/v1/applications", trackerRouter);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
