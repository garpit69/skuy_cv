import type { CvData, CvTheme } from "./schema.js";
import { computeCompletion, estimatePageCount } from "./completion.js";
import { sanitizeSectionOrder } from "./defaults.js";
import { cvToPlainText } from "./text.js";

export interface ScreeningCheck {
  id: string;
  label: string;
  passed: boolean;
  score: number;
  maxScore: number;
  tip: string;
}

export interface AtsReadinessResult {
  score: number;
  grade: "excellent" | "good" | "needs-work";
  gradeLabel: string;
  pages: number;
  completionPercent: number;
  quantifiedBullets: number;
  totalBullets: number;
  weakPhrasesCount: number;
  keywordCoveragePercent: number | null;
  matchedKeywords: string[];
  missingKeywords: string[];
  checks: ScreeningCheck[];
}

const SCREENING_STOPWORDS = new Set([
  "yang", "dan", "di", "ke", "dari", "untuk", "dengan", "pada", "adalah", "akan", "atau", "juga",
  "bisa", "dapat", "harus", "telah", "oleh", "sebagai", "itu", "ini", "para", "kami", "kita",
  "saya", "anda", "mereka", "tidak", "the", "and", "for", "with", "you", "are", "our", "this",
  "that", "have", "will", "from", "your", "all", "can", "has", "been", "their", "they", "its",
  "not", "but", "was", "were", "who", "what", "when", "where", "how", "why", "work", "working",
  "team", "role", "job", "perusahaan", "kandidat", "pelamar", "lowongan", "posisi", "minimal",
  "maksimal", "sesuai", "terkait", "bertanggung", "jawab", "melakukan", "pengalaman", "tahun",
  "skills", "skill", "experience", "years", "year", "requirements", "requirement", "into",
  "over", "using", "such", "more", "most", "other", "able", "must", "should", "would",
]);

function extractTargetKeywords(text: string): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}+#. ]/gu, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^[.+#]+|[.+#]+$/g, ""))
    .filter((w) => w.length >= 2 && w.length <= 40 && !SCREENING_STOPWORDS.has(w) && !/^\d+$/.test(w));

  const seen = new Map<string, number>();
  for (const w of words) {
    seen.set(w, (seen.get(w) ?? 0) + 1);
  }
  return [...seen.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 25)
    .map(([w]) => w);
}

/**
 * Evaluasi kesiapan ATS di sisi klien berdasarkan data dan template CV.
 */
export function evaluateAtsReadiness(
  data: CvData,
  theme: CvTheme,
  opts: {
    templateAtsFriendly?: boolean;
    jobDescription?: string;
    lang?: "id" | "en";
    sectionOrder?: string[];
  } = {},
): AtsReadinessResult {
  const lang = opts.lang ?? "id";
  const isEn = lang === "en";
  const completion = computeCompletion(data);
  const pages = estimatePageCount(data);

  const p = data.profile;
  const hasContact =
    p.fullName.trim().length >= 2 &&
    (p.email.trim().length >= 5 || p.phone.trim().length >= 6) &&
    (p.title.trim().length >= 2 || data.experiences.length > 0);

  const summaryLen = data.summary.trim().length;
  const hasStrongSummary = summaryLen >= 80 && summaryLen <= 600;

  const expBullets = data.experiences.flatMap((e) => e.bullets.filter((b) => b.trim().length > 0));
  const projBullets = data.projects.flatMap((pr) => pr.bullets.filter((b) => b.trim().length > 0));
  const allBullets = [...expBullets, ...projBullets];

  const quantifiedBullets = allBullets.filter((b) => /(\d|%|rp|usd|\$|x\b)/i.test(b)).length;
  const weakPhrasesCount = allBullets.filter((b) =>
    /(bertanggung jawab(?: atas)?|responsible for|membantu|helped|menangani|tugas saya)/i.test(b),
  ).length;

  const skillCount = data.skills.filter((s) => s.name.trim().length > 0).length;
  const isTemplateFriendly = opts.templateAtsFriendly ?? theme.templateId !== "europass";

  // 1. Struktur Template & Parsing (20 poin)
  const structureScore = isTemplateFriendly ? 20 : 12;

  // 2. Identitas & Kontak ATS (15 poin)
  const contactScore = hasContact ? 15 : p.fullName.trim() ? 8 : 0;

  // 3. Ringkasan Profil & Kata Kunci Peran (15 poin)
  const summaryScore = hasStrongSummary ? 15 : summaryLen > 20 ? 9 : 0;

  // 4. Dampak Terukur / Angka Pencapaian (20 poin)
  const quantRatio = allBullets.length > 0 ? quantifiedBullets / allBullets.length : 0;
  const quantScore =
    allBullets.length === 0 ? 0 : Math.min(20, Math.round(quantRatio * 24) + (weakPhrasesCount === 0 ? 4 : 0));

  // 5. Kelengkapan Keahlian & Pendidikan (15 poin)
  const skillEduScore =
    (skillCount >= 5 ? 10 : Math.min(10, skillCount * 2)) +
    (data.education.length > 0 && data.education[0]?.institution.trim() ? 5 : 0);

  // 6. Keterbacaan & Kepadatan Halaman <= 2 (15 poin)
  const pageScore = pages <= 2 ? 15 : 7;

  // Hitung kecocokan kata kunci lowongan jika pengguna memasukkan target lowongan
  let keywordCoveragePercent: number | null = null;
  let matchedKeywords: string[] = [];
  let missingKeywords: string[] = [];

  const jd = opts.jobDescription?.trim() ?? "";
  if (jd.length >= 12) {
    const keywords = extractTargetKeywords(jd);
    const effectiveOrder = sanitizeSectionOrder(opts.sectionOrder ?? [], data);
    const cvText = cvToPlainText(data, effectiveOrder).toLowerCase();
    for (const kw of keywords) {
      if (cvText.includes(kw)) matchedKeywords.push(kw);
      else missingKeywords.push(kw);
    }
    keywordCoveragePercent = keywords.length > 0 ? Math.round((matchedKeywords.length / keywords.length) * 100) : 100;
  }

  let totalScore = Math.min(100, structureScore + contactScore + summaryScore + quantScore + skillEduScore + pageScore);
  if (keywordCoveragePercent !== null) {
    // Padukan 70% skor struktur/konten CV + 30% kecocokan kata kunci lowongan
    totalScore = Math.min(100, Math.round(totalScore * 0.7 + keywordCoveragePercent * 0.3));
  }

  const grade: AtsReadinessResult["grade"] =
    totalScore >= 80 ? "excellent" : totalScore >= 60 ? "good" : "needs-work";

  const gradeLabel = isEn
    ? grade === "excellent"
      ? "Strong ATS Readiness"
      : grade === "good"
      ? "Ready with Minor Polish"
      : "Needs Optimization"
    : grade === "excellent"
    ? "Sangat Siap untuk Screening"
    : grade === "good"
    ? "Layak Kirim (Perlu Poles)"
    : "Perlu Optimasi Konten";

  const checks: ScreeningCheck[] = [
    {
      id: "structure",
      label: isEn ? "ATS-Parseable DOM Structure" : "Struktur DOM Terbaca Mesin ATS",
      passed: isTemplateFriendly,
      score: structureScore,
      maxScore: 20,
      tip: isTemplateFriendly
        ? isEn
          ? "Template uses pure selectable text & clean heading hierarchy."
          : "Template memakai teks murni terseleksi & urutan baca yang valid untuk mesin screening."
        : isEn
        ? "Switch to an ATS or Creative-ATS-Safe template for online portal submissions."
        : "Pilih kategori ATS atau Kreatif ATS-Safe agar terbaca sempurna oleh sistem portal.",
    },
    {
      id: "contact",
      label: isEn ? "Contact & Target Role Header" : "Identitas, Kontak & Posisi Target",
      passed: hasContact,
      score: contactScore,
      maxScore: 15,
      tip: hasContact
        ? isEn
          ? "Name, contact info, and target role are clear."
          : "Nama lengkap, kontak aktif, dan posisi target sudah terbaca jelas."
        : isEn
        ? "Fill in full name, active email/WhatsApp, and target position."
        : "Lengkapi nama lengkap, email/WhatsApp aktif, dan jabatan target.",
    },
    {
      id: "summary",
      label: isEn ? "Concise Profile Summary" : "Ringkasan Profil Terarah",
      passed: hasStrongSummary,
      score: summaryScore,
      maxScore: 15,
      tip: hasStrongSummary
        ? isEn
          ? "Summary length is ideal for 6-second recruiter scan."
          : "Panjang ringkasan ideal untuk pemindaian cepat 6 detik oleh rekruter."
        : isEn
        ? "Write 2–4 strong sentences (80–600 characters) highlighting core impact."
        : "Tulis 2–4 kalimat ringkasan (80–600 karakter) yang menonjolkan keahlian inti.",
    },
    {
      id: "quantified",
      label: isEn ? "Quantified Achievements & Action Verbs" : "Pencapaian Terukur & Kata Kerja Aktif",
      passed: allBullets.length >= 2 && quantRatio >= 0.35 && weakPhrasesCount === 0,
      score: quantScore,
      maxScore: 20,
      tip:
        allBullets.length === 0
          ? isEn
            ? "Add experience or project bullet points with measurable numbers."
            : "Tambahkan poin pengalaman atau proyek dengan angka hasil kerja."
          : weakPhrasesCount > 0
          ? isEn
            ? `Replace ${weakPhrasesCount} passive phrase(s) (e.g. "responsible for") with action verbs & metrics.`
            : `Ubah ${weakPhrasesCount} frasa pasif (mis. "bertanggung jawab") menjadi kata kerja aktif & angka.`
          : quantRatio < 0.35
          ? isEn
            ? `${quantifiedBullets}/${allBullets.length} bullets include metrics. Aim for at least 40% with numbers (%, Rp, users).`
            : `Baru ${quantifiedBullets}/${allBullets.length} poin memuat angka. Tambahkan target/persentase agar menonjol.`
          : isEn
          ? `${quantifiedBullets}/${allBullets.length} bullets contain measurable metrics.`
          : `${quantifiedBullets}/${allBullets.length} poin pencapaian sudah memuat data terukur.`,
    },
    {
      id: "skills",
      label: isEn ? "Skills & Education Coverage" : "Kelengkapan Keahlian & Pendidikan",
      passed: skillCount >= 5 && data.education.length > 0,
      score: skillEduScore,
      maxScore: 15,
      tip:
        skillCount >= 5 && data.education.length > 0
          ? isEn
            ? `${skillCount} relevant skills and education history detected.`
            : `${skillCount} keahlian relevan dan riwayat pendidikan terdeteksi.`
          : isEn
          ? "List at least 5 relevant skills and your latest education."
          : "Cantumkan minimal 5 keahlian relevan dan riwayat pendidikan terakhir.",
    },
    {
      id: "pages",
      label: isEn ? "Optimal Page Density (1–2 Pages)" : "Kepadatan Halaman Ideal (1–2 Hal)",
      passed: pages <= 2,
      score: pageScore,
      maxScore: 15,
      tip:
        pages <= 2
          ? isEn
            ? `Estimated ${pages} A4 page(s) — optimal for recruiter review.`
            : `Estimasi ${pages} halaman A4 — proporsional dan nyaman dibaca rekruter.`
          : isEn
          ? `Estimated ${pages} pages — condense older roles to stay within 1–2 pages.`
          : `Estimasi ${pages} halaman — ringkas poin lama agar tetap maksimal 2 halaman.`,
    },
  ];

  return {
    score: totalScore,
    grade,
    gradeLabel,
    pages,
    completionPercent: completion.percent,
    quantifiedBullets,
    totalBullets: allBullets.length,
    weakPhrasesCount,
    keywordCoveragePercent,
    matchedKeywords: matchedKeywords.slice(0, 15),
    missingKeywords: missingKeywords.slice(0, 15),
    checks,
  };
}
