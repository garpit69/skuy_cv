import type { ComponentType } from "react";
import type { TemplateProps } from "./common.js";
import { AtsKlasik, atsKlasikCss } from "./templates/ats-klasik.js";
import { AtsModern, atsModernCss } from "./templates/ats-modern.js";
import { Harvard, harvardCss } from "./templates/harvard.js";
import { Europass, europassCss } from "./templates/europass.js";
import { CpnsBumn, cpnsBumnCss } from "./templates/cpns-bumn.js";
import { AtsMinimalis, atsMinimalisCss } from "./templates/ats-minimalis.js";
import { Eksekutif, eksekutifCss } from "./templates/eksekutif.js";
import { Teknologi, teknologiCss } from "./templates/teknologi.js";
import { Casual, casualCss } from "./templates/casual.js";
import { Kreatif, kreatifCss } from "./templates/kreatif.js";
import { KreatifStudio, kreatifStudioCss } from "./templates/kreatif-studio.js";
import { KreatifPortofolio, kreatifPortofolioCss } from "./templates/kreatif-portofolio.js";
import { KreatifMinimal, kreatifMinimalCss } from "./templates/kreatif-minimal.js";

export type TemplateCategory = "ats" | "kreatif" | "khusus";

export interface TemplateCategoryInfo {
  id: TemplateCategory;
  labelId: string;
  labelEn: string;
  descId: string;
  descEn: string;
}

export const TEMPLATE_CATEGORIES: TemplateCategoryInfo[] = [
  {
    id: "ats",
    labelId: "ATS & Profesional",
    labelEn: "ATS & Professional",
    descId: "Format satu kolom teruji untuk portal rekrutmen dan perusahaan korporat.",
    descEn: "Tested single-column layouts for recruitment portals and corporate hiring.",
  },
  {
    id: "kreatif",
    labelId: "Kreatif & Casual",
    labelEn: "Creative & Casual",
    descId: "Desain visual modern dengan struktur DOM linear yang memudahkan pembacaan ATS.",
    descEn: "Modern visual designs with a linear DOM structure designed for ATS readability.",
  },
  {
    id: "khusus",
    labelId: "CPNS / BUMN & Global",
    labelEn: "Gov / SOE & Global",
    descId: "Standar instansi pemerintah Indonesia (CPNS/BUMN) dan format internasional Eropa.",
    descEn: "Indonesian government/SOE (CPNS/BUMN) standards and European formats.",
  },
];

export interface TemplateDef {
  id: string;
  name: string;
  category: TemplateCategory;
  description: string;
  descriptionEn: string;
  tags: string[];
  atsFriendly: boolean;
  recommendedFor: string;
  recommendedForEn: string;
  css: string;
  Component: ComponentType<TemplateProps>;
}

export const TEMPLATES: TemplateDef[] = [
  {
    id: "ats-klasik",
    name: "ATS Klasik",
    category: "ats",
    description:
      "Satu kolom, serif, tanpa tabel dan grafis — paling aman untuk sistem screening otomatis (ATS).",
    descriptionEn:
      "Single-column serif layout without tables or complex graphics — safest for automated ATS screening.",
    tags: ["ATS", "1 kolom", "serif"],
    atsFriendly: true,
    recommendedFor: "Semua industri, portal lamaran besar",
    recommendedForEn: "All industries, enterprise job portals",
    css: atsKlasikCss,
    Component: AtsKlasik,
  },
  {
    id: "ats-modern",
    name: "ATS Modern",
    category: "ats",
    description:
      "Satu kolom dengan aksen warna dan chip keahlian — tetap ramah ATS namun lebih segar.",
    descriptionEn:
      "Single-column layout with clean color accents and skill pills — ATS-safe with a fresh look.",
    tags: ["ATS", "warna", "sans-serif"],
    atsFriendly: true,
    recommendedFor: "Startup, teknologi, fresh graduate",
    recommendedForEn: "Startups, tech roles, fresh graduates",
    css: atsModernCss,
    Component: AtsModern,
  },
  {
    id: "ats-minimalis",
    name: "ATS Minimalis",
    category: "ats",
    description:
      "Tata letak ringkas dengan indikator aksen garis vertikal, tipografi seimbang dan rasio ruang optimal.",
    descriptionEn:
      "Compact layout with vertical accent markers, balanced typography, and clean whitespace.",
    tags: ["ATS", "minimalis", "modern"],
    atsFriendly: true,
    recommendedFor: "Korporat, perbankan, konsultan, profesional modern",
    recommendedForEn: "Corporate, banking, consulting, modern professionals",
    css: atsMinimalisCss,
    Component: AtsMinimalis,
  },
  {
    id: "eksekutif",
    name: "Eksekutif",
    category: "ats",
    description:
      "Desain editorial terstruktur dengan nama terpusat, garis pemisah ganda, dan kesan kepemimpinan formal.",
    descriptionEn:
      "Structured editorial layout with centered name header, double rules, and executive presence.",
    tags: ["ATS", "manajerial", "formal"],
    atsFriendly: true,
    recommendedFor: "Manajer, eksekutif, hukum, keuangan, posisi senior",
    recommendedForEn: "Managers, executives, legal, finance, senior roles",
    css: eksekutifCss,
    Component: Eksekutif,
  },
  {
    id: "teknologi",
    name: "Teknologi & Dev",
    category: "ats",
    description:
      "Format khusus developer dan profesional IT: chip stack teknologi monospace dan penekanan tautan proyek.",
    descriptionEn:
      "Tailored for developers & IT pros: monospace tech stack chips and prominent project links.",
    tags: ["ATS", "programmer", "monospace"],
    atsFriendly: true,
    recommendedFor: "Software Engineer, DevOps, Data Scientist, Tech Lead",
    recommendedForEn: "Software Engineers, DevOps, Data Scientists, Tech Leads",
    css: teknologiCss,
    Component: Teknologi,
  },
  {
    id: "harvard",
    name: "Harvard",
    category: "ats",
    description:
      "Gaya akademik klasik: nama terpusat, heading bergaris, formal dan konservatif.",
    descriptionEn:
      "Classic academic style: centered name, underlined headings, formal and conservative.",
    tags: ["ATS", "akademik", "EN"],
    atsFriendly: true,
    recommendedFor: "Beasiswa, riset, posisi senior",
    recommendedForEn: "Scholarships, research, senior academia",
    css: harvardCss,
    Component: Harvard,
  },
  {
    id: "casual",
    name: "CV Casual",
    category: "kreatif",
    description:
      "Desain santai, hangat, dan luwes dengan badge modern — cocok untuk agensi, startup, dan freelancer.",
    descriptionEn:
      "Approachable, warm layout with modern badges — ideal for agencies, startups, and freelancers.",
    tags: ["Kreatif", "ATS-Safe", "fleksibel"],
    atsFriendly: true,
    recommendedFor: "Agensi kreatif, startup, freelance, media sosial",
    recommendedForEn: "Creative agencies, startups, freelancers, social media",
    css: casualCss,
    Component: Casual,
  },
  {
    id: "kreatif",
    name: "Kreatif Editorial",
    category: "kreatif",
    description:
      "Tata letak 2 kolom dengan bilah samping visual dan urutan DOM terstruktur agar tetap terbaca mesin screening.",
    descriptionEn:
      "Two-column visual sidebar layout with DOM-ordered main content so ATS parsers read accurately.",
    tags: ["Kreatif", "ATS-Safe", "2 kolom"],
    atsFriendly: true,
    recommendedFor: "Desainer grafis, UI/UX, arsitek, copywriter, media",
    recommendedForEn: "Graphic designers, UI/UX, architects, copywriters, media",
    css: kreatifCss,
    Component: Kreatif,
  },
  {
    id: "kreatif-studio",
    name: "Kreatif Studio",
    category: "kreatif",
    description:
      "Header banner penuh warna dengan penanda lini masa kreatif dan struktur teks linier yang mudah dibaca ATS.",
    descriptionEn:
      "Bold gradient studio banner with geometric timeline markers and a linear DOM structure for ATS parsing.",
    tags: ["Kreatif", "ATS-Safe", "banner"],
    atsFriendly: true,
    recommendedFor: "Creative Director, Brand Strategist, Marketing, Agensi",
    recommendedForEn: "Creative Directors, Brand Strategists, Marketing, Agencies",
    css: kreatifStudioCss,
    Component: KreatifStudio,
  },
  {
    id: "kreatif-portofolio",
    name: "Kreatif Portofolio",
    category: "kreatif",
    description:
      "Menyoroti kartu proyek, studi kasus, dan tautan portofolio di bagian atas namun tetap murni ramah ATS.",
    descriptionEn:
      "Highlights project cards, case studies, and portfolio links upfront while keeping ATS text structure.",
    tags: ["Kreatif", "ATS-Safe", "portofolio"],
    atsFriendly: true,
    recommendedFor: "UI/UX Designer, Product Designer, Content Creator, Frontend",
    recommendedForEn: "UI/UX Designers, Product Designers, Creators, Frontend Dev",
    css: kreatifPortofolioCss,
    Component: KreatifPortofolio,
  },
  {
    id: "kreatif-minimal",
    name: "Kreatif Minimalis",
    category: "kreatif",
    description:
      "Estetika Swiss-grid dengan kolom label kiri yang bersih, modern, dan optimal untuk pembaca manusia maupun mesin.",
    descriptionEn:
      "Swiss-grid aesthetic with crisp left section labels — sleek for humans and accurate for ATS.",
    tags: ["Kreatif", "ATS-Safe", "Swiss-grid"],
    atsFriendly: true,
    recommendedFor: "Konsultan kreatif, Product Manager, Arsitek, Fotografer",
    recommendedForEn: "Creative Consultants, Product Managers, Architects",
    css: kreatifMinimalCss,
    Component: KreatifMinimal,
  },
  {
    id: "cpns-bumn",
    name: "CPNS / BUMN",
    category: "khusus",
    description:
      "Format lamaran instansi Indonesia: tabel data pribadi lengkap, riwayat pendidikan, pelatihan, organisasi.",
    descriptionEn:
      "Indonesian government/SOE application layout: complete biodata, education, training, organizations.",
    tags: ["Indonesia", "formal", "instansi"],
    atsFriendly: true,
    recommendedFor: "CPNS, BUMN, bank BUMN, institusi pemerintah",
    recommendedForEn: "CPNS, Indonesian SOEs, state-owned banks, ministries",
    css: cpnsBumnCss,
    Component: CpnsBumn,
  },
  {
    id: "europass",
    name: "Europass",
    category: "khusus",
    description:
      "Format standar Eropa dengan blok heading berwarna dan tingkatan keahlian bertitik.",
    descriptionEn:
      "European standard layout with structured heading blocks and proficiency indicators.",
    tags: ["Europass", "grid", "Eropa"],
    atsFriendly: false,
    recommendedFor: "Lamaran ke Eropa, program internasional",
    recommendedForEn: "European applications, international fellowships",
    css: europassCss,
    Component: Europass,
  },
];

export function getTemplate(id: string): TemplateDef {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
}
