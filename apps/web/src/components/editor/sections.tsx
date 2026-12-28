"use client";

import type { ReactNode } from "react";
import { newId } from "@skuy-cv/shared";
import type { CvData } from "@skuy-cv/shared";
import {
  EMPLOYMENT_TYPE_LABELS,
  EMPLOYMENT_TYPE_LABELS_EN,
  LANGUAGE_LEVEL_LABELS,
  LANGUAGE_LEVEL_LABELS_EN,
  SECTION_LABELS,
  SECTION_LABELS_EN,
  employmentTypes,
  languageLevels,
} from "@skuy-cv/shared";
import { Badge, Button, Field, Select, TextArea, TextInput } from "@skuy-cv/ui";
import { PhotoUploader } from "./PhotoUploader";
import { useI18n } from "@/lib/i18n";

export interface SectionFormProps {
  data: CvData;
  onChange: (patch: Partial<CvData>) => void;
}

function ItemList<T extends { id: string }>({
  items,
  make,
  onChange,
  itemTitle,
  fields,
  addLabel,
  max,
}: {
  items: T[];
  make: () => T;
  onChange: (items: T[]) => void;
  itemTitle: (item: T, index: number) => string;
  fields: (item: T, patch: (p: Partial<T>) => void) => ReactNode;
  addLabel: string;
  max?: number;
}) {
  const { t } = useI18n();
  const move = (i: number, dir: -1 | 1): void => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const copy = [...items];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    onChange(copy);
  };
  return (
    <div className="flex flex-col gap-4">
      {items.map((item, i) => (
        <div
          key={item.id}
          className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/60"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-sm font-bold text-gray-700 dark:text-gray-200">
              {itemTitle(item, i)}
            </span>
            <div className="flex gap-1">
              <button
                type="button"
                aria-label={t("moveUp")}
                onClick={() => move(i, -1)}
                disabled={i === 0}
                className="rounded px-2 py-1 text-sm disabled:opacity-30 hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                ↑
              </button>
              <button
                type="button"
                aria-label={t("moveDown")}
                onClick={() => move(i, 1)}
                disabled={i === items.length - 1}
                className="rounded px-2 py-1 text-sm disabled:opacity-30 hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                ↓
              </button>
              <button
                type="button"
                aria-label={t("deleteItem")}
                onClick={() => onChange(items.filter((it) => it.id !== item.id))}
                className="rounded px-2 py-1 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30"
              >
                ✕
              </button>
            </div>
          </div>
          {fields(item, (p) => onChange(items.map((it) => (it.id === item.id ? { ...it, ...p } : it))))}
        </div>
      ))}
      {items.length < (max ?? 30) ? (
        <Button variant="secondary" onClick={() => onChange([...items, make()])}>
          {addLabel}
        </Button>
      ) : null}
    </div>
  );
}

function BulletsEditor({
  bullets,
  onChange,
  placeholder,
}: {
  bullets: string[];
  onChange: (bullets: string[]) => void;
  placeholder: string;
}) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-2">
      {bullets.map((b, i) => (
        <div key={i} className="flex items-start gap-2">
          <span className="pt-2 text-gray-400">•</span>
          <TextArea
            rows={2}
            spellCheck
            maxLength={400}
            value={b}
            placeholder={placeholder}
            onChange={(e) => onChange(bullets.map((x, j) => (j === i ? e.target.value : x)))}
          />
          <button
            type="button"
            aria-label={t("deleteBullet")}
            onClick={() => onChange(bullets.filter((_, j) => j !== i))}
            className="rounded px-2 py-1 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30"
          >
            ✕
          </button>
        </div>
      ))}
      {bullets.length < 20 ? (
        <Button variant="ghost" onClick={() => onChange([...bullets, ""])}>
          {t("addBullet")}
        </Button>
      ) : null}
    </div>
  );
}

function Grid2({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2">{children}</div>;
}

/* ---------------------------------- Profil --------------------------------- */

export function ProfileForm({
  data,
  onChange,
  onPhotoSet,
}: SectionFormProps & { onPhotoSet?: (photoId: string | null) => void }) {
  const { t, lang } = useI18n();
  const p = data.profile;
  const patch = (v: Partial<CvData["profile"]>): void =>
    onChange({ profile: { ...p, ...v } });
  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-2">
          {t("photoLabel")}
        </p>
        <PhotoUploader
          photoId={p.photoId}
          onSetPhoto={(photoId) => {
            patch({ photoId });
            onPhotoSet?.(photoId);
          }}
        />
      </div>
      <Grid2>
        <Field label={t("fullName")} required hint={t("fullNameHint")}>
          <TextInput
            value={p.fullName}
            spellCheck
            maxLength={120}
            placeholder={t("fullNamePlaceholder")}
            className="font-semibold text-base"
            onChange={(e) => patch({ fullName: e.target.value })}
          />
        </Field>
        <Field label={t("targetTitle")} hint={t("targetTitleHint")}>
          <TextInput
            value={p.title}
            spellCheck
            maxLength={120}
            placeholder={t("targetTitlePlaceholder")}
            onChange={(e) => patch({ title: e.target.value })}
          />
        </Field>
        <Field label={t("email")} hint={t("emailHint")}>
          <TextInput
            type="email"
            value={p.email}
            maxLength={160}
            placeholder="nama@email.com"
            onChange={(e) => patch({ email: e.target.value })}
          />
        </Field>
        <Field label={t("phone")} hint={t("phoneHint")}>
          <TextInput
            value={p.phone}
            maxLength={40}
            placeholder="+62 812-3456-7890"
            onChange={(e) => patch({ phone: e.target.value })}
          />
        </Field>
        <Field label={t("cityDom")}>
          <TextInput
            value={p.city}
            maxLength={80}
            placeholder={t("cityPlaceholder")}
            onChange={(e) => patch({ city: e.target.value })}
          />
        </Field>
        <Field label={t("province")}>
          <TextInput
            value={p.province}
            maxLength={80}
            placeholder={t("provincePlaceholder")}
            onChange={(e) => patch({ province: e.target.value })}
          />
        </Field>
        <Field label={t("addressOptional")}>
          <TextInput
            value={p.address}
            maxLength={200}
            placeholder={t("addressPlaceholder")}
            onChange={(e) => patch({ address: e.target.value })}
          />
        </Field>
        <Field label={t("websiteOptional")}>
          <TextInput
            value={p.website}
            maxLength={300}
            placeholder="portofolio-saya.com"
            onChange={(e) => patch({ website: e.target.value })}
          />
        </Field>
        <Field label={t("linkedinOptional")}>
          <TextInput
            value={p.linkedin}
            maxLength={300}
            placeholder="linkedin.com/in/username"
            onChange={(e) => patch({ linkedin: e.target.value })}
          />
        </Field>
        <Field label={t("githubOptional")}>
          <TextInput
            value={p.github}
            maxLength={300}
            placeholder="github.com/username"
            onChange={(e) => patch({ github: e.target.value })}
          />
        </Field>
      </Grid2>
      <details className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
        <summary className="cursor-pointer text-sm font-bold">
          {t("cpnsExtraTitle")} <Badge>{t("optional")}</Badge>
        </summary>
        <div className="mt-4 flex flex-col gap-4">
          <Grid2>
            <Field label={t("genderLabel")}>
              <Select value={p.gender} onChange={(e) => patch({ gender: e.target.value })}>
                <option value="">{t("selectPlaceholder")}</option>
                <option value={lang === "en" ? "Male" : "Laki-laki"}>{t("genderMale")}</option>
                <option value={lang === "en" ? "Female" : "Perempuan"}>{t("genderFemale")}</option>
              </Select>
            </Field>
            <Field label={t("birthPlaceLabel")}>
              <TextInput value={p.birthPlace} maxLength={80} placeholder="Bandung" onChange={(e) => patch({ birthPlace: e.target.value })} />
            </Field>
            <Field label={t("birthDateLabel")} hint={t("birthDateHint")}>
              <TextInput value={p.birthDate} maxLength={10} placeholder="1998-04-12" onChange={(e) => patch({ birthDate: e.target.value })} />
            </Field>
            <Field label={t("religionLabel")}>
              <Select value={p.religion} onChange={(e) => patch({ religion: e.target.value })}>
                <option value="">{t("selectPlaceholder")}</option>
                {["Islam", "Kristen", "Katolik", "Hindu", "Buddha", "Konghucu"].map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </Select>
            </Field>
            <Field label={t("maritalStatusLabel")}>
              <Select value={p.maritalStatus} onChange={(e) => patch({ maritalStatus: e.target.value })}>
                <option value="">{t("selectPlaceholder")}</option>
                <option value={lang === "en" ? "Single" : "Belum menikah"}>{t("maritalSingle")}</option>
                <option value={lang === "en" ? "Married" : "Menikah"}>{t("maritalMarried")}</option>
                <option value={lang === "en" ? "Divorced" : "Cerai"}>{t("maritalDivorced")}</option>
              </Select>
            </Field>
            <Field label={t("nationalityLabel")}>
              <TextInput value={p.nationality} maxLength={40} placeholder="Indonesia" onChange={(e) => patch({ nationality: e.target.value })} />
            </Field>
          </Grid2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {t("cpnsExtraNotice")}
          </p>
        </div>
      </details>
    </div>
  );
}

/* --------------------------------- Ringkasan -------------------------------- */

export function SummaryForm({ data, onChange }: SectionFormProps) {
  const { t } = useI18n();
  return (
    <Field
      label={t("summaryFieldLabel")}
      hint={t("summaryFieldHint")}
    >
      <TextArea
        rows={5}
        spellCheck
        maxLength={1200}
        value={data.summary}
        placeholder={t("summaryFieldPlaceholder")}
        onChange={(e) => onChange({ summary: e.target.value })}
      />
    </Field>
  );
}

/* ------------------------------- Pengalaman -------------------------------- */

export function ExperiencesForm({ data, onChange }: SectionFormProps) {
  const { t, lang } = useI18n();
  const empLabels = lang === "en" ? EMPLOYMENT_TYPE_LABELS_EN : EMPLOYMENT_TYPE_LABELS;
  return (
    <ItemList
      items={data.experiences}
      onChange={(experiences) => onChange({ experiences })}
      make={(): CvData["experiences"][number] => ({
        id: newId(),
        role: "",
        company: "",
        employmentType: "full-time",
        location: "",
        start: "",
        end: "",
        current: false,
        bullets: [""],
      })}
      addLabel={t("addExperience")}
      itemTitle={(x) => x.role || x.company || t("newExperience")}
      fields={(x, patch) => (
        <div className="flex flex-col gap-4">
          <Grid2>
            <Field label={t("expRole")} required>
              <TextInput value={x.role} spellCheck maxLength={120} placeholder={t("expRolePlaceholder")} onChange={(e) => patch({ role: e.target.value })} />
            </Field>
            <Field label={t("expCompany")} required>
              <TextInput value={x.company} spellCheck maxLength={120} placeholder={t("expCompanyPlaceholder")} onChange={(e) => patch({ company: e.target.value })} />
            </Field>
            <Field label={t("expType")}>
              <Select value={x.employmentType} onChange={(e) => patch({ employmentType: e.target.value as (typeof employmentTypes)[number] })}>
                {employmentTypes.map((tType) => (
                  <option key={tType} value={tType}>
                    {empLabels[tType]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t("expLocation")}>
              <TextInput value={x.location} spellCheck maxLength={120} placeholder={t("expLocationPlaceholder")} onChange={(e) => patch({ location: e.target.value })} />
            </Field>
            <Field label={t("expStart")} hint={t("expDateHint")}>
              <TextInput value={x.start} maxLength={10} placeholder="2022-07" onChange={(e) => patch({ start: e.target.value })} />
            </Field>
            <Field label={t("expEnd")} hint={t("expEndHint")}>
              <TextInput value={x.end} maxLength={10} placeholder="2024-01" disabled={x.current} onChange={(e) => patch({ end: e.target.value })} />
            </Field>
          </Grid2>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={x.current}
              onChange={(e) => patch({ current: e.target.checked, ...(e.target.checked ? { end: "" } : {}) })}
              className="h-4 w-4"
            />
            {t("expCurrent")}
          </label>
          <div>
            <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-200">
              {t("expBulletsLabel")} <span className="text-xs text-gray-500">{t("expBulletsHint")}</span>
            </p>
            <BulletsEditor
              bullets={x.bullets}
              onChange={(bullets) => patch({ bullets })}
              placeholder={t("expBulletsPlaceholder")}
            />
          </div>
        </div>
      )}
    />
  );
}

/* -------------------------------- Pendidikan -------------------------------- */

export function EducationForm({ data, onChange }: SectionFormProps) {
  const { t } = useI18n();
  return (
    <ItemList
      items={data.education}
      onChange={(education) => onChange({ education })}
      make={() => ({ id: newId(), institution: "", degree: "", field: "", gpa: "", start: "", end: "", highlights: [""] })}
      addLabel={t("addEducation")}
      itemTitle={(x) => x.institution || t("newEducation")}
      fields={(x, patch) => (
        <div className="flex flex-col gap-4">
          <Grid2>
            <Field label={t("eduInstitution")} required>
              <TextInput value={x.institution} spellCheck maxLength={160} placeholder={t("eduInstitutionPlaceholder")} onChange={(e) => patch({ institution: e.target.value })} />
            </Field>
            <Field label={t("eduDegree")}>
              <Select value={x.degree} onChange={(e) => patch({ degree: e.target.value })}>
                <option value="">{t("selectPlaceholder")}</option>
                {["SMA/SMK", "D3", "S1", "S2", "S3", "Sertifikasi", "Lainnya"].map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </Select>
            </Field>
            <Field label={t("eduField")}>
              <TextInput value={x.field} spellCheck maxLength={120} placeholder={t("eduFieldPlaceholder")} onChange={(e) => patch({ field: e.target.value })} />
            </Field>
            <Field label={t("eduGpa")}>
              <TextInput value={x.gpa} maxLength={20} placeholder="3.72/4.00" onChange={(e) => patch({ gpa: e.target.value })} />
            </Field>
            <Field label={t("eduStart")} hint={t("eduYearHint")}>
              <TextInput value={x.start} maxLength={10} placeholder="2017" onChange={(e) => patch({ start: e.target.value })} />
            </Field>
            <Field label={t("eduEnd")} hint={t("eduYearHint")}>
              <TextInput value={x.end} maxLength={10} placeholder="2021" onChange={(e) => patch({ end: e.target.value })} />
            </Field>
          </Grid2>
          <div>
            <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-200">{t("eduHighlights")}</p>
            <BulletsEditor
              bullets={x.highlights}
              onChange={(highlights) => patch({ highlights })}
              placeholder={t("eduHighlightsPlaceholder")}
            />
          </div>
        </div>
      )}
    />
  );
}

/* --------------------------------- Keahlian --------------------------------- */

export function SkillsForm({ data, onChange }: SectionFormProps) {
  const { t } = useI18n();
  return (
    <ItemList
      items={data.skills}
      onChange={(skills) => onChange({ skills })}
      make={() => ({ id: newId(), name: "", level: 3 })}
      addLabel={t("addSkill")}
      itemTitle={(x) => x.name || t("newSkill")}
      fields={(x, patch) => (
        <Grid2>
          <Field label={t("skillName")} required>
            <TextInput value={x.name} spellCheck maxLength={80} placeholder={t("skillPlaceholder")} onChange={(e) => patch({ name: e.target.value })} />
          </Field>
          <Field label={t("skillLevel")}>
            <Select value={x.level} onChange={(e) => patch({ level: Number(e.target.value) })}>
              <option value={1}>{t("skillLvl1")}</option>
              <option value={2}>{t("skillLvl2")}</option>
              <option value={3}>{t("skillLvl3")}</option>
              <option value={4}>{t("skillLvl4")}</option>
              <option value={5}>{t("skillLvl5")}</option>
            </Select>
          </Field>
        </Grid2>
      )}
    />
  );
}

/* -------------------------------- Sertifikasi ------------------------------- */

export function CertificationsForm({ data, onChange }: SectionFormProps) {
  const { t } = useI18n();
  return (
    <ItemList
      items={data.certifications}
      onChange={(certifications) => onChange({ certifications })}
      make={() => ({ id: newId(), name: "", issuer: "", issueDate: "", credentialId: "", url: "" })}
      addLabel={t("addCert")}
      itemTitle={(x) => x.name || t("newCert")}
      fields={(x, patch) => (
        <Grid2>
          <Field label={t("certName")} required>
            <TextInput value={x.name} spellCheck maxLength={160} placeholder="Meta Front-End Developer Certificate" onChange={(e) => patch({ name: e.target.value })} />
          </Field>
          <Field label={t("certIssuer")}>
            <TextInput value={x.issuer} spellCheck maxLength={120} placeholder="Coursera" onChange={(e) => patch({ issuer: e.target.value })} />
          </Field>
          <Field label={t("certYear")} hint="YYYY atau YYYY-MM">
            <TextInput value={x.issueDate} maxLength={10} placeholder="2022" onChange={(e) => patch({ issueDate: e.target.value })} />
          </Field>
          <Field label={t("certId")}>
            <TextInput value={x.credentialId} maxLength={120} placeholder="MFE-2022-8891" onChange={(e) => patch({ credentialId: e.target.value })} />
          </Field>
          <Field label={t("certUrl")}>
            <TextInput value={x.url} maxLength={300} placeholder="coursera.org/verify/…" onChange={(e) => patch({ url: e.target.value })} />
          </Field>
        </Grid2>
      )}
    />
  );
}

/* --------------------------------- Proyek ---------------------------------- */

export function ProjectsForm({ data, onChange }: SectionFormProps) {
  const { t } = useI18n();
  return (
    <ItemList
      items={data.projects}
      onChange={(projects) => onChange({ projects })}
      make={() => ({ id: newId(), name: "", role: "", url: "", description: "", bullets: [""] })}
      addLabel={t("addProject")}
      itemTitle={(x) => x.name || t("newProject")}
      fields={(x, patch) => (
        <div className="flex flex-col gap-4">
          <Grid2>
            <Field label={t("projName")} required>
              <TextInput value={x.name} spellCheck maxLength={120} placeholder="SahamKu" onChange={(e) => patch({ name: e.target.value })} />
            </Field>
            <Field label={t("projRole")}>
              <TextInput value={x.role} spellCheck maxLength={120} placeholder="Developer utama" onChange={(e) => patch({ role: e.target.value })} />
            </Field>
            <Field label={t("projUrl")}>
              <TextInput value={x.url} maxLength={300} placeholder="github.com/…" onChange={(e) => patch({ url: e.target.value })} />
            </Field>
          </Grid2>
          <Field label={t("projDesc")}>
            <TextInput value={x.description} spellCheck maxLength={300} placeholder="Aplikasi pelacak portofolio saham." onChange={(e) => patch({ description: e.target.value })} />
          </Field>
          <div>
            <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-200">{t("projHighlights")}</p>
            <BulletsEditor
              bullets={x.bullets}
              onChange={(bullets) => patch({ bullets })}
              placeholder={t("projBulletsPlaceholder")}
            />
          </div>
        </div>
      )}
    />
  );
}

/* -------------------------------- Organisasi -------------------------------- */

export function OrganizationsForm({ data, onChange }: SectionFormProps) {
  const { t } = useI18n();
  return (
    <ItemList
      items={data.organizations}
      onChange={(organizations) => onChange({ organizations })}
      make={() => ({ id: newId(), name: "", role: "", start: "", end: "", description: "" })}
      addLabel={t("addOrg")}
      itemTitle={(x) => x.name || t("newOrg")}
      fields={(x, patch) => (
        <div className="flex flex-col gap-4">
          <Grid2>
            <Field label={t("orgName")} required>
              <TextInput value={x.name} spellCheck maxLength={160} placeholder="Himpunan Mahasiswa Informatika" onChange={(e) => patch({ name: e.target.value })} />
            </Field>
            <Field label={t("orgRole")}>
              <TextInput value={x.role} spellCheck maxLength={120} placeholder="Kepala Divisi Multimedia" onChange={(e) => patch({ role: e.target.value })} />
            </Field>
            <Field label={t("orgStart")} hint="YYYY">
              <TextInput value={x.start} maxLength={10} placeholder="2018" onChange={(e) => patch({ start: e.target.value })} />
            </Field>
            <Field label={t("orgEnd")} hint="YYYY">
              <TextInput value={x.end} maxLength={10} placeholder="2019" onChange={(e) => patch({ end: e.target.value })} />
            </Field>
          </Grid2>
          <Field label={t("orgDesc")}>
            <TextArea rows={3} spellCheck maxLength={600} value={x.description} placeholder="Mengelola 30+ konten publikasi dan webinar teknologi bulanan." onChange={(e) => patch({ description: e.target.value })} />
          </Field>
        </div>
      )}
    />
  );
}

/* --------------------------------- Bahasa ----------------------------------- */

export function LanguagesForm({ data, onChange }: SectionFormProps) {
  const { t, lang } = useI18n();
  const langLabels = lang === "en" ? LANGUAGE_LEVEL_LABELS_EN : LANGUAGE_LEVEL_LABELS;
  return (
    <ItemList
      items={data.languages}
      onChange={(languages) => onChange({ languages })}
      make={(): CvData["languages"][number] => ({ id: newId(), name: "", level: "intermediate" })}
      addLabel={t("addLang")}
      itemTitle={(x) => x.name || t("newLang")}
      fields={(x, patch) => (
        <Grid2>
          <Field label={t("langName")} required>
            <TextInput value={x.name} spellCheck maxLength={60} placeholder="Bahasa Inggris" onChange={(e) => patch({ name: e.target.value })} />
          </Field>
          <Field label={t("langLevel")}>
            <Select value={x.level} onChange={(e) => patch({ level: e.target.value as (typeof languageLevels)[number] })}>
              {languageLevels.map((l) => (
                <option key={l} value={l}>
                  {langLabels[l]}
                </option>
              ))}
            </Select>
          </Field>
        </Grid2>
      )}
    />
  );
}

/* -------------------------------- Referensi --------------------------------- */

export function ReferencesForm({ data, onChange }: SectionFormProps) {
  const { t } = useI18n();
  return (
    <ItemList
      items={data.references}
      onChange={(references) => onChange({ references })}
      make={() => ({ id: newId(), name: "", position: "", company: "", contact: "", relationship: "" })}
      addLabel={t("addRef")}
      itemTitle={(x) => x.name || t("newRef")}
      fields={(x, patch) => (
        <Grid2>
          <Field label={t("refName")} required>
            <TextInput value={x.name} spellCheck maxLength={120} placeholder="Budi Santoso" onChange={(e) => patch({ name: e.target.value })} />
          </Field>
          <Field label={t("refPosition")}>
            <TextInput value={x.position} spellCheck maxLength={120} placeholder="Engineering Manager" onChange={(e) => patch({ position: e.target.value })} />
          </Field>
          <Field label={t("refCompany")}>
            <TextInput value={x.company} spellCheck maxLength={120} placeholder="PT Teknologi Nusantara" onChange={(e) => patch({ company: e.target.value })} />
          </Field>
          <Field label={t("refContact")} hint={t("refContactHint")}>
            <TextInput value={x.contact} maxLength={160} placeholder="budi@email.com" onChange={(e) => patch({ contact: e.target.value })} />
          </Field>
          <Field label={t("refRelationship")}>
            <TextInput value={x.relationship} spellCheck maxLength={80} placeholder={t("refRelationshipPlaceholder")} onChange={(e) => patch({ relationship: e.target.value })} />
          </Field>
        </Grid2>
      )}
    />
  );
}

/* ----------------------------- Bagian kustom -------------------------------- */

export interface CustomSectionFormProps extends SectionFormProps {
  sectionId: string;
  onRemoveSection: (sectionId: string) => void;
}

export function CustomSectionForm({ data, onChange, sectionId, onRemoveSection }: CustomSectionFormProps) {
  const { t } = useI18n();
  const section = data.customSections.find((s) => s.id === sectionId);
  if (!section) return null;
  const patch = (p: Partial<typeof section>): void =>
    onChange({
      customSections: data.customSections.map((s) => (s.id === sectionId ? { ...s, ...p } : s)),
    });
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <Field label={t("customTitle")} required>
            <TextInput value={section.title} spellCheck maxLength={80} placeholder={t("customTitlePlaceholder")} onChange={(e) => patch({ title: e.target.value })} />
          </Field>
        </div>
        <Button variant="secondary" onClick={() => patch({ kind: section.kind === "bullets" ? "text" : "bullets" })}>
          {section.kind === "bullets" ? t("switchText") : t("switchBullets")}
        </Button>
        <Button variant="danger" onClick={() => onRemoveSection(sectionId)}>
          {t("removeCustomBtn")}
        </Button>
      </div>
      {section.kind === "bullets" ? (
        <BulletsEditor
          bullets={section.bullets}
          onChange={(bullets) => patch({ bullets })}
          placeholder={t("customBulletsPlaceholder")}
        />
      ) : (
        <TextArea
          rows={6}
          spellCheck
          maxLength={3000}
          value={section.content}
          placeholder={t("customContentPlaceholder")}
          onChange={(e) => patch({ content: e.target.value })}
        />
      )}
    </div>
  );
}

export function AddCustomSectionButton({ data, onChange }: SectionFormProps) {
  const { t } = useI18n();
  const add = (): void =>
    onChange({
      customSections: [
        ...data.customSections,
        { id: newId(), title: "", kind: "bullets", content: "", bullets: [""] },
      ],
    });
  return (
    <Button variant="secondary" onClick={add} disabled={data.customSections.length >= 5}>
      {t("customSectionDefault")}
    </Button>
  );
}

/* ------------------------------- Registry ------------------------------------ */

export const SECTION_FORMS: Record<string, (props: SectionFormProps) => ReactNode> = {
  profile: ProfileForm,
  summary: SummaryForm,
  experiences: ExperiencesForm,
  education: EducationForm,
  skills: SkillsForm,
  certifications: CertificationsForm,
  projects: ProjectsForm,
  organizations: OrganizationsForm,
  languages: LanguagesForm,
  references: ReferencesForm,
};

export function sectionLabel(id: string, data: CvData, lang?: string): string {
  const custom = data.customSections.find((s) => s.id === id);
  if (custom) return custom.title || (lang === "en" ? "Custom section" : "Bagian kustom");
  if (lang === "en") {
    return SECTION_LABELS_EN[id as keyof typeof SECTION_LABELS_EN] ?? id;
  }
  return SECTION_LABELS[id as keyof typeof SECTION_LABELS] ?? id;
}
