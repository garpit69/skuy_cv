import { Router } from "express";
import { randomUUID } from "node:crypto";
import { createReadStream, existsSync, statSync } from "node:fs";
import path from "node:path";
import multer from "multer";
import sharp from "sharp";
import { asyncHandler, ApiError, ok } from "../middleware/errors.js";
import { requireAuth } from "../middleware/auth.js";
import { limiter } from "../middleware/rateLimit.js";
import { config } from "../config.js";
import { prisma } from "../lib/prisma.js";
import { logger } from "../lib/logger.js";
import { broadcastAdminEvent } from "../ws/index.js";

export const uploadRouter = Router();
uploadRouter.use(requireAuth);

const uploadLimiter = limiter({
  windowMs: 60_000,
  max: 10,
  name: "upload",
  keyFn: (req) => `upload:${req.user!.id}`,
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

/** Validasi magic byte — ekstensi/MIME dari klien tidak dipercaya. */
function validateMagicBytes(buf: Buffer): "jpeg" | "png" | "webp" {
  if (buf.length < 12) throw new ApiError(415, "INVALID_FILE", "File tidak dikenali");
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpeg";
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "png";
  }
  if (
    buf.slice(0, 4).toString("ascii") === "RIFF" &&
    buf.slice(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }
  throw new ApiError(415, "INVALID_FILE", "Hanya file JPG, PNG, atau WebP yang didukung");
}

uploadRouter.post(
  "/photo",
  uploadLimiter,
  upload.single("photo"),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new ApiError(400, "NO_FILE", "Pilih foto terlebih dahulu");
    validateMagicBytes(req.file.buffer);

    // Re-encode via sharp: membuang EXIF/metadata, menormalkan orientasi, resize.
    const processed = await sharp(req.file.buffer)
      .rotate()
      .resize(600, 600, { fit: "cover", position: "centre" })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();

    const id = randomUUID();
    const relPath = path.join("photos", `${id}.jpg`);
    const absPath = path.resolve(config.STORAGE_DIR, relPath);
    const { writeFile } = await import("node:fs/promises");
    await writeFile(absPath, processed, { mode: 0o600 });

    const photo = await prisma.photo.create({
      data: {
        id,
        userId: req.user!.id,
        path: relPath.split(path.sep).join("/"),
        size: processed.length,
      },
    });
    logger.info({ photoId: photo.id, size: processed.length }, "foto diproses");
    broadcastAdminEvent("admin:refresh", { reason: "photo" });
    ok(res, { id: photo.id }, 201);
  }),
);

uploadRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const photo = await prisma.photo.findUnique({ where: { id: req.params.id } });
    if (!photo || photo.userId !== req.user!.id) {
      throw new ApiError(404, "NOT_FOUND", "Foto tidak ditemukan");
    }
    const absPath = path.resolve(config.STORAGE_DIR, photo.path);
    if (!existsSync(absPath)) throw new ApiError(404, "NOT_FOUND", "Foto tidak ditemukan");
    const stat = statSync(absPath);
    res.setHeader("Content-Type", photo.mime);
    res.setHeader("Cache-Control", "private, max-age=86400");
    res.setHeader("Content-Length", stat.size);
    createReadStream(absPath).pipe(res);
  }),
);
