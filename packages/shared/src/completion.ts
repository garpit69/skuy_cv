import type { CvData, SectionId } from "./schema.js";
import { SECTION_LABELS } from "./schema.js";

export interface CompletionItem {
  id: SectionId | "profile" | "photo";
  label: string;
  done: boolean;
  tip: string;
}

export interface CompletionResult {
  percent: number;
  items: CompletionItem[];
  missingTips: string[];
}

const hasText = (s: string | undefined | null) => Boolean(s && s.trim().length > 0);

export function computeCompletion(cv: CvData): CompletionResult {
  const p = cv.profile;
  const items: CompletionItem[] = [
    {
      id: "profile",
      label: "Data pribadi & kontak",
      done: hasText(p.fullName) && (hasText(p.email) || hasText(p.phone)) && hasText(p.city),
      tip: "Lengkapi nama, kota, dan minimal satu kontak (email/HP).",
    },
    {
      id: "summary",
      label: SECTION_LABELS.summary,
      done: hasText(cv.summary),
      tip: "Tulis 2–4 kalimat ringkasan yang menyebut peran target dan pencapaian utama.",
    },
    {
      id: "experiences",
      label: SECTION_LABELS.experiences,
      done: cv.experiences.some((e) => hasText(e.role) && e.bullets.filter(hasText).length >= 2),
      tip: "Isi minimal 1 pengalaman dengan 2+ poin pencapaian terukur (angka bila bisa).",
    },
    {
      id: "education",
      label: SECTION_LABELS.education,
      done: cv.education.length > 0 && hasText(cv.education[0]?.institution),
      tip: "Tambahkan pendidikan terakhir Anda.",
    },
    {
      id: "skills",
      label: SECTION_LABELS.skills,
      done: cv.skills.filter((s) => hasText(s.name)).length >= 3,
      tip: "Cantumkan minimal 3 keahlian relevan dengan posisi tujuan.",
    },
    {
      id: "projects",
      label: SECTION_LABELS.projects,
      done: cv.projects.length > 0,
      tip: "Proyek/portofolio sangat membantu fresh graduate — tambahkan 1–3 proyek.",
    },
    {
      id: "certifications",
      label: SECTION_LABELS.certifications,
      done: cv.certifications.length > 0,
      tip: "Sertifikasi/sertifikat pelatihan menambah kredibilitas (opsional).",
    },
    {
      id: "organizations",
      label: SECTION_LABELS.organizations,
      done: cv.organizations.length > 0,
      tip: "Pengalaman organisasi relevan untuk pelamar CPNS/BUMN (opsional).",
    },
    {
      id: "languages",
      label: SECTION_LABELS.languages,
      done: cv.languages.length > 0,
      tip: "Sebutkan bahasa yang Anda kuasai beserta levelnya.",
    },
    {
      id: "photo",
      label: "Foto profil",
      done: Boolean(p.photoId),
      tip: "Foto profesional (opsional, sembunyikan bila perusahaan tidak meminta).",
    },
  ];

  const doneCount = items.filter((i) => i.done).length;
  const percent = Math.round((doneCount / items.length) * 100);
  return {
    percent,
    items,
    missingTips: items.filter((i) => !i.done && ["profile", "summary", "experiences", "education", "skills"].includes(i.id)).map((i) => i.tip),
  };
}

export function estimatePageCount(cv: CvData): number {
  let lines = 4;
  for (const s of [cv.experiences, cv.education, cv.projects, cv.organizations, cv.certifications, cv.languages, cv.references]) {
    for (const item of s as Record<string, unknown>[]) {
      const bullets = (item.bullets as string[] | undefined) ?? (item.highlights as string[] | undefined) ?? [];
      lines += 2 + bullets.filter(hasText).length;
    }
  }
  lines += cv.skills.length > 0 ? 2 : 0;
  lines += hasText(cv.summary) ? 3 : 0;
  for (const c of cv.customSections) {
    lines += c.kind === "bullets" ? 2 + c.bullets.length : 4;
  }
  return Math.max(1, Math.ceil(lines / 44));
}
