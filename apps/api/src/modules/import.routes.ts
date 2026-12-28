import { Router } from "express";
import multer from "multer";
import { asyncHandler, ApiError, ok } from "../middleware/errors.js";
import { requireAuth } from "../middleware/auth.js";
import { limiter } from "../middleware/rateLimit.js";

export const importRouter = Router();
importRouter.use(requireAuth);

const importLimiter = limiter({
  windowMs: 60_000,
  max: 5,
  name: "import",
  keyFn: (req) => `import:${req.user!.id}`,
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

function validateFileMagic(buf: Buffer): "pdf" | "docx" {
  if (buf.length < 8) throw new ApiError(415, "INVALID_FILE", "File tidak dikenali");
  if (buf.slice(0, 4).toString("ascii") === "%PDF") return "pdf";
  if (buf[0] === 0x50 && buf[1] === 0x4b) return "docx";
  throw new ApiError(415, "INVALID_FILE", "Hanya file PDF atau DOCX yang didukung");
}

/**
 * Impor CV tahap 1: ekstraksi teks dari PDF/DOCX di memori (tanpa exec, tanpa jaringan).
 * Pemetaan ke data terstruktur dilakukan pengguna di editor dengan bantuan heuristik.
 */
importRouter.post(
  "/cv",
  importLimiter,
  upload.single("file"),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new ApiError(400, "NO_FILE", "Unggah file CV terlebih dahulu");
    const kind = validateFileMagic(req.file.buffer);
    let text = "";
    if (kind === "pdf") {
      const pdfParse = (await import("pdf-parse")).default;
      const result = await pdfParse(req.file.buffer);
      text = result.text ?? "";
    } else {
      const mammoth = await import("mammoth");
      const result = await mammoth.extractRawText({ buffer: req.file.buffer });
      text = result.value ?? "";
    }
    text = text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    if (text.length < 50) {
      throw new ApiError(422, "TEXT_EMPTY", "Tidak dapat mengekstrak teks dari file ini");
    }
    if (text.length > 100_000) text = text.slice(0, 100_000);

    const email = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/)?.[0] ?? "";
    const phone = text.match(/(\+62|62|0)8[\d\s-]{6,14}/)?.[0] ?? "";
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
    const fullName = lines.find((l) => l.length >= 3 && l.length <= 60 && /^[A-Za-zÀ-ÿ .,']+$/.test(l)) ?? "";

    const sectionKeywords: Array<[string, RegExp]> = [
      ["experiences", /(pengalaman kerja|work experience|riwayat pekerjaan|pengalaman profesional)/i],
      ["education", /(pendidikan|education|riwayat pendidikan|academic)/i],
      ["skills", /(keahlian|keterampilan|skills|kompetensi)/i],
      ["certifications", /(sertifikasi|sertifikat|pelatihan|certification|training)/i],
      ["organizations", /(organisasi|kegiatan|organization)/i],
      ["languages", /(bahasa|language)/i],
    ];
    const detectedSections = sectionKeywords
      .filter(([, re]) => re.test(text))
      .map(([id]) => id);

    ok(res, { text, suggested: { fullName, email, phone }, detectedSections, kind });
  }),
);
