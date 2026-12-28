import { z } from "zod";

import type { Request } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { logger } from "../lib/logger.js";
import { ApiError } from "../middleware/errors.js";
import { anonymizeIp, newSlug, peppered, safeEqual, sha256 } from "../lib/crypto.js";
import { broadcastAdminEvent, broadcastUserEvent } from "../ws/index.js";
import {
  cvDataSchema,
  cvThemeSchema,
  sanitizeSectionOrder,
  type CvData,
  type CvTheme,
} from "@skuy-cv/shared";

async function audit(
  userId: string,
  action: string,
  req: Request,
  meta: Record<string, unknown> = {},
): Promise<void> {
  await prisma.auditLog
    .create({
      data: { userId, action, ip: anonymizeIp(req.ip), meta: JSON.parse(JSON.stringify(meta)) },
    })
    .catch((err) => logger.error({ err }, "gagal menulis audit log"));
}

interface CvRow {
  id: string;
  userId: string;
  title: string;
  data: unknown;
  theme: unknown;
  sectionOrder: unknown;
  hidden: unknown;
  publicEnabled?: boolean;
  publicSlug?: string | null;
  publicExpiresAt?: Date | null;
  publicPasswordHash?: string | null;
  revision: number;
}

function parseRow(row: CvRow): {
  id: string;
  title: string;
  data: CvData;
  theme: CvTheme;
  sectionOrder: string[];
  hidden: string[];
  revision: number;
} {
  const data = cvDataSchema.parse(row.data);
  const theme = cvThemeSchema.parse(row.theme);
  const orderRaw = Array.isArray(row.sectionOrder) ? row.sectionOrder : [];
  const hidden = Array.isArray(row.hidden) ? row.hidden.filter((h) => typeof h === "string") : [];
  return {
    id: row.id,
    title: row.title,
    data,
    theme,
    sectionOrder: sanitizeSectionOrder(orderRaw as string[], data),
    hidden: hidden as string[],
    revision: row.revision,
  };
}

async function getOwnedCv(cvId: string, userId: string): Promise<CvRow> {
  const cv = await prisma.cv.findFirst({
    where: { id: cvId, userId, archived: false },
  });
  if (!cv) throw new ApiError(404, "NOT_FOUND", "CV tidak ditemukan");
  return cv as unknown as CvRow;
}

export const createCvSchema = z.object({
  title: z.string().trim().max(120).optional(),
  templateId: z.string().trim().max(40).optional(),
  guestData: z
    .object({
      title: z.string().max(120).default("CV Saya"),
      data: z.unknown(),
      theme: z.unknown(),
      sectionOrder: z.array(z.string()).max(40).default([]),
    })
    .optional(),
});

export const updateCvSchema = z
  .object({
    title: z.string().trim().min(1).max(120).optional(),
    data: cvDataSchema.optional(),
    theme: cvThemeSchema.optional(),
    sectionOrder: z.array(z.string()).max(40).optional(),
    hidden: z.array(z.string()).max(40).optional(),
    revision: z.number().int().min(0).optional(),
    snapshot: z.boolean().optional(),
  })
  .strict();

export const shareSchema = z
  .object({
    enabled: z.boolean().optional(),
    password: z.string().max(120).optional().nullable(),
    expiresInHours: z.number().int().min(1).max(24 * 30).optional().nullable(),
    regenerateSlug: z.boolean().optional(),
  })
  .strict();

export async function listCvs(userId: string, archived = false) {
  const cvs = await prisma.cv.findMany({
    where: { userId, archived },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      revision: true,
      publicEnabled: true,
      publicSlug: true,
      createdAt: true,
      updatedAt: true,
      data: true,
      theme: true,
    },
  });
  const { computeCompletion } = await import("@skuy-cv/shared");
  return cvs.map((cv) => {
    const parsed = cvDataSchema.safeParse(cv.data);
    return {
      id: cv.id,
      title: cv.title,
      revision: cv.revision,
      publicEnabled: cv.publicEnabled,
      publicSlug: cv.publicSlug,
      createdAt: cv.createdAt,
      updatedAt: cv.updatedAt,
      completion: parsed.success ? computeCompletion(parsed.data).percent : 0,
      templateId: parsed.success ? cvThemeSchema.parse(cv.theme).templateId : "ats-klasik",
    };
  });
}

export async function createCv(
  userId: string,
  input: z.infer<typeof createCvSchema>,
  req: Request,
) {
  const { emptyCv, defaultTheme, defaultSectionOrder } = await import("@skuy-cv/shared");
  let title = input.title ?? "CV Saya";
  let data: CvData = emptyCv();
  let theme: CvTheme = defaultTheme(input.templateId ? { templateId: input.templateId } : {});
  let sectionOrder: string[] = defaultSectionOrder();

  if (input.guestData) {
    const parsedData = cvDataSchema.safeParse(input.guestData.data);
    const parsedTheme = cvThemeSchema.safeParse(input.guestData.theme);
    if (parsedData.success && parsedTheme.success) {
      title = input.title ?? input.guestData.title;
      data = parsedData.data;
      theme = input.templateId
        ? { ...parsedTheme.data, templateId: input.templateId }
        : parsedTheme.data;
      sectionOrder = sanitizeSectionOrder(input.guestData.sectionOrder ?? [], data);
    }
  }

  const cv = await prisma.cv.create({
    data: {
      userId,
      title,
      data: JSON.parse(JSON.stringify(data)),
      theme: JSON.parse(JSON.stringify(theme)),
      sectionOrder: JSON.parse(JSON.stringify(sectionOrder)),
      hidden: [],
    },
  });
  await audit(userId, "CV_CREATED", req, { cvId: cv.id });
  broadcastUserEvent(userId, "cvs:changed", { cvId: cv.id });
  broadcastAdminEvent("admin:refresh", { reason: "cv_created" });
  return parseRow(cv as unknown as CvRow);
}

export async function getCv(cvId: string, userId: string) {
  const row = await getOwnedCv(cvId, userId);
  return parseRow(row);
}

export interface SaveResult {
  ok: true;
  revision: number;
}

export interface ConflictResult {
  ok: false;
  conflict: true;
  revision: number;
  data: CvData;
  theme: CvTheme;
  sectionOrder: string[];
  hidden: string[];
}

export async function saveCvUpdate(
  userId: string,
  cvId: string,
  patch: z.infer<typeof updateCvSchema>,
  req: Request,
  viaWs = false,
): Promise<SaveResult | ConflictResult> {
  const row = await getOwnedCv(cvId, userId);
  const current = parseRow(row);
  if (patch.revision !== undefined && patch.revision !== current.revision) {
    return { ...current, ok: false, conflict: true, revision: current.revision };
  }
    const data = patch.data ?? current.data;
  const theme = patch.theme ?? current.theme;
  const order = sanitizeSectionOrder(patch.sectionOrder ?? current.sectionOrder, data);
  const hidden = (patch.hidden ?? current.hidden).filter((h) => typeof h === "string");

  // Bandingkan-dan-set atomik: dua request paralel dengan revisi sama tidak
  // boleh sama-sama menang (cegah lost update).
  const write = await prisma.cv.updateMany({
    where: { id: cvId, userId, revision: current.revision },
    data: {
      title: patch.title ?? current.title,
      data: JSON.parse(JSON.stringify(data)),
      theme: JSON.parse(JSON.stringify(theme)),
      sectionOrder: JSON.parse(JSON.stringify(order)),
      hidden: JSON.parse(JSON.stringify(hidden)),
      revision: { increment: 1 },
    },
  });
  if (write.count === 0) {
    const fresh = parseRow(await getOwnedCv(cvId, userId));
    return { ...fresh, ok: false, conflict: true, revision: fresh.revision };
  }
  const updated = await prisma.cv.findUniqueOrThrow({ where: { id: cvId } });
  if (patch.snapshot) {
    await prisma.cvVersion.create({
      data: {
        cvId,
        revision: updated.revision,
        data: updated.data as Prisma.InputJsonValue,
        theme: updated.theme as Prisma.InputJsonValue,
        sectionOrder: updated.sectionOrder as Prisma.InputJsonValue,
        hidden: updated.hidden as Prisma.InputJsonValue,
      },
    });
  }
  if (!viaWs) {
    await audit(userId, "CV_UPDATED", req, { cvId, revision: updated.revision });
    broadcastUserEvent(userId, "cv:updated", {
      cvId,
      title: updated.title,
      revision: updated.revision,
      data,
      theme,
      sectionOrder: order,
      hidden,
    });
    broadcastUserEvent(userId, "cvs:changed", { cvId });
  }
  return { ok: true, revision: updated.revision };
}

export async function deleteCv(userId: string, cvId: string, req: Request) {
  const row = await getOwnedCv(cvId, userId);
  await prisma.cv.delete({ where: { id: row.id } });
  await audit(userId, "CV_DELETED", req, { cvId });
  broadcastUserEvent(userId, "cvs:changed", { cvId });
  broadcastAdminEvent("admin:refresh", { reason: "cv_deleted" });
  return { deleted: true };
}

export async function duplicateCv(userId: string, cvId: string, req: Request) {
  const row = await getOwnedCv(cvId, userId);
  const current = parseRow(row);
  const cv = await prisma.cv.create({
    data: {
      userId,
      title: `${current.title} (salinan)`.slice(0, 120),
      data: JSON.parse(JSON.stringify(current.data)),
      theme: JSON.parse(JSON.stringify(current.theme)),
      sectionOrder: JSON.parse(JSON.stringify(current.sectionOrder)),
      hidden: JSON.parse(JSON.stringify(current.hidden)),
    },
  });
  await audit(userId, "CV_DUPLICATED", req, { fromCvId: cvId, cvId: cv.id });
  broadcastUserEvent(userId, "cvs:changed", { cvId: cv.id });
  broadcastAdminEvent("admin:refresh", { reason: "cv_duplicated" });
  return parseRow(cv as unknown as CvRow);
}

export async function archiveCv(userId: string, cvId: string, archived: boolean, req: Request) {
  const cv = await prisma.cv.findFirst({ where: { id: cvId, userId } });
  if (!cv) throw new ApiError(404, "NOT_FOUND", "CV tidak ditemukan");
  if (cv.archived === archived) return { archived };

  await prisma.cv.update({
    where: { id: cvId },
    data: { archived },
  });
  await audit(userId, archived ? "CV_ARCHIVED" : "CV_RESTORED", req, { cvId });
  broadcastUserEvent(userId, "cvs:changed", { cvId });
  broadcastAdminEvent("admin:refresh", { reason: archived ? "cv_archived" : "cv_restored" });
  return { archived };
}

export async function listVersions(userId: string, cvId: string) {
  await getOwnedCv(cvId, userId);
  return prisma.cvVersion.findMany({
    where: { cvId },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: { id: true, revision: true, createdAt: true },
  });
}

export async function snapshotVersion(userId: string, cvId: string, req: Request) {
  const row = await getOwnedCv(cvId, userId);
  const current = parseRow(row);
  const version = await prisma.cvVersion.create({
    data: {
      cvId,
      revision: current.revision,
      data: JSON.parse(JSON.stringify(current.data)),
      theme: JSON.parse(JSON.stringify(current.theme)),
      sectionOrder: JSON.parse(JSON.stringify(current.sectionOrder)),
      hidden: JSON.parse(JSON.stringify(current.hidden)),
    },
  });
  await audit(userId, "CV_VERSION_SNAPSHOT", req, { cvId, versionId: version.id });
  return { id: version.id, revision: version.revision, createdAt: version.createdAt };
}

export async function restoreVersion(userId: string, cvId: string, versionId: string, req: Request) {
  const row = await getOwnedCv(cvId, userId);
  const version = await prisma.cvVersion.findFirst({
    where: { id: versionId, cvId: row.id },
  });
  if (!version) throw new ApiError(404, "NOT_FOUND", "Versi tidak ditemukan");
  const updated = await prisma.cv.update({
    where: { id: cvId },
    data: {
      data: version.data as Prisma.InputJsonValue,
      theme: version.theme as Prisma.InputJsonValue,
      sectionOrder: version.sectionOrder as Prisma.InputJsonValue,
      hidden: version.hidden as Prisma.InputJsonValue,
      revision: { increment: 1 },
    },
  });
  await audit(userId, "CV_VERSION_RESTORED", req, { cvId, versionId });
  broadcastUserEvent(userId, "cvs:changed", { cvId });
  const restored = parseRow(updated as unknown as CvRow);
  broadcastUserEvent(userId, "cv:updated", {
    cvId,
    title: restored.title,
    revision: restored.revision,
    data: restored.data,
    theme: restored.theme,
    sectionOrder: restored.sectionOrder,
    hidden: restored.hidden,
  });
  return restored;
}

export async function getShare(userId: string, cvId: string) {
  const row = await getOwnedCv(cvId, userId);
  return {
    enabled: Boolean(row.publicEnabled),
    slug: row.publicSlug ?? null,
    expiresAt: row.publicExpiresAt ?? null,
    hasPassword: Boolean(row.publicPasswordHash),
  };
}

export async function updateShare(
  userId: string,
  cvId: string,
  input: z.infer<typeof shareSchema>,
  req: Request,
) {
  const row = await getOwnedCv(cvId, userId);
  if (input.enabled === true) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { emailVerifiedAt: true },
    });
    if (!user?.emailVerifiedAt) {
      throw new ApiError(403, "EMAIL_NOT_VERIFIED", "Verifikasi email sebelum mengaktifkan tautan publik.");
    }
  }
  const data: Record<string, unknown> = {};
  if (input.enabled !== undefined) data.publicEnabled = input.enabled;
  if (input.password !== undefined) {
    data.publicPasswordHash = input.password ? sha256(peppered(input.password)) : null;
  }
  if (input.expiresInHours !== undefined) {
    data.publicExpiresAt = input.expiresInHours
      ? new Date(Date.now() + input.expiresInHours * 3_600_000)
      : null;
  }
  if (input.regenerateSlug || (input.enabled && !row.publicSlug)) {
    data.publicSlug = newSlug(10);
  }
  const updated = await prisma.cv.update({ where: { id: cvId }, data });
  await audit(userId, "CV_SHARE_UPDATED", req, {
    cvId,
    enabled: updated.publicEnabled,
    hasPassword: Boolean(updated.publicPasswordHash),
  });
  broadcastUserEvent(userId, "cvs:changed", { cvId });
  return {
    enabled: updated.publicEnabled,
    slug: updated.publicSlug,
    expiresAt: updated.publicExpiresAt,
    hasPassword: Boolean(updated.publicPasswordHash),
  };
}

export async function getPublicCv(slug: string, password?: string) {
  const cv = await prisma.cv.findUnique({ where: { publicSlug: slug } });
  if (!cv || !cv.publicEnabled) {
    throw new ApiError(404, "NOT_FOUND", "CV tidak ditemukan");
  }
  if (cv.publicExpiresAt && cv.publicExpiresAt.getTime() < Date.now()) {
    throw new ApiError(410, "LINK_EXPIRED", "Tautan CV ini sudah kedaluwarsa");
  }
    if (cv.publicPasswordHash) {
    if (!password || !safeEqual(sha256(peppered(password)), cv.publicPasswordHash)) {
      throw new ApiError(401, "PASSWORD_REQUIRED", "CV ini terproteksi sandi");
    }
  }
  return parseRow(cv as unknown as CvRow);
}
