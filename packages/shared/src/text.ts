import type { CvData, CustomSection } from "./schema.js";
import { SECTION_LABELS, EMPLOYMENT_TYPE_LABELS, LANGUAGE_LEVEL_LABELS } from "./schema.js";

const fmt = (s: string) => s.trim();

function period(start: string, end: string, current = false): string {
  const s = fmt(start);
  const e = current ? "Sekarang" : fmt(end);
  return [s, e].filter(Boolean).join(" - ");
}

export function cvToPlainText(
  cv: CvData,
  sectionOrder: string[],
  opts: { privacyMode?: boolean; hiddenSections?: string[] } = {},
): string {
  const privacy = opts.privacyMode ?? false;
  const hiddenSections = new Set(opts.hiddenSections ?? []);
  const out: string[] = [];
  const p = cv.profile;

  out.push(fmt(p.fullName).toUpperCase());
  if (fmt(p.title)) out.push(fmt(p.title));
  const contacts = [fmt(p.email), fmt(p.phone)].filter(Boolean);
  const loc = [fmt(p.city), fmt(p.province)].filter(Boolean).join(", ");
  if (loc) contacts.push(loc);
  if (!privacy) contacts.push(...[fmt(p.website), fmt(p.linkedin), fmt(p.github)].filter(Boolean));
  if (contacts.length > 0) out.push(contacts.join(" | "));
  out.push("");

  const sectionRenderers: Record<string, () => void> = {
    summary: () => {
      if (!fmt(cv.summary)) return;
      out.push(SECTION_LABELS.summary.toUpperCase(), fmt(cv.summary), "");
    },
    experiences: () => {
      if (cv.experiences.length === 0) return;
      out.push("PENGALAMAN KERJA");
      for (const e of cv.experiences) {
        const loc2 = fmt(e.location) ? ` (${fmt(e.location)})` : "";
        out.push(`${fmt(e.role)} - ${fmt(e.company)}${loc2}`);
        const per = period(e.start, e.end, e.current);
        const type = fmt(e.employmentType) ? ` | ${EMPLOYMENT_TYPE_LABELS[e.employmentType]}` : "";
        if (per) out.push(per + type);
        for (const b of e.bullets.filter(Boolean)) out.push(`- ${fmt(b)}`);
        out.push("");
      }
    },
    education: () => {
      if (cv.education.length === 0) return;
      out.push("PENDIDIKAN");
      for (const ed of cv.education) {
        const degreeLine = [fmt(ed.degree), fmt(ed.field)].filter(Boolean).join(" - ");
        out.push(degreeLine || fmt(ed.institution));
        if (fmt(ed.institution) && degreeLine) out.push(fmt(ed.institution));
        const per = period(ed.start, ed.end);
        if (per) out.push(per);
        if (fmt(ed.gpa)) out.push(`IPK: ${fmt(ed.gpa)}`);
        for (const h of ed.highlights.filter(Boolean)) out.push(`- ${fmt(h)}`);
        out.push("");
      }
    },
    skills: () => {
      const list = cv.skills.filter((s) => fmt(s.name));
      if (list.length === 0) return;
      out.push("KEAHLIAN", list.map((s) => fmt(s.name)).join(", "), "");
    },
    projects: () => {
      if (cv.projects.length === 0) return;
      out.push("PROYEK");
      for (const pr of cv.projects) {
        out.push(`${fmt(pr.name)}${fmt(pr.role) ? ` - ${fmt(pr.role)}` : ""}`);
        if (fmt(pr.url)) out.push(fmt(pr.url));
        if (fmt(pr.description)) out.push(fmt(pr.description));
        for (const b of pr.bullets.filter(Boolean)) out.push(`- ${fmt(b)}`);
        out.push("");
      }
    },
    certifications: () => {
      if (cv.certifications.length === 0) return;
      out.push("SERTIFIKASI & PELATIHAN");
      for (const c of cv.certifications) {
        out.push([fmt(c.name), fmt(c.issuer)].filter(Boolean).join(" - "));
        const rest = [fmt(c.issueDate), fmt(c.credentialId)].filter(Boolean).join(" | ");
        if (rest) out.push(rest);
        if (fmt(c.url)) out.push(fmt(c.url));
        out.push("");
      }
    },
    organizations: () => {
      if (cv.organizations.length === 0) return;
      out.push("ORGANISASI");
      for (const o of cv.organizations) {
        out.push(`${fmt(o.role)} - ${fmt(o.name)}`);
        const per = period(o.start, o.end);
        if (per) out.push(per);
        if (fmt(o.description)) out.push(fmt(o.description));
        out.push("");
      }
    },
    languages: () => {
      const list = cv.languages.filter((l) => fmt(l.name));
      if (list.length === 0) return;
      out.push("BAHASA");
      for (const l of list) out.push(`${fmt(l.name)}: ${LANGUAGE_LEVEL_LABELS[l.level]}`);
      out.push("");
    },
    references: () => {
      if (cv.references.length === 0) return;
      out.push("REFERENSI");
      for (const r of cv.references) {
        out.push([fmt(r.name), fmt(r.position), fmt(r.company)].filter(Boolean).join(" - "));
        if (fmt(r.contact) && !privacy) out.push(fmt(r.contact));
        out.push("");
      }
    },
  };

  const renderCustom = (c: CustomSection) => {
    if (!fmt(c.title)) return;
    out.push(fmt(c.title).toUpperCase());
    if (c.kind === "text" && fmt(c.content)) {
      out.push(fmt(c.content));
    } else {
      for (const b of c.bullets.filter(Boolean)) out.push(`- ${fmt(b)}`);
    }
    out.push("");
  };

  const orderedCustomIds = new Set(sectionOrder);
  for (const id of sectionOrder) {
    if (hiddenSections.has(id)) continue;
    const renderer = sectionRenderers[id];
    if (renderer) {
      renderer();
      continue;
    }
    const custom = cv.customSections.find((c) => c.id === id);
    if (custom) renderCustom(custom);
  }
  for (const c of cv.customSections) {
    if (!orderedCustomIds.has(c.id) && !hiddenSections.has(c.id)) renderCustom(c);
  }

  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}
