import { ApiError } from "./errors.js";
import { corsOrigins } from "../config.js";
import type { NextFunction, Request, Response } from "express";

/**
 * Verifikasi Origin/Referer untuk rute berbasis cookie (anti CSRF),
 * di samping SameSite=Strict.
 */
export function originCheck(req: Request, _res: Response, next: NextFunction): void {
  const origin = req.headers.origin;
  if (!origin) return next();
  if (corsOrigins.includes(origin)) return next();
  next(new ApiError(403, "FORBIDDEN_ORIGIN", "Origin tidak diizinkan"));
}
