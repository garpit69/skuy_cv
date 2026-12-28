import { Router } from "express";
import { z } from "zod";
import { asyncHandler, ApiError, ok, validate } from "../middleware/errors.js";
import { requireAuth } from "../middleware/auth.js";
import { limiter } from "../middleware/rateLimit.js";
import { prisma } from "../lib/prisma.js";
import { safeFetchText, stripHtml } from "../lib/safeFetch.js";
import {
  cvDataSchema,
  cvThemeSchema,
  cvToPlainText,
  computeCompletion,
  estimatePageCount,
  sanitizeSectionOrder,
} from "@skuy-cv/shared";
import { getTemplate } from "@skuy-cv/templates";

export const atsRouter = Router();
atsRouter.use(requireAuth);

const atsLimiter = limiter({
  windowMs: 60_000,
  max: 6,
  name: "ats",
  keyFn: (req) => `ats:${req.user!.id}`,
});

const atsSchema = z
  .object({
    cvId: z.string().min(1).max(64),
    jobDescription: z.string().max(20_000).optional(),
    jobUrl: z.string().max(2000).optional(),
  })
  .refine((v) => Boolean(v.jobDescription || v.jobUrl), {
    message: "Isi deskripsi lowongan atau URL lowongan",
  });

const STOPWORDS = new Set([
  "yang","dan","di","ke","dari","untuk","dengan","pada","adalah","akan","atau","juga","bisa","dapat",
  "harus","telah","oleh","sebagai","itu","ini","para","kami","kita","saya","anda","mereka","tidak",
  "the","and","for","with","you","are","our","this","that","have","will","from","your","all","can",
  "has","been","their","they","its","not","but","was","were","who","what","when","where","how","why",
  "work","working","team","role","job","perusahaan","kandidat","pelamar","lowongan","posisi","minima",
  "pengalaman","tahun","minimal","maksimal","sesuai","terkait","bertanggung","jawab","melakukan",
  "a","an","in","on","at","to","of","by","or","as","be","we","us","he","she","it","is","am","do",
  "does","done","able","must","should","would","could","may","might","more","most","other","others",
  "new","using","use","used","including","include","includes","etc","such","per","via","into","over",
  "experience","years","year","skills","skill","abilities","ability","requirements","requirement",
]);

function extractKeywords(text: string, limit = 60): Array<{ word: string; count: number }> {
  const words = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}+#. ]/gu, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^[.+#]+|[.+#]+$/g, ""))
    .filter((w) => w.length >= 3 && w.length <= 40 && !STOPWORDS.has(w) && !/^\d+$/.test(w));
  const counts = new Map<string, number>();
  for (const w of words) counts.set(w, (counts.get(w) ?? 0) + 1);
  return [...counts.entries()]
    .filter(([, c]) => c >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word, count]) => ({ word, count }));
}

atsRouter.post(
  "/score",
  atsLimiter,
  validate(atsSchema),
  asyncHandler(async (req, res) => {
    const cv = await prisma.cv.findFirst({
      where: { id: req.body.cvId, userId: req.user!.id, archived: false },
    });
    if (!cv) throw new ApiError(404, "NOT_FOUND", "CV tidak ditemukan");
    const data = cvDataSchema.parse(cv.data);
    const theme = cvThemeSchema.parse(cv.theme);
    const sectionOrder = sanitizeSectionOrder(
      Array.isArray(cv.sectionOrder) ? (cv.sectionOrder as string[]) : [],
      data,
    );

    let jdText = req.body.jobDescription ?? "";
    if (req.body.jobUrl) {
      const html = await safeFetchText(req.body.jobUrl, {
        maxBytes: 1_000_000,
        timeoutMs: 8000,
      });
      jdText += " " + stripHtml(html);
    }
    if (jdText.trim().length < 100) {
      throw new ApiError(400, "JD_TOO_SHORT", "Deskripsi lowongan terlalu pendek untuk dianalisis");
    }

    const cvText = cvToPlainText(data, sectionOrder).toLowerCase();
    const jdKeywords = extractKeywords(jdText, 40);
    const matched: string[] = [];
    const missing: Array<{ word: string; count: number }> = [];
    for (const kw of jdKeywords) {
      if (cvText.includes(kw.word)) matched.push(kw.word);
      else missing.push(kw);
    }
    const coverage = jdKeywords.length > 0 ? matched.length / jdKeywords.length : 0;

    const bullets = data.experiences.flatMap((e) => e.bullets.filter(Boolean));
    const quantified = bullets.filter((b) => /\d/.test(b)).length;
    const weakPhrases = bullets.filter((b) =>
      /(bertanggung jawab(?: atas)?|responsible for|membantu|helped|menangani|handle)/i.test(b),
    ).length;

    const completion = computeCompletion(data);
    const pages = estimatePageCount(data);
    const readabilityNotes: string[] = [];
    if (pages > 2) readabilityNotes.push("CV melebihi 2 halaman — pertimbangkan memangkas ke pengalaman paling relevan.");
    if (bullets.length > 0 && quantified / bullets.length < 0.5) {
      readabilityNotes.push(`Hanya ${quantified}/${bullets.length} poin pencapaian yang memuat angka. Tambahkan hasil terukur.`);
    }
    if (weakPhrases > 0) {
      readabilityNotes.push(`${weakPhrases} poin memakai frasa lemah (mis. "bertanggung jawab atas"). Ubah menjadi pencapaian terukur.`);
    }
    const activeTpl = theme.templateId ? getTemplate(theme.templateId) : null;
    if (activeTpl && !activeTpl.atsFriendly) {
      readabilityNotes.push("Template saat ini tidak sepenuhnya ramah ATS — gunakan template kategori ATS atau Kreatif ATS-Safe untuk lamaran via portal.");
    }

    const score = Math.round(
      Math.min(100, coverage * 60 + (quantified / Math.max(1, bullets.length)) * 15 + (completion.percent / 100) * 15 + (pages <= 2 ? 10 : 0)),
    );

    ok(res, {
      score,
      keywordCoveragePercent: Math.round(coverage * 100),
      matchedKeywords: matched,
      missingKeywords: missing.slice(0, 20),
      readabilityNotes,
      pages,
      completionPercent: completion.percent,
    });
  }),
);
