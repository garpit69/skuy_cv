import { chmodSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { chromium, type Browser } from "playwright";
import {
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
} from "docx";
import { config } from "../config.js";
import { logger } from "../lib/logger.js";
import { Semaphore } from "../lib/sem.js";
import { prisma } from "../lib/prisma.js";
import { renderCvHtml } from "@skuy-cv/templates";
import { cvToPlainText, type CvData, type CvTheme, LANGUAGE_LEVEL_LABELS } from "@skuy-cv/shared";

let browserPromise: Promise<Browser> | null = null;
const semaphore = new Semaphore(config.EXPORT_MAX_CONCURRENT);

export class PdfRendererUnavailableError extends Error {
  constructor() {
    super("PDF renderer tidak tersedia pada server ini.");
    this.name = "PdfRendererUnavailableError";
  }
}

async function launchPdfBrowser(): Promise<Browser> {
  const args = ["--disable-dev-shm-usage", "--font-render-hinting=none"];
  try {
    return await chromium.launch({ args });
  } catch (chromiumError) {
    const channels =
      process.platform === "win32"
        ? (["msedge", "chrome"] as const)
        : (["chrome", "msedge"] as const);
    const fallbackErrors: Array<{ channel: string; error: unknown }> = [];

    for (const channel of channels) {
      try {
        const browser = await chromium.launch({ channel, args });
        logger.warn({ channel }, "Menggunakan browser sistem sebagai renderer PDF");
        return browser;
      } catch (error) {
        fallbackErrors.push({ channel, error });
      }
    }

    logger.error(
      { chromiumError, fallbackErrors },
      "Chromium dan browser sistem tidak tersedia untuk ekspor PDF",
    );
    throw new PdfRendererUnavailableError();
  }
}

function getBrowser(): Promise<Browser> {
  browserPromise ??= launchPdfBrowser().catch((err) => {
    browserPromise = null;
    throw err;
  });
  return browserPromise;
}

/** Tutup Chromium saat server dimatikan agar tidak jadi proses zombie. */
export async function closeExportBrowser(): Promise<void> {
  if (!browserPromise) return;
  const pending = browserPromise;
  browserPromise = null;
  await pending.then((browser) => browser.close()).catch(() => undefined);
}

async function loadPhotoDataUri(photoId: string | null, userId: string): Promise<string | null> {
  if (!photoId) return null;
  if (photoId.startsWith("data:image/")) return photoId;
  const photo = await prisma.photo.findUnique({ where: { id: photoId } });
  // Cegah IDOR: hanya pemilik foto yang boleh menyematkannya ke ekspor.
  if (!photo || photo.userId !== userId) return null;
  const file = path.resolve(config.STORAGE_DIR, photo.path);
  if (!existsSync(file)) return null;
  const buf = readFileSync(file);
  return `data:image/jpeg;base64,${buf.toString("base64")}`;
}

export interface RenderInput {
  templateId: string;
  data: CvData;
  theme: CvTheme;
  sectionOrder: string[];
  hidden: string[];
  /** Pemilik CV — dipakai untuk memverifikasi kepemilikan foto profil. */
  userId: string;
}

/**
 * Render CV menjadi PDF melalui headless Chromium.
 * HTML sepenuhnya berasal dari template internal (bukan input pengguna),
 * foto disematkan sebagai data URI → tanpa permintaan jaringan saat render.
 */
export async function renderCvPdf(input: RenderInput): Promise<Buffer> {
  const release = await semaphore.acquire();
  try {
    const photoUrl = await loadPhotoDataUri(input.data.profile.photoId, input.userId);
    const html = renderCvHtml(
      input.templateId,
      input.data,
      input.theme,
      input.sectionOrder,
      input.hidden,
      photoUrl,
    );
    const browser = await getBrowser();
    const page = await browser.newPage({ viewport: { width: 1240, height: 1754 } });
    let exportTimeout: ReturnType<typeof setTimeout> | undefined;
    try {
      await page.setContent(html, { waitUntil: "load", timeout: config.EXPORT_TIMEOUT_MS });
      const pdfBuffer = await Promise.race([
        page.pdf({
          format: "A4",
          printBackground: true,
          margin: { top: 0, right: 0, bottom: 0, left: 0 },
        }),
        new Promise<never>((_resolve, reject) => {
          exportTimeout = setTimeout(
            () => reject(new Error("Ekspor PDF melewati batas waktu")),
            config.EXPORT_TIMEOUT_MS,
          );
        }),
      ]);
      return Buffer.from(pdfBuffer);
    } finally {
      if (exportTimeout) clearTimeout(exportTimeout);
      await page.close().catch(() => undefined);
    }
  } finally {
    release();
  }
}

export function renderCvTxt(input: RenderInput): Buffer {
  const text = cvToPlainText(input.data, input.sectionOrder, {
    privacyMode: input.theme.privacyMode,
    hiddenSections: input.hidden,
  });
  return Buffer.from(text, "utf8");
}

const H = (text: string) =>
  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 120 },
    children: [new TextRun({ text, bold: true, size: 26 })],
  });

const P = (text: string, opts: { bold?: boolean; italics?: boolean } = {}) =>
  new Paragraph({
    spacing: { after: 60 },
    children: [
      new TextRun({
        text,
        bold: opts.bold,
        italics: opts.italics,
        size: 21,
      }),
    ],
  });

const B = (text: string) =>
  new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 40 },
    children: [new TextRun({ text, size: 21 })],
  });

/** DOCX yang dapat diedit di Microsoft Word — layout sederhana agar aman ATS. */
export async function renderCvDocx(input: RenderInput): Promise<Buffer> {
  const { data, theme } = input;
  const p = data.profile;
  const privacy = theme.privacyMode;
  const children: Paragraph[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      heading: HeadingLevel.TITLE,
      children: [new TextRun({ text: p.fullName || "Nama Anda", bold: true, size: 40 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: p.title, size: 24 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: [
            p.email,
            p.phone,
            [p.city, p.province].filter(Boolean).join(", "),
            ...(privacy ? [] : [p.website, p.linkedin, p.github]),
          ]
            .filter(Boolean)
            .join(" • "),
          size: 20,
        }),
      ],
    }),
  ];

  const sections: Array<[string, string, Paragraph[]]> = [
    ["summary", "Ringkasan Profil", data.summary ? [P(data.summary)] : []],
    [
      "experiences",
      "Pengalaman Kerja",
      data.experiences.flatMap((e) => [
        P(`${e.role}${e.company ? ` — ${e.company}` : ""}`, { bold: true }),
        P(
          [e.location, e.start, e.current ? "Sekarang" : e.end].filter(Boolean).join(" • "),
          { italics: true },
        ),
        ...e.bullets.filter(Boolean).map(B),
      ]),
    ],
    [
      "education",
      "Pendidikan",
      data.education.flatMap((e) => [
        P(
          `${[e.degree, e.field].filter(Boolean).join(" — ") || e.institution}${
            e.institution ? ` — ${e.institution}` : ""
          }`,
          { bold: true },
        ),
        P([e.start, e.end].filter(Boolean).join(" – ") + (e.gpa ? ` | IPK ${e.gpa}` : ""), {
          italics: true,
        }),
        ...e.highlights.filter(Boolean).map(B),
      ]),
    ],
    ["skills", "Keahlian", data.skills.length ? [P(data.skills.map((s) => s.name).join(", "))] : []],
    [
      "projects",
      "Proyek",
      data.projects.flatMap((pr) => [
        P(`${pr.name}${pr.role ? ` — ${pr.role}` : ""}`, { bold: true }),
        ...(pr.url ? [P(pr.url, { italics: true })] : []),
        ...(pr.description ? [P(pr.description)] : []),
        ...pr.bullets.filter(Boolean).map(B),
      ]),
    ],
    [
      "certifications",
      "Sertifikasi & Pelatihan",
      data.certifications.flatMap((c) => [
        P(c.name, { bold: true }),
        P([c.issuer, c.issueDate, c.credentialId].filter(Boolean).join(" • "), { italics: true }),
      ]),
    ],
    [
      "organizations",
      "Organisasi",
      data.organizations.flatMap((o) => [
        P(`${o.role}${o.name ? ` — ${o.name}` : ""}`, { bold: true }),
        P([o.start, o.end].filter(Boolean).join(" – "), { italics: true }),
        ...(o.description ? [P(o.description)] : []),
      ]),
    ],
    [
      "languages",
      "Bahasa",
      data.languages.map((l) => P(`${l.name} — ${LANGUAGE_LEVEL_LABELS[l.level]}`)),
    ],
    [
      "references",
      "Referensi",
      data.references.flatMap((r) => [
        P(r.name, { bold: true }),
        P(
          [r.position, r.company, ...(privacy ? [] : [r.contact])].filter(Boolean).join(" • "),
          { italics: true },
        ),
      ]),
    ],
  ];

  const hiddenSet = new Set(input.hidden ?? []);
  const rendererMap = new Map(sections.map(([id, title, paras]) => [id, { title, paras }]));
  for (const id of input.sectionOrder) {
    if (hiddenSet.has(id)) continue;
    const sec = rendererMap.get(id);
    if (sec && sec.paras.length > 0) {
      children.push(H(sec.title));
      children.push(...sec.paras);
      continue;
    }
    const custom = data.customSections.find((c) => c.id === id);
    if (custom && (custom.kind === "text" ? custom.content : custom.bullets.some(Boolean))) {
      children.push(H(custom.title));
      if (custom.kind === "text") children.push(P(custom.content));
      else children.push(...custom.bullets.filter(Boolean).map(B));
    }
  }

  const doc = new Document({
    creator: "Skuy_CV",
    title: "CV",
    sections: [{ properties: {}, children }],
  });
  const buffer = await Packer.toBuffer(doc);
  return Buffer.from(buffer);
}

export function safeFileName(title: string): string {
  const clean = title
    .replace(/[^\p{L}\p{N} _-]/gu, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60);
  return clean || "cv";
}

/** Pastikan folder penyimpanan unggahan privat tersedia. */
export function ensureStorageDir(): void {
  const photos = path.resolve(config.STORAGE_DIR, "photos");
  mkdirSync(photos, { recursive: true });
  try {
    chmodSync(photos, 0o700);
  } catch {
    // Windows mengabaikan permission POSIX
  }
}
