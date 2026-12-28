import { Router } from "express";
import { z } from "zod";
import { asyncHandler, ApiError, ok, validate } from "../middleware/errors.js";
import { requireAuth } from "../middleware/auth.js";
import { limiter } from "../middleware/rateLimit.js";
import { config } from "../config.js";
import { logger } from "../lib/logger.js";

export const aiRouter = Router();
aiRouter.use(requireAuth);

const aiLimiter = limiter({
  windowMs: 60_000,
  max: 10,
  name: "ai",
  keyFn: (req) => `ai:${req.user!.id}`,
});

const improveSchema = z
  .object({
    consent: z.literal(true, {
      errorMap: () => ({ message: "Persetujuan pengiriman teks ke layanan AI wajib dicentang" }),
    }),
    bullet: z.string().trim().min(5).max(500),
    role: z.string().max(120).optional(),
  })
  .strict();

const SYSTEM_PROMPT = `Anda adalah asisten penulisan CV yang jujur dan skeptis.
Tugas: membantu mengubah deskripsi tugas menjadi pencapaian terukur.
ATURAN KETAT:
1. JANGAN PERNAH mengarang angka, pencapaian, atau fakta yang tidak ada di teks pengguna.
2. Jika tidak ada angka/hasil, ajukan 1-2 pertanyaan balik singkat (mis. "Berapa persen peningkatannya? Berapa banyak pelanggan terdampak?").
3. Gunakan bahasa Indonesia ringkas, format kalimat pencapaian: kata kerja aksi + objek + hasil terukur.
4. Maksimal 3 saran. Tandai saran yang butuh data tambahan dengan [DATA?].
Keluaran: JSON {"suggestions": string[], "questions": string[]}`;

async function callAi(userPrompt: string): Promise<{ suggestions: string[]; questions: string[] }> {
  const baseUrl = config.AI_BASE_URL ?? "https://api.openai.com/v1";
  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: config.AI_MODEL,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.4,
      max_tokens: 500,
      response_format: { type: "json_object" },
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    logger.error({ status: res.status }, "AI provider error");
    throw new ApiError(502, "AI_ERROR", "Layanan AI sedang bermasalah");
  }
  const json = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = json.choices?.[0]?.message?.content ?? "{}";
  try {
    const parsed = JSON.parse(content) as { suggestions?: string[]; questions?: string[] };
    return {
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 3) : [],
      questions: Array.isArray(parsed.questions) ? parsed.questions.slice(0, 2) : [],
    };
  } catch {
    return { suggestions: [], questions: [] };
  }
}

/**
 * Fitur AI selalu: (a) opt-in per permintaan via consent, (b) menandai hasil AI
 * agar pengguna tahu mana konten bantuan AI, (c) prompt mencegah karangan.
 */
aiRouter.post(
  "/improve-bullet",
  aiLimiter,
  validate(improveSchema),
  asyncHandler(async (req, res) => {
    if (!config.OPENAI_API_KEY) {
      throw new ApiError(
        501,
        "AI_NOT_CONFIGURED",
        "Fitur AI belum diaktifkan di server ini. Hubungi admin atau isi OPENAI_API_KEY.",
      );
    }
    const prompt = `Posisi: ${req.body.role ?? "(tidak disebut)"}\nPoin CV mentah:\n${req.body.bullet}`;
    const result = await callAi(prompt);
    ok(res, { ...result, aiGenerated: true, notice: "Hasil AI — verifikasi kebenaran setiap angka sebelum dipakai." });
  }),
);
