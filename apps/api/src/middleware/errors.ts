import type { NextFunction, Request, Response } from "express";
import { ZodError, type ZodType } from "zod";
import { logger } from "../lib/logger.js";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export const asyncHandler =
  <T extends (req: Request, res: Response, next: NextFunction) => Promise<unknown>>(
    fn: T,
  ) =>
  (req: Request, res: Response, next: NextFunction): void => {
    fn(req, res, next).catch(next);
  };

/** Validasi body/query via Zod — semua input divalidasi di server. */
export function validate(schema: ZodType, target: "body" | "query" = "body") {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      next(
        new ApiError(
          400,
          "VALIDATION_ERROR",
          result.error.issues[0]?.message ?? "Input tidak valid",
        ),
      );
      return;
    }
    req.body = result.data;
    next();
  };
}

export function notFound(_req: Request, res: Response): void {
  res.status(404).json({
    ok: false,
    error: { code: "NOT_FOUND", message: "Endpoint tidak ditemukan" },
  });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof ApiError) {
    res.status(err.status).json({
      ok: false,
      error: { code: err.code, message: err.message },
    });
    return;
  }
  if (err instanceof ZodError) {
    res.status(400).json({
      ok: false,
      error: { code: "VALIDATION_ERROR", message: err.issues[0]?.message ?? "Input tidak valid" },
    });
    return;
  }
  const anyErr = err as { type?: string; code?: string; message?: string };
  if (anyErr?.type === "entity.too.large" || anyErr?.code === "LIMIT_FILE_SIZE") {
    res.status(413).json({
      ok: false,
      error: { code: "TOO_LARGE", message: "Ukuran data melebihi batas" },
    });
    return;
  }
  logger.error({ err }, "Unhandled error");
  res.status(500).json({
    ok: false,
    error: {
      code: "INTERNAL_ERROR",
      message: "Terjadi kesalahan internal. Tim kami sudah diberi tahu.",
    },
  });
}

export function ok(res: Response, data: unknown, status = 200): void {
  res.status(status).json({ ok: true, data });
}
