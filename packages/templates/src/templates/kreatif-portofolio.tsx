import React from "react";
import type { TemplateProps } from "../common.js";
import {
  Bullets,
  Photo,
  contactInline,
  dateRange,
  getEmploymentLabels,
  getLanguageLabels,
  getSectionLabels,
  renderOrderedSections,
} from "../common.js";

export const kreatifPortofolioCss = `
.cv.t-kreatif-portofolio {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  color: #111827;
  position: relative;
}
.cv.t-kreatif-portofolio .cv-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16pt;
  border-top: 4pt solid var(--t-primary);
  padding-top: 14pt;
  padding-bottom: 12pt;
  border-bottom: 1pt solid #e5e7eb;
  margin-bottom: var(--t-gap);
}
.cv.t-kreatif-portofolio .cv-header.photo-top-left {
  flex-direction: row-reverse;
  justify-content: flex-end;
}
.cv.t-kreatif-portofolio .cv-header.photo-top-center {
  flex-direction: column;
  align-items: center;
  text-align: center;
}
.cv.t-kreatif-portofolio .cv-kicker {
  display: inline-block;
  font-size: 0.78em;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: var(--t-primary);
  margin-bottom: 3pt;
}
.cv.t-kreatif-portofolio .cv-name {
  font-size: 2.2em;
  font-weight: 900;
  color: #111827;
  margin: 0;
  letter-spacing: -0.03em;
  line-height: 1.08;
}
.cv.t-kreatif-portofolio .cv-contact {
  font-size: 0.86em;
  color: #4b5563;
  margin-top: 6pt;
  line-height: 1.45;
}
.cv.t-kreatif-portofolio .cv-portfolio-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8pt;
  margin-top: 8pt;
}
.cv.t-kreatif-portofolio .cv-portfolio-chip {
  font-size: 0.82em;
  font-weight: 600;
  color: var(--t-primary);
  background: color-mix(in srgb, var(--t-primary) 9%, #ffffff);
  border: 1pt solid color-mix(in srgb, var(--t-primary) 28%, transparent);
  border-radius: 6pt;
  padding: 2pt 8pt;
}
.cv.t-kreatif-portofolio .cv-h2 {
  font-size: 1em;
  font-weight: 800;
  color: var(--t-primary);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin: 0 0 8pt;
  padding-bottom: 3pt;
  border-bottom: 1.5pt solid #e5e7eb;
}
.cv.t-kreatif-portofolio .cv-project-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8pt;
}
.cv.t-kreatif-portofolio .cv-project-card {
  border: 1pt solid #e5e7eb;
  border-top: 2.5pt solid var(--t-primary);
  border-radius: 6pt;
  padding: 8pt 10pt;
  background: #fafafa;
}
.cv.t-kreatif-portofolio .cv-entry {
  margin-bottom: 9pt;
}
.cv.t-kreatif-portofolio .cv-entry:last-child {
  margin-bottom: 0;
}
.cv.t-kreatif-portofolio .cv-entry-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 1em;
}
.cv.t-kreatif-portofolio .cv-entry-role {
  font-weight: 700;
  color: #111827;
}
.cv.t-kreatif-portofolio .cv-entry-org {
  color: var(--t-primary);
  font-weight: 600;
}
.cv.t-kreatif-portofolio .cv-entry-meta {
  font-size: 0.85em;
  color: #6b7280;
}
.cv.t-kreatif-portofolio .cv-skills-row {
  display: flex;
  flex-wrap: wrap;
  gap: 5pt;
}
.cv.t-kreatif-portofolio .cv-skill-badge {
  border: 1pt solid #d1d5db;
  border-radius: 999pt;
  padding: 2pt 8pt;
  font-size: 0.85em;
  font-weight: 600;
  color: #1f2937;
}
`;

/**
 * Kreatif Portofolio — Menyoroti karya, studi kasus, dan tautan portofolio dengan kartu grid bersih.
 * Struktur DOM berurutan dan teks dapat dipindai mesin screening ATS.
 */
export function KreatifPortofolio(props: TemplateProps) {
  const { data, theme, lang = "id" } = props;
  const privacy = theme.privacyMode;
  const p = data.profile;
  const pos = theme.photoPosition ?? "top-right";
  const labels = getSectionLabels(lang);
  const empLabels = getEmploymentLabels(lang);
  const langLabels = getLanguageLabels(lang);

  const entry = (
    role: string,
    org: string,
    meta: string,
    date: string,
    bullets: string[],
    key: string,
  ) => (
    <div className="cv-entry" key={key}>
      <div className="cv-entry-head">
        <span>
          <span className="cv-entry-role">{role}</span>
          {org ? <span className="cv-entry-org"> — {org}</span> : null}
        </span>
        <span className="cv-entry-meta">{date}</span>
      </div>
      {meta ? <div className="cv-entry-meta">{meta}</div> : null}
      <Bullets items={bullets} />
    </div>
  );

  const renderers = {
    summary: () =>
      data.summary.trim() ? (
        <section>
          <h2 className="cv-h2">{labels.summary}</h2>
          <p style={{ color: "#374151", lineHeight: 1.6 }}>{data.summary}</p>
        </section>
      ) : null,
    projects: () =>
      data.projects.length ? (
        <section>
          <h2 className="cv-h2">{labels.projects}</h2>
          <div className="cv-project-grid">
            {data.projects.map((pr) => (
              <div className="cv-project-card" key={pr.id}>
                <div className="cv-entry-role">{pr.name}</div>
                {pr.role ? <div className="cv-entry-meta">{pr.role}</div> : null}
                {pr.url ? (
                  <a
                    href={pr.url}
                    className="cv-entry-meta"
                    style={{ color: "var(--t-primary)", display: "block", marginTop: "2pt", wordBreak: "break-all" }}
                  >
                    {pr.url.replace(/^https?:\/\//, "")}
                  </a>
                ) : null}
                {pr.description ? (
                  <p style={{ marginTop: "4pt", fontSize: "0.86em", color: "#374151", lineHeight: 1.45 }}>
                    {pr.description}
                  </p>
                ) : null}
                <Bullets items={pr.bullets} />
              </div>
            ))}
          </div>
        </section>
      ) : null,
    experiences: () =>
      data.experiences.length ? (
        <section>
          <h2 className="cv-h2">{labels.experiences}</h2>
          {data.experiences.map((e) => {
            const loc = e.location ? ` (${e.location})` : "";
            const type = e.employmentType ? ` • ${empLabels[e.employmentType]}` : "";
            return entry(
              e.role,
              e.company,
              (loc || type) ? `${loc}${type}`.replace(/^ • /, "") : "",
              dateRange(e.start, e.end, e.current, lang),
              e.bullets,
              e.id,
            );
          })}
        </section>
      ) : null,
    skills: () =>
      data.skills.filter((s) => s.name.trim()).length ? (
        <section>
          <h2 className="cv-h2">{labels.skills}</h2>
          <div className="cv-skills-row">
            {data.skills
              .filter((s) => s.name.trim())
              .map((s) => (
                <span className="cv-skill-badge" key={s.id}>
                  {s.name}
                </span>
              ))}
          </div>
        </section>
      ) : null,
    education: () =>
      data.education.length ? (
        <section>
          <h2 className="cv-h2">{labels.education}</h2>
          {data.education.map((ed) => {
            const degreeLine = [ed.degree, ed.field].filter(Boolean).join(" — ");
            const gpa = ed.gpa ? `${lang === "en" ? "GPA" : "IPK"}: ${ed.gpa}` : "";
            return entry(
              degreeLine || ed.institution,
              degreeLine ? ed.institution : "",
              gpa,
              dateRange(ed.start, ed.end, false, lang),
              ed.highlights,
              ed.id,
            );
          })}
        </section>
      ) : null,
    certifications: () =>
      data.certifications.length ? (
        <section>
          <h2 className="cv-h2">{labels.certifications}</h2>
          {data.certifications.map((c) => (
            <div className="cv-entry" key={c.id}>
              <div className="cv-entry-head">
                <span className="cv-entry-role">{c.name}</span>
                <span className="cv-entry-meta">{c.issueDate}</span>
              </div>
              <div className="cv-entry-meta">
                {c.issuer} {c.credentialId ? `(ID: ${c.credentialId})` : ""}
              </div>
            </div>
          ))}
        </section>
      ) : null,
    organizations: () =>
      data.organizations.length ? (
        <section>
          <h2 className="cv-h2">{labels.organizations}</h2>
          {data.organizations.map((o) => (
            <div className="cv-entry" key={o.id}>
              <div className="cv-entry-head">
                <span className="cv-entry-role">{o.name}</span>
                <span className="cv-entry-meta">{dateRange(o.start, o.end, false, lang)}</span>
              </div>
              {o.role ? <div className="cv-entry-meta">{o.role}</div> : null}
              {o.description ? <p style={{ marginTop: "2pt", fontSize: "0.9em", color: "#4b5563" }}>{o.description}</p> : null}
            </div>
          ))}
        </section>
      ) : null,
    languages: () =>
      data.languages.length ? (
        <section>
          <h2 className="cv-h2">{labels.languages}</h2>
          <div className="cv-skills-row">
            {data.languages.map((l) => (
              <span className="cv-skill-badge" key={l.id}>
                {l.name} — {langLabels[l.level]}
              </span>
            ))}
          </div>
        </section>
      ) : null,
    references: () =>
      data.references.length ? (
        <section>
          <h2 className="cv-h2">{labels.references}</h2>
          {data.references.map((r) => (
            <div className="cv-entry" key={r.id}>
              <div className="cv-entry-role">{r.name}</div>
              <div className="cv-entry-meta">
                {r.position} {r.company ? `— ${r.company}` : ""}
              </div>
              {r.contact ? <div className="cv-entry-meta">{r.contact}</div> : null}
            </div>
          ))}
        </section>
      ) : null,
  };

  const renderCustom = (id: string) => {
    const c = data.customSections.find((x) => x.id === id);
    if (!c) return null;
    return (
      <section>
        <h2 className="cv-h2">{c.title || (lang === "en" ? "Additional Section" : "Bagian Tambahan")}</h2>
        {c.kind === "bullets" ? <Bullets items={c.bullets} /> : <p>{c.content}</p>}
      </section>
    );
  };

  return (
    <>
      {pos === "custom" && <Photo props={props} />}

      <header className={`cv-header ${pos !== "custom" ? `photo-${pos}` : ""}`}>
        <div style={{ flex: 1 }}>
          {p.title ? <div className="cv-kicker">{p.title}</div> : null}
          <h1 className="cv-name">{p.fullName || (lang === "en" ? "Your Full Name" : "Nama Lengkap Anda")}</h1>
          <div className="cv-contact">{contactInline(p, privacy)}</div>
          {!privacy && (p.website || p.github || p.linkedin) ? (
            <div className="cv-portfolio-bar">
              {p.website ? <span className="cv-portfolio-chip">{p.website.replace(/^https?:\/\//, "")}</span> : null}
              {p.github ? <span className="cv-portfolio-chip">{p.github.replace(/^https?:\/\//, "")}</span> : null}
              {p.linkedin ? <span className="cv-portfolio-chip">{p.linkedin.replace(/^https?:\/\//, "")}</span> : null}
            </div>
          ) : null}
        </div>
        {pos !== "custom" && <Photo props={props} />}
      </header>

      {renderOrderedSections(props, renderers as never, renderCustom)}
    </>
  );
}
