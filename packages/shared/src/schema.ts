import { z } from "zod";

export const SECTION_IDS = [
  "summary",
  "experiences",
  "education",
  "skills",
  "projects",
  "certifications",
  "organizations",
  "languages",
  "references",
] as const;

export type SectionId = (typeof SECTION_IDS)[number];

export const SECTION_LABELS: Record<SectionId, string> = {
  summary: "Ringkasan Profil",
  experiences: "Pengalaman Kerja",
  education: "Pendidikan",
  skills: "Keahlian",
  projects: "Proyek",
  certifications: "Sertifikasi & Pelatihan",
  organizations: "Organisasi",
  languages: "Bahasa",
  references: "Referensi",
};

export const SECTION_LABELS_EN: Record<SectionId, string> = {
  summary: "Profile Summary",
  experiences: "Work Experience",
  education: "Education",
  skills: "Skills",
  projects: "Projects",
  certifications: "Certifications & Training",
  organizations: "Organizations",
  languages: "Languages",
  references: "References",
};

const shortText = (max = 160) => z.string().max(max).default("");
const idField = z.string().min(1).max(64);
const dateField = z
  .string()
  .max(10)
  .regex(/^(\d{4}(-\d{2}(-\d{2})?)?)?$/, "Gunakan format YYYY, YYYY-MM, atau YYYY-MM-DD")
  .default("");
const urlField = z.string().max(300).default("");

export const employmentTypes = [
  "full-time",
  "part-time",
  "contract",
  "internship",
  "freelance",
  "volunteer",
] as const;
export type EmploymentType = (typeof employmentTypes)[number];
export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  "full-time": "Penuh waktu",
  "part-time": "Paruh waktu",
  contract: "Kontrak",
  internship: "Magang",
  freelance: "Freelance",
  volunteer: "Relawan",
};

export const EMPLOYMENT_TYPE_LABELS_EN: Record<EmploymentType, string> = {
  "full-time": "Full-time",
  "part-time": "Part-time",
  contract: "Contract",
  internship: "Internship",
  freelance: "Freelance",
  volunteer: "Volunteer",
};

export const languageLevels = ["native", "fluent", "advanced", "intermediate", "basic"] as const;
export type LanguageLevel = (typeof languageLevels)[number];
export const LANGUAGE_LEVEL_LABELS: Record<LanguageLevel, string> = {
  native: "Penutur asli",
  fluent: "Mahir",
  advanced: "Cakap tingkat lanjut",
  intermediate: "Menengah",
  basic: "Dasar",
};

export const LANGUAGE_LEVEL_LABELS_EN: Record<LanguageLevel, string> = {
  native: "Native",
  fluent: "Fluent",
  advanced: "Advanced",
  intermediate: "Intermediate",
  basic: "Basic",
};

export const bulletItem = z.string().max(400).default("");
export const bulletsField = z.array(bulletItem).max(20).default([]);

export const profileSchema = z.object({
  fullName: shortText(120),
  title: shortText(120),
  email: shortText(160),
  phone: shortText(40),
  address: shortText(200),
  city: shortText(80),
  province: shortText(80),
  website: urlField,
  linkedin: urlField,
  github: urlField,
  photoId: z
    .string()
    .max(250_000)
    .refine(
      (v) => v.length <= 64 || /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v),
      "Format ID foto tidak valid",
    )
    .nullable()
    .default(null),
  gender: shortText(20),
  birthPlace: shortText(80),
  birthDate: dateField,
  religion: shortText(40),
  maritalStatus: shortText(40),
  nationality: shortText(40),
});
export type Profile = z.infer<typeof profileSchema>;

export const experienceSchema = z.object({
  id: idField,
  role: shortText(120),
  company: shortText(120),
  employmentType: z.enum(employmentTypes).default("full-time"),
  location: shortText(120),
  start: dateField,
  end: dateField,
  current: z.boolean().default(false),
  bullets: bulletsField,
});
export type Experience = z.infer<typeof experienceSchema>;

export const educationSchema = z.object({
  id: idField,
  institution: shortText(160),
  degree: shortText(120),
  field: shortText(120),
  gpa: shortText(20),
  start: dateField,
  end: dateField,
  highlights: bulletsField,
});
export type Education = z.infer<typeof educationSchema>;

export const skillSchema = z.object({
  id: idField,
  name: shortText(60),
  level: z.number().int().min(1).max(5).default(3),
});
export type Skill = z.infer<typeof skillSchema>;

export const certificationSchema = z.object({
  id: idField,
  name: shortText(160),
  issuer: shortText(120),
  issueDate: dateField,
  credentialId: shortText(80),
  url: urlField,
});
export type Certification = z.infer<typeof certificationSchema>;

export const projectSchema = z.object({
  id: idField,
  name: shortText(120),
  role: shortText(120),
  url: urlField,
  description: z.string().max(600).default(""),
  bullets: bulletsField,
});
export type Project = z.infer<typeof projectSchema>;

export const organizationSchema = z.object({
  id: idField,
  name: shortText(160),
  role: shortText(120),
  start: dateField,
  end: dateField,
  description: z.string().max(600).default(""),
});
export type Organization = z.infer<typeof organizationSchema>;

export const languageItemSchema = z.object({
  id: idField,
  name: shortText(40),
  level: z.enum(languageLevels).default("intermediate"),
});
export type LanguageItem = z.infer<typeof languageItemSchema>;

export const referenceSchema = z.object({
  id: idField,
  name: shortText(120),
  position: shortText(120),
  company: shortText(120),
  contact: shortText(160),
  relationship: shortText(80),
});
export type Reference = z.infer<typeof referenceSchema>;

export const customSectionSchema = z.object({
  id: idField,
  title: shortText(80),
  kind: z.enum(["text", "bullets"]).default("bullets"),
  content: z.string().max(3000).default(""),
  bullets: bulletsField,
});
export type CustomSection = z.infer<typeof customSectionSchema>;

export const cvDataSchema = z.object({
  profile: profileSchema.default({}),
  summary: z.string().max(2000).default(""),
  experiences: z.array(experienceSchema).max(30).default([]),
  education: z.array(educationSchema).max(20).default([]),
  skills: z.array(skillSchema).max(60).default([]),
  certifications: z.array(certificationSchema).max(30).default([]),
  projects: z.array(projectSchema).max(30).default([]),
  organizations: z.array(organizationSchema).max(30).default([]),
  languages: z.array(languageItemSchema).max(20).default([]),
  references: z.array(referenceSchema).max(10).default([]),
  customSections: z.array(customSectionSchema).max(10).default([]),
});
export type CvData = z.infer<typeof cvDataSchema>;

export const fontFamilyOptions = ["sans", "serif"] as const;
export type FontFamily = (typeof fontFamilyOptions)[number];

export const photoPositions = ["top-right", "top-left", "top-center", "custom"] as const;
export type PhotoPosition = (typeof photoPositions)[number];

export const photoShapes = ["circle", "rounded", "square"] as const;
export type PhotoShape = (typeof photoShapes)[number];

export const cvThemeSchema = z.object({
  templateId: z.string().max(40).default("ats-klasik"),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Warna harus hex #RRGGBB")
    .default("#0f766e"),
  fontFamily: z.enum(fontFamilyOptions).default("sans"),
  fontScale: z.number().min(0.85).max(1.25).default(1),
  spacing: z.number().min(0.7).max(1.4).default(1),
  showPhoto: z.boolean().default(true),
  privacyMode: z.boolean().default(false),
  photoPosition: z.enum(photoPositions).default("top-right"),
  photoX: z.number().min(0).max(100).default(82),
  photoY: z.number().min(0).max(100).default(3),
  photoShape: z.enum(photoShapes).default("rounded"),
  photoSize: z.number().min(40).max(180).default(90),
});
export type CvTheme = z.infer<typeof cvThemeSchema>;

export const sectionMetaSchema = z.object({
  sectionOrder: z.array(z.string()).max(40).default([]),
});
export type SectionMeta = z.infer<typeof sectionMetaSchema>;

export const cvUpdateSchema = z.object({
  title: z.string().max(120).optional(),
  data: cvDataSchema.optional(),
  theme: cvThemeSchema.optional(),
  sectionOrder: z.array(z.string()).max(40).optional(),
  revision: z.number().int().min(0).optional(),
});

export const guestDataSchema = z.object({
  title: z.string().max(120).default("CV Saya"),
  data: cvDataSchema,
  theme: cvThemeSchema,
  sectionOrder: z.array(z.string()).max(40).default([]),
});

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function validateCvData(input: unknown): CvData {
  return cvDataSchema.parse(input);
}

export function safeValidateCvData(input: unknown): CvData | null {
  const result = cvDataSchema.safeParse(input);
  return result.success ? result.data : null;
}
