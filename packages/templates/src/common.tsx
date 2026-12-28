import React, { type CSSProperties, type ReactNode } from "react";
import type { CvData, CvTheme, Profile } from "@skuy-cv/shared";
import {
  SECTION_LABELS,
  SECTION_LABELS_EN,
  EMPLOYMENT_TYPE_LABELS,
  EMPLOYMENT_TYPE_LABELS_EN,
  LANGUAGE_LEVEL_LABELS,
  LANGUAGE_LEVEL_LABELS_EN,
  type SectionId,
  type EmploymentType,
  type LanguageLevel,
} from "@skuy-cv/shared";

export interface TemplateProps {
  data: CvData;
  theme: CvTheme;
  sectionOrder: string[];
  hidden: string[];
  photoUrl?: string | null;
  lang?: "id" | "en";
}

export function getSectionLabels(lang: "id" | "en" = "id"): Record<SectionId, string> {
  return lang === "en" ? SECTION_LABELS_EN : SECTION_LABELS;
}

export function getEmploymentLabels(lang: "id" | "en" = "id"): Record<EmploymentType, string> {
  return lang === "en" ? EMPLOYMENT_TYPE_LABELS_EN : EMPLOYMENT_TYPE_LABELS;
}

export function getLanguageLabels(lang: "id" | "en" = "id"): Record<LanguageLevel, string> {
  return lang === "en" ? LANGUAGE_LEVEL_LABELS_EN : LANGUAGE_LEVEL_LABELS;
}

export const FONT_STACKS: Record<string, string> = {
  sans: "-apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  serif: "Georgia, 'Times New Roman', Times, serif",
};

export function cssVars(theme: CvTheme): CSSProperties {
  return {
    ["--t-primary" as string]: theme.color,
    ["--t-font" as string]: FONT_STACKS[theme.fontFamily] ?? FONT_STACKS.sans,
    ["--t-fs" as string]: `${(10.5 * theme.fontScale).toFixed(2)}pt`,
    ["--t-lh" as string]: "1.5",
    ["--t-gap" as string]: `${(13 * theme.spacing).toFixed(1)}pt`,
    ["--t-m" as string]: `${(42 * theme.spacing).toFixed(1)}pt`,
  };
}

export function fmtDate(d: string, lang: "id" | "en" = "id"): string {
  if (!d) return "";
  const [y, m, day] = d.split("-");
  if (!y) return "";
  if (!m) return y;
  const date = new Date(Number(y), Number(m) - 1, Number(day || 1));
  if (Number.isNaN(date.getTime())) return d;
  return new Intl.DateTimeFormat(lang === "en" ? "en-US" : "id-ID", { month: "short", year: "numeric" }).format(date);
}

export function dateRange(start: string, end: string, current = false, lang: "id" | "en" = "id"): string {
  const s = fmtDate(start, lang);
  const e = current ? (lang === "en" ? "Present" : "Sekarang") : fmtDate(end, lang);
  return [s, e].filter(Boolean).join(" – ");
}

export function contactItems(p: Profile, privacy: boolean): string[] {
  const items = [p.email, p.phone].filter(Boolean);
  const loc = [p.city, p.province].filter(Boolean).join(", ");
  if (loc) items.push(loc);
  if (!privacy) items.push(...[p.website, p.linkedin, p.github].filter(Boolean));
  if (!privacy && p.address) items.push(p.address);
  return items;
}

export function contactInline(p: Profile, privacy: boolean): string {
  return contactItems(p, privacy).join(" • ");
}

export function Bullets({ items, className = "" }: { items: string[]; className?: string }) {
  const list = items.filter((b) => b.trim().length > 0);
  if (list.length === 0) return null;
  return (
    <ul className={className}>
      {list.map((b, i) => (
        <li key={i}>{b}</li>
      ))}
    </ul>
  );
}

export interface SectionRendererMap {
  [key: string]: () => ReactNode | null;
}

/**
 * Merender bagian sesuai urutan pengguna, melewati bagian tersembunyi
 * dan bagian kosong (penting untuk ATS agar tidak ada heading tanpa isi).
 */
export function renderOrderedSections(
  props: TemplateProps,
  renderers: SectionRendererMap,
  renderCustom: (id: string) => ReactNode | null,
): ReactNode[] {
  const out: ReactNode[] = [];
  const { sectionOrder, hidden, data } = props;
  for (const id of sectionOrder) {
    if (hidden.includes(id)) continue;
    const renderer = renderers[id];
    if (renderer) {
      const node = renderer();
      if (node !== null) out.push(<div key={id} className="cv-section">{node}</div>);
      continue;
    }
    const custom = data.customSections.find((c) => c.id === id);
    if (custom) {
      const node = renderCustom(id);
      if (node !== null) out.push(<div key={id} className="cv-section">{node}</div>);
    }
  }
  return out;
}

export function isEmptyCustom(cv: CvData, id: string): boolean {
  const c = cv.customSections.find((x) => x.id === id);
  if (!c) return true;
  return c.kind === "text" ? !c.content.trim() : c.bullets.every((b) => !b.trim());
}

export const BASE_CSS = `
.cv { box-sizing: border-box; }
.cv *, .cv *::before, .cv *::after { box-sizing: inherit; }
.cv { --t-photo-inset: var(--t-m); position: relative; width: 210mm; min-height: 296mm; margin: 0 auto; background: #fff; color: #111827;
  font-family: var(--t-font); font-size: var(--t-fs); line-height: var(--t-lh);
  padding: var(--t-m); overflow-wrap: break-word; }
.cv.t-cpns-bumn { --t-photo-inset: calc(var(--t-m) - 6pt); }
.cv.t-kreatif, .cv.t-kreatif-studio { --t-photo-inset: 0pt; }
.cv p, .cv ul { margin: 0; }
.cv ul { padding-left: 1.1em; list-style: disc; }
.cv li { margin-bottom: 0.15em; }
.cv a { color: inherit; text-decoration: none; }
.cv-section { margin-bottom: var(--t-gap); break-inside: avoid-page; }
.cv-section:last-child { margin-bottom: 0; }
.cv-empty-hint { color: #9ca3af; font-style: italic; }
.cv .cv-photo-top-left { order: -1; margin-right: 14pt; margin-left: 0; }
.cv .cv-photo-top-right { order: 2; margin-left: 14pt; margin-right: 0; }
.cv .cv-photo-top-center { margin: 0 auto 10pt; display: block; }
.cv .cv-photo-custom:hover { outline: 2px dashed var(--t-primary, #0f766e); outline-offset: 2px; cursor: grab; }
.cv .cv-header:has(.cv-photo-top-left) { flex-direction: row-reverse; justify-content: flex-end; }
.cv .cv-header:has(.cv-photo-top-center) { flex-direction: column; text-align: center; align-items: center; }
@page { size: A4; margin: 0; }
@media print { .cv { box-shadow: none !important; } }
`;

export function Photo({
  props,
  className,
  style,
}: {
  props: TemplateProps;
  className?: string;
  style?: CSSProperties;
}) {
  if (!props.theme.showPhoto || !props.photoUrl) return null;

  const { photoPosition = "top-right", photoX = 82, photoY = 3, photoShape = "rounded", photoSize = 90 } = props.theme;

  const borderRadius =
    photoShape === "circle" ? "50%" : photoShape === "square" ? "2px" : "12px";

  const isCustom = photoPosition === "custom";
  const pageWidthMm = 210;
  const pageHeightMm = 297;
  const photoWidthMm = (photoSize * 25.4) / 96;
  const photoXmm = Math.min(
    Math.max(0, (photoX / 100) * pageWidthMm),
    pageWidthMm - photoWidthMm,
  );
  const photoYmm = Math.min(
    Math.max(0, (photoY / 100) * pageHeightMm),
    pageHeightMm - photoWidthMm - (10 * 25.4) / 96,
  );
  const floatsLeft = photoXmm < pageWidthMm / 2;

  const customStyle: CSSProperties = isCustom
    ? {
        display: "block",
        float: floatsLeft ? "left" : "right",
        width: `${photoSize}px`,
        height: `${photoSize}px`,
        objectFit: "cover",
        borderRadius,
        marginTop: `calc(${photoYmm.toFixed(2)}mm - var(--t-photo-inset))`,
        marginLeft: floatsLeft
          ? `calc(${photoXmm.toFixed(2)}mm - var(--t-photo-inset))`
          : "0",
        marginRight: floatsLeft
          ? "8pt"
          : `calc(${(pageWidthMm - photoXmm - photoWidthMm).toFixed(2)}mm - var(--t-photo-inset))`,
        boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
        ...style,
      }
    : {
        width: `${photoSize}px`,
        height: `${photoSize}px`,
        objectFit: "cover",
        borderRadius,
        flexShrink: 0,
        ...style,
      };

  return (
    <img
      className={`${className ?? "cv-photo"} ${isCustom ? "cv-photo-custom" : `cv-photo-${photoPosition}`}`}
      src={props.photoUrl}
      alt="Foto Profil"
      style={customStyle}
      data-photo-position={photoPosition}
    />
  );
}
