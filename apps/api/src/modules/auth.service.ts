import { hash, verify } from "@node-rs/argon2";
import { authenticator } from "otplib";
import { z } from "zod";
import type { Request } from "express";
import { prisma } from "../lib/prisma.js";
import { config } from "../config.js";
import { logger } from "../lib/logger.js";
import { decryptField, encryptField, anonymizeIp, otpCode, peppered, randomToken, safeEqual, sha256 } from "../lib/crypto.js";
import { isPasswordBreached } from "../lib/hibp.js";
import { otpEmailHtml, resetPasswordEmailHtml, sendEmail } from "../lib/mail.js";
import { ApiError } from "../middleware/errors.js";
import {
  cacheSessionActive,
  evictSessionCache,
  hashRefreshToken,
  REFRESH_TTL_SEC,
  signAccessToken,
} from "../middleware/auth.js";
import { broadcastAdminEvent, broadcastSessionRevoked } from "../ws/index.js";
import type { AuthUser } from "../middleware/auth.js";

const ARGON2_OPTS = {
  memoryCost: 65_536,
  timeCost: 3,
  parallelism: 1,
};

const DUMMY_HASH =
  "$argon2id$v=19$m=65536,t=3,p=1$3q2+7wEdJh1VFAKEHASHFAKEHASHFAKEHASHFAKE$P6mQ1f0AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

/**
 * Toleransi rotasi refresh token (per-proses): dua tab yang me-refresh nyaris
 * bersamaan mengirim token lama yang sama. Tanpa toleransi, tab kedua memicu
 * "REUSE_DETECTED" dan mencabut sesi yang sah. Token sebelumnya diterima
 * singkat (15 dtk) agar duplikasi jinak tidak dianggap serangan.
 */
const ROTATION_GRACE_MS = 15_000;
const recentRotations = new Map<string, { oldHash: string; until: number }>();

function rememberRotation(sid: string, oldHash: string): void {
  const now = Date.now();
  if (recentRotations.size > 10_000) {
    for (const [key, value] of recentRotations) {
      if (value.until <= now) recentRotations.delete(key);
    }
  }
  recentRotations.set(sid, { oldHash, until: now + ROTATION_GRACE_MS });
}

async function hashPassword(password: string): Promise<string> {
  return hash(peppered(password), ARGON2_OPTS);
}

async function verifyPassword(hashValue: string, password: string): Promise<boolean> {
  return verify(hashValue, peppered(password));
}

export const passwordSchema = z
  .string()
  .min(10, "Kata sandi minimal 10 karakter")
  .max(200, "Kata sandi maksimal 200 karakter");

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Nama minimal 2 karakter").max(120),
    email: z.string().trim().toLowerCase().email("Format email tidak valid").max(160),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9_]{3,30}$/, "Username 3-30 karakter: huruf kecil, angka, underscore")
      .optional(),
    password: passwordSchema,
    guestData: z
      .object({
        title: z.string().max(120).default("CV Saya"),
        data: z.unknown(),
        theme: z.unknown(),
        sectionOrder: z.array(z.string()).max(40).default([]),
      })
      .optional(),
  })
  .strict();

export const loginSchema = z
  .object({
    identifier: z.string().trim().min(3).max(160),
    password: z.string().min(1).max(200),
    twoFactorCode: z.string().trim().min(6).max(32).optional(),
    portal: z.enum(["user", "admin"]).optional(),
  })
  .strict();

const GENERIC_CREDENTIALS_ERROR = new ApiError(
  401,
  "INVALID_CREDENTIALS",
  "Email/username atau kata sandi salah",
);

function normalizeIdentifier(identifier: string): { email?: string; username?: string } {
  const id = identifier.trim().toLowerCase();
  if (id.includes("@")) return { email: id };
  return { username: id };
}

async function audit(
  userId: string | null,
  action: string,
  req: Request,
  meta: Record<string, unknown> = {},
): Promise<void> {
  await prisma.auditLog
    .create({
      data: {
        userId,
        action,
        ip: anonymizeIp(req.ip),
        meta: JSON.parse(JSON.stringify(meta)),
      },
    })
    .catch((err) => logger.error({ err }, "gagal menulis audit log"));
}

export interface SessionCreated {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
  sid: string;
}

export interface AuthResult {
  user: UserPublicInfo;
  accessToken: string;
  refreshToken: string;
  sid: string;
}

async function createSession(user: { id: string; role: string; emailVerifiedAt: Date | null }, req: Request): Promise<SessionCreated> {
  const refreshToken = randomToken(48);
  const authUser: AuthUser = {
    id: user.id,
    sid: "pending",
    role: user.role,
    emailVerified: Boolean(user.emailVerifiedAt),
  };
  const session = await prisma.session.create({
    data: {
      userId: user.id,
      refreshTokenHash: hashRefreshToken(refreshToken),
      userAgent: (req.headers["user-agent"] ?? "").slice(0, 250) || null,
      ipHash: sha256((req.ip ?? "") + config.AUTH_SECRET).slice(0, 32),
      deviceInfo: deviceNameFromUa(req.headers["user-agent"] ?? ""),
      expiresAt: new Date(Date.now() + REFRESH_TTL_SEC * 1000),
    },
  });
  authUser.sid = session.id;
  await cacheSessionActive(session.id, REFRESH_TTL_SEC);
  const accessToken = await signAccessToken(authUser);
  return { user: authUser, accessToken, refreshToken, sid: session.id };
}

function deviceNameFromUa(ua: string): string {
  if (/mobile/i.test(ua)) return "Perangkat seluler";
  if (/android/i.test(ua)) return "Android";
  if (/iphone|ipad/i.test(ua)) return "iOS";
  if (/windows/i.test(ua)) return "Windows";
  if (/mac os/i.test(ua)) return "macOS";
  if (/linux/i.test(ua)) return "Linux";
  return "Perangkat lain";
}

export interface UserPublicInfo {
  id: string;
  name: string;
  email: string;
  username: string | null;
  role: string;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  createdAt: Date;
}

function toPublicInfo(u: {
  id: string;
  name: string;
  email: string;
  username: string | null;
  role: string;
  emailVerifiedAt: Date | null;
  twoFactorEnabled: boolean;
  createdAt: Date;
}): UserPublicInfo {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    username: u.username,
    role: u.role,
    emailVerified: Boolean(u.emailVerifiedAt),
    twoFactorEnabled: u.twoFactorEnabled,
    createdAt: u.createdAt,
  };
}

export async function register(input: z.infer<typeof registerSchema>, req: Request): Promise<UserPublicInfo> {
  const emailTaken = await prisma.user.findUnique({ where: { email: input.email }, select: { id: true } });
  if (emailTaken) {
    throw new ApiError(409, "EMAIL_EXISTS", "Email sudah terdaftar. Masuk atau gunakan email lain.");
  }
  if (input.username) {
    const usernameTaken = await prisma.user.findUnique({
      where: { username: input.username },
      select: { id: true },
    });
    if (usernameTaken) {
      throw new ApiError(409, "USERNAME_EXISTS", "Username sudah dipakai.");
    }
  }
  if (await isPasswordBreached(input.password)) {
    throw new ApiError(
      400,
      "PASSWORD_BREACHED",
      "Kata sandi ini pernah bocor di internet. Pilih kata sandi lain yang unik.",
    );
  }
  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: { name: input.name, email: input.email, username: input.username, passwordHash },
  });
  await issueEmailOtp(user.id, user.email, "EMAIL_VERIFY");
  await audit(user.id, "REGISTER", req);
  await migrateGuestCv(user.id, input.guestData);
  broadcastAdminEvent("admin:refresh", { reason: "register" });
  return toPublicInfo(user);
}

async function migrateGuestCv(
  userId: string,
  guestData: z.infer<typeof registerSchema>["guestData"] | undefined,
): Promise<void> {
  if (!guestData) return;
  const { cvDataSchema, cvThemeSchema, sanitizeSectionOrder } = await import("@skuy-cv/shared");
  const data = cvDataSchema.safeParse(guestData.data);
  const theme = cvThemeSchema.safeParse(guestData.theme);
  if (!data.success || !theme.success) return;
  const order = sanitizeSectionOrder(guestData.sectionOrder ?? [], data.data);
  await prisma.cv.create({
    data: {
      userId,
      title: guestData.title,
      data: JSON.parse(JSON.stringify(data.data)),
      theme: JSON.parse(JSON.stringify(theme.data)),
      sectionOrder: JSON.parse(JSON.stringify(order)),
      hidden: [],
    },
  });
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function login(input: z.infer<typeof loginSchema>, req: Request): Promise<AuthResult> {
  const { email, username } = normalizeIdentifier(input.identifier);
  const user = await prisma.user.findUnique({
    where: email ? { email } : { username: username ?? "" },
  });
  if (!user) {
    await verifyPassword(DUMMY_HASH, input.password);
    throw GENERIC_CREDENTIALS_ERROR;
  }
  if (user.status === "SUSPENDED") {
    throw new ApiError(403, "ACCOUNT_SUSPENDED", "Akun ini ditangguhkan. Hubungi dukungan.");
  }
  if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
    const minutes = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60_000);
    throw new ApiError(
      423,
      "ACCOUNT_LOCKED",
      `Terlalu banyak percobaan gagal. Akun terkunci sementara (${minutes} menit lagi).`,
    );
  }
  const valid = await verifyPassword(user.passwordHash ?? DUMMY_HASH, input.password);
  if (!valid) {
    const failedLogins = user.failedLogins + 1;
    const lock = failedLogins >= 10;
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLogins,
        lockedUntil: lock ? new Date(Date.now() + 15 * 60_000) : null,
      },
    });
    await prisma.loginEvent.create({
      data: {
        userId: user.id,
        ip: anonymizeIp(req.ip),
        userAgent: (req.headers["user-agent"] ?? "").slice(0, 250) || null,
        success: false,
        reason: lock ? "LOCKED" : "WRONG_PASSWORD",
      },
    });
    const delay = Math.min(250 * 2 ** Math.min(failedLogins, 5), 8000);
    await sleep(delay);
    throw lock
      ? new ApiError(
          423,
          "ACCOUNT_LOCKED",
          "Terlalu banyak percobaan gagal. Akun terkunci 15 menit.",
        )
      : GENERIC_CREDENTIALS_ERROR;
  }
  const portal = input.portal ?? "user";
  if ((portal === "admin") !== (user.role === "ADMIN")) {
    await audit(user.id, "LOGIN_PORTAL_MISMATCH", req, { portal });
    throw new ApiError(
      403,
      "PORTAL_ROLE_MISMATCH",
      portal === "admin"
        ? "Akun ini tidak memiliki akses administrator. Gunakan akun admin."
        : "Akun administrator harus masuk melalui portal admin.",
    );
  }
  if (user.twoFactorEnabled) {
    if (!input.twoFactorCode) throw new ApiError(401, "TWO_FACTOR_REQUIRED", "Masukkan kode autentikasi dua faktor.");
    const validCode = await verifyTwoFactorCode(user.id, user.totpSecretEnc, input.twoFactorCode);
    if (!validCode) throw new ApiError(401, "INVALID_TWO_FACTOR_CODE", "Kode autentikasi tidak valid atau sudah digunakan.");
  }
  await prisma.user.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: null } });
  await prisma.loginEvent.create({
    data: {
      userId: user.id,
      ip: anonymizeIp(req.ip),
      userAgent: (req.headers["user-agent"] ?? "").slice(0, 250) || null,
      success: true,
      reason: null,
    },
  });
  await audit(user.id, "LOGIN", req, { device: deviceNameFromUa(req.headers["user-agent"] ?? "") });
  const session = await createSession(user, req);
  broadcastAdminEvent("admin:refresh", { reason: "login" });
  return { user: toPublicInfo(user), accessToken: session.accessToken, refreshToken: session.refreshToken, sid: session.sid };
}

export async function refreshSession(
  sid: string,
  token: string,
  req: Request,
): Promise<AuthResult> {
  const session = await prisma.session.findUnique({
    where: { id: sid },
    include: { user: true },
  });
  if (!session || session.revokedAt) {
    throw new ApiError(401, "INVALID_REFRESH", "Sesi tidak dikenal");
  }
    const presentedHash = hashRefreshToken(token);
  if (!safeEqual(session.refreshTokenHash, presentedHash)) {
    const grace = recentRotations.get(session.id);
    const benignDuplicate =
      Boolean(grace) && safeEqual(grace!.oldHash, presentedHash) && grace!.until > Date.now();
    if (!benignDuplicate) {
      // Deteksi pemakaian ulang refresh token → cabut sesi (ASVS 3.3.2)
      await prisma.session.update({
        where: { id: session.id },
        data: { revokedAt: new Date(), revokedReason: "REUSE_DETECTED" },
      });
      await evictSessionCache(session.id);
      broadcastSessionRevoked(session.userId, session.id, "reuse");
      await audit(session.userId, "REFRESH_REUSE_DETECTED", req);
      throw new ApiError(401, "REFRESH_REUSED", "Sesi tidak valid, silakan masuk lagi");
    }
  }
  if (session.expiresAt.getTime() <= Date.now()) {
    await prisma.session.update({
      where: { id: session.id },
      data: { revokedAt: new Date(), revokedReason: "EXPIRED" },
    });
    await evictSessionCache(session.id);
    throw new ApiError(401, "SESSION_EXPIRED", "Sesi kedaluwarsa, silakan masuk lagi");
  }
    const newRefreshToken = randomToken(48);
  rememberRotation(session.id, session.refreshTokenHash);
  await prisma.session.update({
    where: { id: session.id },
    data: {
      refreshTokenHash: hashRefreshToken(newRefreshToken),
      lastSeenAt: new Date(),
      expiresAt: new Date(Date.now() + REFRESH_TTL_SEC * 1000),
      userAgent: (req.headers["user-agent"] ?? session.userAgent ?? "").slice(0, 250) || null,
    },
  });
  await cacheSessionActive(session.id, REFRESH_TTL_SEC);
  const authUser: AuthUser = {
    id: session.userId,
    sid: session.id,
    role: session.user.role,
    emailVerified: Boolean(session.user.emailVerifiedAt),
  };
  const accessToken = await signAccessToken(authUser);
  return { user: toPublicInfo(session.user), accessToken, refreshToken: newRefreshToken, sid: session.id };
}

export async function logoutCurrent(sid: string, req: Request): Promise<void> {
  const session = await prisma.session.updateMany({
    where: { id: sid, revokedAt: null },
    data: { revokedAt: new Date(), revokedReason: "USER_LOGOUT" },
  });
  if (session.count > 0) await evictSessionCache(sid);
  await audit(null, "LOGOUT", req, { sid });
}

export async function revokeSession(userId: string, sessionId: string, req: Request): Promise<void> {
  const session = await prisma.session.findFirst({ where: { id: sessionId, userId } });
  if (!session) throw new ApiError(404, "NOT_FOUND", "Sesi tidak ditemukan");
  await prisma.session.update({
    where: { id: sessionId },
    data: { revokedAt: new Date(), revokedReason: "REMOTE_LOGOUT" },
  });
  await evictSessionCache(sessionId);
  broadcastSessionRevoked(userId, sessionId, "remote");
  await audit(userId, "SESSION_REVOKED", req, { sessionId });
}

export async function revokeAllSessions(userId: string, req: Request): Promise<void> {
  const sessions = await prisma.session.findMany({
    where: { userId, revokedAt: null },
    select: { id: true },
  });
  await prisma.session.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date(), revokedReason: "LOGOUT_ALL" },
  });
  for (const s of sessions) {
    await evictSessionCache(s.id);
    broadcastSessionRevoked(userId, s.id, "all");
  }
  await audit(userId, "LOGOUT_ALL", req);
}

export async function listSessions(userId: string) {
  const sessions = await prisma.session.findMany({
    where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { lastSeenAt: "desc" },
    select: {
      id: true,
      deviceInfo: true,
      userAgent: true,
      lastSeenAt: true,
      createdAt: true,
      expiresAt: true,
    },
    take: 50,
  });
  const recentLogins = await prisma.loginEvent.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 10,
    select: { ip: true, userAgent: true, success: true, reason: true, createdAt: true },
  });
  return { sessions, recentLogins };
}

async function issueEmailOtp(userId: string, email: string, purpose: string): Promise<void> {
  const latest = await prisma.otpCode.findFirst({
    where: { userId, purpose, consumedAt: null },
    orderBy: { createdAt: "desc" },
  });
  if (latest && Date.now() - latest.createdAt.getTime() < 60_000) {
    throw new ApiError(
      429,
      "OTP_COOLDOWN",
      "Kode baru bisa diminta 60 detik setelah permintaan terakhir.",
    );
  }
  const code = otpCode();
  await prisma.otpCode.create({
    data: {
      userId,
      channel: "EMAIL",
      purpose,
      codeHash: sha256(peppered(code)),
      expiresAt: new Date(Date.now() + 10 * 60_000),
    },
  });
  const purposeLabel =
    purpose === "EMAIL_VERIFY" ? "Kode verifikasi email Anda:" : "Kode konfirmasi Anda:";
  await sendEmail({
    to: email,
    subject: "Skuy_CV — Kode verifikasi",
    html: otpEmailHtml(code, purposeLabel),
  });
  if (!config.RESEND_API_KEY) {
    logger.warn({ userId, purpose }, `[DEV OTP] kode untuk pengguna tercetak di email dev di atas`);
  }
}

export async function requestEmailOtp(userId: string, purpose: "EMAIL_VERIFY" = "EMAIL_VERIFY"): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(404, "NOT_FOUND", "Pengguna tidak ditemukan");
  await issueEmailOtp(user.id, user.email, purpose);
}

export async function confirmEmailOtp(userId: string, code: string, req: Request): Promise<UserPublicInfo> {
  const otp = await prisma.otpCode.findFirst({
    where: { userId, purpose: "EMAIL_VERIFY", consumedAt: null },
    orderBy: { createdAt: "desc" },
  });
  if (!otp) throw new ApiError(400, "OTP_NOT_FOUND", "Tidak ada kode aktif. Minta kode baru.");
  if (otp.expiresAt.getTime() < Date.now()) {
    throw new ApiError(400, "OTP_EXPIRED", "Kode kedaluwarsa. Minta kode baru.");
  }
  if (otp.attempts >= 5) {
    await prisma.otpCode.update({ where: { id: otp.id }, data: { consumedAt: new Date() } });
    throw new ApiError(429, "OTP_TOO_MANY_ATTEMPTS", "Terlalu banyak percobaan. Minta kode baru.");
  }
    if (!safeEqual(otp.codeHash, sha256(peppered(code)))) {
    await prisma.otpCode.update({ where: { id: otp.id }, data: { attempts: otp.attempts + 1 } });
    throw new ApiError(400, "OTP_INVALID", "Kode salah");
  }
  await prisma.otpCode.update({ where: { id: otp.id }, data: { consumedAt: new Date() } });
  const user = await prisma.user.update({
    where: { id: userId },
    data: { emailVerifiedAt: new Date() },
  });
  await audit(userId, "EMAIL_VERIFIED", req);
  return toPublicInfo(user);
}

export async function forgotPassword(emailInput: string, req: Request): Promise<void> {
  const email = emailInput.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  // Respons selalu sukses (anti user enumeration)
  if (!user) return;
  const token = randomToken(32);
  await prisma.otpCode.create({
    data: {
      userId: user.id,
      channel: "EMAIL",
      purpose: "PASSWORD_RESET",
      codeHash: sha256(peppered(token)),
      expiresAt: new Date(Date.now() + 30 * 60_000),
    },
  });
  const resetUrl = `${config.WEB_URL}/reset-password?token=${encodeURIComponent(token)}`;
  await sendEmail({ to: email, subject: "Skuy_CV — Reset kata sandi", html: resetPasswordEmailHtml(resetUrl) });
  await audit(user.id, "PASSWORD_RESET_REQUESTED", req);
}

export async function resetPassword(token: string, newPassword: string, req: Request): Promise<void> {
  // Cari OTP yang COCOK dengan token — bukan sekadar OTP terbaru global.
  // (Bug sebelumnya: hanya token reset terbaru di seluruh sistem yang valid.)
  const tokenHash = sha256(peppered(token));
  const otp = await prisma.otpCode.findFirst({
    where: { purpose: "PASSWORD_RESET", consumedAt: null, codeHash: tokenHash },
  });
  if (!otp || otp.expiresAt.getTime() < Date.now()) {
    throw new ApiError(400, "RESET_TOKEN_INVALID", "Tautan reset tidak valid atau kedaluwarsa");
  }
  if (await isPasswordBreached(newPassword)) {
    throw new ApiError(400, "PASSWORD_BREACHED", "Kata sandi ini pernah bocor di internet.");
  }
  await prisma.otpCode.update({ where: { id: otp.id }, data: { consumedAt: new Date() } });
  await prisma.user.update({
    where: { id: otp.userId },
    data: { passwordHash: await hashPassword(newPassword), failedLogins: 0, lockedUntil: null },
  });
  await revokeAllSessionsInternal(otp.userId);
  await audit(otp.userId, "PASSWORD_RESET", req);
}

async function revokeAllSessionsInternal(userId: string): Promise<void> {
  const sessions = await prisma.session.findMany({
    where: { userId, revokedAt: null },
    select: { id: true },
  });
  await prisma.session.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date(), revokedReason: "PASSWORD_CHANGED" },
  });
  for (const s of sessions) {
    await evictSessionCache(s.id);
    broadcastSessionRevoked(userId, s.id, "password");
  }
}

export async function deleteAccount(userId: string, password: string, req: Request): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(404, "NOT_FOUND", "Pengguna tidak ditemukan");
  const valid = await verifyPassword(user.passwordHash ?? DUMMY_HASH, password);
  if (!valid) throw new ApiError(401, "INVALID_CREDENTIALS", "Kata sandi salah");
  await revokeAllSessionsInternal(userId);
  await prisma.user.update({
    where: { id: userId },
    data: { deleteAfter: new Date(Date.now() + 7 * 24 * 60 * 60_000), status: "DELETION_PENDING" },
  });
  await audit(userId, "ACCOUNT_DELETION_SCHEDULED", req);
}

export async function me(userId: string): Promise<UserPublicInfo> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(404, "NOT_FOUND", "Pengguna tidak ditemukan");
  return toPublicInfo(user);
}

/** Pembersihan berkala: hard delete akun terjadwal + OTP/sesi kedaluwarsa. */
export async function cleanupExpired(): Promise<void> {
  const deletedUsers = await prisma.user.deleteMany({
    where: { deleteAfter: { lt: new Date() } },
  });
  await prisma.otpCode.deleteMany({ where: { expiresAt: { lt: new Date(Date.now() - 86_400_000) } } });
  await prisma.session.updateMany({
    where: { expiresAt: { lt: new Date() }, revokedAt: null },
    data: { revokedAt: new Date(), revokedReason: "EXPIRED_CLEANUP" },
  });
  if (deletedUsers.count > 0) {
    logger.info({ count: deletedUsers.count }, "hard delete akun terjadwal dijalankan");
  }
}


async function verifyTwoFactorCode(userId: string, encryptedSecret: string | null, code: string): Promise<boolean> {
  if (/^\d{6}$/.test(code) && encryptedSecret) {
    try {
      return authenticator.verify({ token: code, secret: decryptField(encryptedSecret) });
    } catch {
      return false;
    }
  }
  const backup = await prisma.backupCode.findUnique({ where: { codeHash: sha256(peppered(code)) } });
  if (!backup || backup.userId !== userId || backup.usedAt) return false;
  const consumed = await prisma.backupCode.updateMany({ where: { id: backup.id, usedAt: null }, data: { usedAt: new Date() } });
  return consumed.count === 1;
}

export async function startTwoFactorEnrollment(userId: string): Promise<{ secret: string; otpauthUrl: string }> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, twoFactorEnabled: true } });
  if (!user) throw new ApiError(404, "NOT_FOUND", "Pengguna tidak ditemukan");
  if (user.twoFactorEnabled) throw new ApiError(409, "TWO_FACTOR_ENABLED", "2FA sudah aktif");
  const secret = authenticator.generateSecret();
  await prisma.user.update({ where: { id: userId }, data: { totpSecretEnc: encryptField(secret) } });
  return { secret, otpauthUrl: authenticator.keyuri(user.email, "Skuy_CV", secret) };
}

export async function confirmTwoFactorEnrollment(userId: string, code: string): Promise<{ backupCodes: string[] }> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { totpSecretEnc: true, twoFactorEnabled: true } });
  if (!user?.totpSecretEnc) throw new ApiError(400, "TWO_FACTOR_SETUP_REQUIRED", "Mulai pengaturan 2FA terlebih dahulu");
  if (user.twoFactorEnabled) throw new ApiError(409, "TWO_FACTOR_ENABLED", "2FA sudah aktif");
  const secret = decryptField(user.totpSecretEnc);
  if (!authenticator.verify({ token: code, secret })) throw new ApiError(400, "INVALID_TWO_FACTOR_CODE", "Kode autentikasi tidak valid");
  const backupCodes = Array.from({ length: 10 }, () => randomToken(9).replace(/-/g, "A").replace(/_/g, "B").toUpperCase());
  await prisma.$transaction(async (tx) => {
    await tx.backupCode.deleteMany({ where: { userId } });
    await tx.backupCode.createMany({ data: backupCodes.map((backupCode) => ({ userId, codeHash: sha256(peppered(backupCode)) })) });
    await tx.user.update({ where: { id: userId }, data: { twoFactorEnabled: true } });
  });
  return { backupCodes };
}

export async function disableTwoFactor(userId: string, code: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { totpSecretEnc: true, twoFactorEnabled: true } });
  if (!user?.twoFactorEnabled || !user.totpSecretEnc) throw new ApiError(409, "TWO_FACTOR_DISABLED", "2FA belum aktif");
  if (!(await verifyTwoFactorCode(userId, user.totpSecretEnc, code))) throw new ApiError(401, "INVALID_TWO_FACTOR_CODE", "Kode autentikasi tidak valid");
  await prisma.$transaction([
    prisma.backupCode.deleteMany({ where: { userId } }),
    prisma.user.update({ where: { id: userId }, data: { twoFactorEnabled: false, totpSecretEnc: null } }),
  ]);
}
