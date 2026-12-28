import { getRedis } from "../lib/redis.js";
import type { NextFunction, Request, Response } from "express";

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSec: number;
}

const memoryBuckets = new Map<string, { count: number; resetAt: number }>();

function cleanupMemory(): void {
  const now = Date.now();
  if (memoryBuckets.size < 5000) return;
  for (const [k, v] of memoryBuckets) {
    if (v.resetAt <= now) memoryBuckets.delete(k);
  }
}

/**
 * Rate limiter dengan backend Redis (produksi) atau memori (dev).
 * Sliding window sederhana: hitung request per kunci dalam window.
 */
export async function checkRateLimit(
  key: string,
  windowMs: number,
  max: number,
): Promise<RateLimitResult> {
  const redis = getRedis();
  if (redis) {
    const redisKey = `rl:${key}`;
    const count = await redis.incr(redisKey);
    if (count === 1) {
      await redis.pexpire(redisKey, windowMs);
    }
    const ttl = await redis.pttl(redisKey);
    return {
      allowed: count <= max,
      retryAfterSec: Math.max(1, Math.ceil((ttl > 0 ? ttl : windowMs) / 1000)),
    };
  }
  cleanupMemory();
  const now = Date.now();
  const bucket = memoryBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    memoryBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: Math.ceil(windowMs / 1000) };
  }
  bucket.count++;
  return {
    allowed: bucket.count <= max,
    retryAfterSec: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
  };
}

export interface LimiterOptions {
  windowMs: number;
  max: number;
  name: string;
  keyFn?: (req: Request) => string;
}

export function limiter(options: LimiterOptions) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const key = options.keyFn
      ? options.keyFn(req)
      : `${options.name}:${req.ip ?? "unknown"}`;
    const result = await checkRateLimit(key, options.windowMs, options.max);
    res.setHeader("RateLimit-Limit", options.max);
    if (!result.allowed) {
      res.setHeader("Retry-After", result.retryAfterSec);
      res.status(429).json({
        ok: false,
        error: {
          code: "RATE_LIMITED",
          message: "Terlalu banyak permintaan. Coba lagi beberapa saat.",
        },
      });
      return;
    }
    next();
  };
}

export function clientIp(req: Request): string {
  return req.ip ?? req.socket.remoteAddress ?? "unknown";
}
