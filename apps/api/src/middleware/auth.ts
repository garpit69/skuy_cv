import type { NextFunction, Request, Response } from "express";
import { SignJWT, jwtVerify } from "jose";
import { config } from "../config.js";
import { prisma } from "../lib/prisma.js";
import { getRedis } from "../lib/redis.js";
import { sha256 } from "../lib/crypto.js";
import { ApiError } from "./errors.js";

export interface AuthUser {
  id: string;
  sid: string;
  role: string;
  emailVerified: boolean;
}

const secret = new TextEncoder().encode(config.AUTH_SECRET);
export const ACCESS_TOKEN_TTL_SEC = 600;

export async function signAccessToken(user: AuthUser): Promise<string> {
  return new SignJWT({ sid: user.sid, role: user.role, ev: user.emailVerified })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TOKEN_TTL_SEC}s`)
    .sign(secret);
}

export async function verifyAccessToken(token: string): Promise<AuthUser> {
  const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] });
  if (!payload.sub || typeof payload.sid !== "string") {
    throw new ApiError(401, "INVALID_TOKEN", "Token tidak valid");
  }
  return {
    id: payload.sub,
    sid: payload.sid,
    role: typeof payload.role === "string" ? payload.role : "USER",
    emailVerified: payload.ev === true,
  };
}

/** Cache sesi aktif di Redis untuk cek cepat tanpa query DB. */
export async function cacheSessionActive(sid: string, ttlSec: number): Promise<void> {
  const redis = getRedis();
  if (!redis) return;
  await redis.set(`sess:${sid}`, "1", "EX", Math.max(1, ttlSec));
}

export async function evictSessionCache(sid: string): Promise<void> {
  const redis = getRedis();
  if (!redis) return;
  await redis.del(`sess:${sid}`);
}

async function isSessionActive(sid: string): Promise<boolean> {
  const redis = getRedis();
  if (redis) {
    const exists = await redis.exists(`sess:${sid}`);
    if (exists === 1) return true;
  }
  const session = await prisma.session.findUnique({
    where: { id: sid },
    select: { revokedAt: true, expiresAt: true },
  });
  const active = Boolean(
    session && session.revokedAt === null && session.expiresAt.getTime() > Date.now(),
  );
  if (active) await cacheSessionActive(sid, 60);
  return active;
}

export const REFRESH_COOKIE = "skuy_rt";
export const REFRESH_TTL_SEC = 60 * 60 * 24 * 30;

export function setRefreshCookie(res: Response, token: string, sid: string): void {
  res.cookie(REFRESH_COOKIE, `${sid}.${token}`, {
    httpOnly: true,
    secure: config.COOKIE_SECURE,
    sameSite: "strict",
    path: "/api/v1/auth",
    maxAge: REFRESH_TTL_SEC * 1000,
  });
}

export function clearRefreshCookie(res: Response): void {
  res.cookie(REFRESH_COOKIE, "", {
    httpOnly: true,
    secure: config.COOKIE_SECURE,
    sameSite: "strict",
    path: "/api/v1/auth",
    maxAge: 0,
  });
}

export function readRefreshCookie(req: Request): { sid: string; token: string } | null {
  const raw = req.cookies?.[REFRESH_COOKIE];
  if (typeof raw !== "string") return null;
  const sep = raw.indexOf(".");
  if (sep <= 0) return null;
  return { sid: raw.slice(0, sep), token: raw.slice(sep + 1) };
}

export function hashRefreshToken(token: string): string {
  return sha256(token);
}

/**
 * Lampirkan identitas bila Bearer token valid, tanpa menggagalkan request
 * publik. Dipakai untuk keying rate limiter global per-user. Tidak melakukan
 * pengecekan sesi (itu tugas requireAuth) sehingga tetap murah.
 */
export async function attachAuthIfPresent(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) {
    try {
      req.user = await verifyAccessToken(header.slice(7));
    } catch {
      /* token tidak valid → biarkan anonim */
    }
  }
  next();
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    next(new ApiError(401, "UNAUTHORIZED", "Masuk dulu untuk melanjutkan"));
    return;
  }
  try {
    const user = await verifyAccessToken(header.slice(7));
    const active = await isSessionActive(user.sid);
    if (!active) {
      next(new ApiError(401, "SESSION_REVOKED", "Sesi telah berakhir, silakan masuk lagi"));
      return;
    }
    req.user = user;
    next();
  } catch {
    next(new ApiError(401, "UNAUTHORIZED", "Sesi tidak valid, silakan masuk lagi"));
  }
}

export function requireRole(role: string) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (req.user?.role !== role) {
      next(new ApiError(403, "FORBIDDEN", "Akses ditolak"));
      return;
    }
    next();
  };
}
