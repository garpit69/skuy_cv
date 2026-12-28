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

export const kreatifStudioCss = `
.cv.t-kreatif-studio {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  color: #111827;
  position: relative;
  padding: 0 !important;
}
.cv.t-kreatif-studio .cv-studio-banner {
  background: linear-gradient(135deg, var(--t-primary), color-mix(in srgb, var(--t-primary) 72%, #111827));
  color: #ffffff;
  padding: 24pt var(--t-m) 20pt;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16pt;
}
.cv.t-kreatif-studio .cv-studio-banner.photo-top-left {
  flex-direction: row-reverse;
  justify-content: flex-end;
}
.cv.t-kreatif-studio .cv-studio-banner.photo-top-center {
  flex-direction: column;
  text-align: center;
}
.cv.t-kreatif-studio .cv-studio-body {
  padding: 20pt var(--t-m) var(--t-m);
}
.cv.t-kreatif-studio .cv-name {
  font-size: 2.25em;
  font-weight: 900;
  color: #ffffff;
  margin: 0;
  letter-spacing: -0.025em;
  line-height: 1.08;
}
.cv.t-kreatif-studio .cv-title {
  font-size: 1.12em;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
  margin: 4pt 0 6pt;
  letter-spacing: 0.02em;
}
.cv.t-kreatif-studio .cv-contact {
  font-size: 0.86em;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.45;
}
.cv.t-kreatif-studio .cv-h2 {
  font-size: 1.02em;
  font-weight: 800;
  color: #111827;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin: 0 0 8pt;
  display: flex;
  align-items: center;
  gap: 8pt;
}
.cv.t-kreatif-studio .cv-h2::before {
  content: "";
  width: 14pt;
  height: 3pt;
  border-radius: 999pt;
  background: var(--t-primary);
  flex-shrink: 0;
}
.cv.t-kreatif-studio .cv-h2::after {
  content: "";
  flex: 1;
  height: 1pt;
  background: #e5e7eb;
}
.cv.t-kreatif-studio .cv-timeline-item {
  border-left: 2pt solid color-mix(in srgb, var(--t-primary) 30%, #e5e7eb);
  padding-left: 12pt;
  margin-left: 4pt;
  margin-bottom: 10pt;
}
.cv.t-kreatif-studio .cv-timeline-item:last-child {
  margin-bottom: 0;
}
.cv.t-kreatif-studio .cv-entry-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 1em;
}
.cv.t-kreatif-studio .cv-entry-role {
  font-weight: 800;
  color: #111827;
  font-size: 1em;
}
.cv.t-kreatif-studio .cv-entry-org {
  color: var(--t-primary);
  font-weight: 700;
}
.cv.t-kreatif-studio .cv-entry-meta {
  font-size: 0.85em;
  color: #6b7280;
}
.cv.t-kreatif-studio .cv-skill-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6pt;
}
.cv.t-kreatif-studio .cv-skill-tag {
  background: #f3f4f6;
  border-left: 2.5pt solid var(--t-primary);
  padding: 3pt 8pt;
  font-size: 0.86em;
  font-weight: 600;
  color: #111827;
  border-radius: 0 4pt 4pt 0;
}
`;

/**
 * Kreatif Studio — Desain banner editorial berani dengan alur DOM satu kolom murni,
 * sehingga tampil ekspresif untuk manusia dengan teks yang tetap mudah dibaca parser ATS.
 */
export function KreatifStudio(props: TemplateProps) {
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
    <div className="cv-timeline-item" key={key}>
      <div className="cv-entry-head">
        <span>
          <span className="cv-entry-role">{role}</span>
          {org ? <span className="cv-entry-org"> · {org}</span> : null}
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
    projects: () =>
      data.projects.length ? (
        <section>
          <h2 className="cv-h2">{labels.projects}</h2>
          {data.projects.map((pr) => (
            <div className="cv-timeline-item" key={pr.id}>
              <div className="cv-entry-head">
                <span className="cv-entry-role">{pr.name}</span>
                {pr.url ? (
                  <a
                    href={pr.url}
                    className="cv-entry-meta"
                    style={{ color: "var(--t-primary)", textDecoration: "underline" }}
                  >
                    {pr.url.replace(/^https?:\/\//, "")}
                  </a>
                ) : null}
              </div>
              {pr.role ? <div className="cv-entry-meta">{lang === "en" ? "Role" : "Peran"}: {pr.role}</div> : null}
              {pr.description ? <p style={{ marginTop: "2pt", fontSize: "0.9em", color: "#4b5563" }}>{pr.description}</p> : null}
              <Bullets items={pr.bullets} />
            </div>
          ))}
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
    skills: () =>
      data.skills.filter((s) => s.name.trim()).length ? (
        <section>
          <h2 className="cv-h2">{labels.skills}</h2>
          <div className="cv-skill-grid">
            {data.skills
              .filter((s) => s.name.trim())
              .map((s) => (
                <span className="cv-skill-tag" key={s.id}>
                  {s.name}
                </span>
              ))}
          </div>
        </section>
      ) : null,
    certifications: () =>
      data.certifications.length ? (
        <section>
          <h2 className="cv-h2">{labels.certifications}</h2>
          {data.certifications.map((c) => (
            <div className="cv-timeline-item" key={c.id}>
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
            <div className="cv-timeline-item" key={o.id}>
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
          <div className="cv-skill-grid">
            {data.languages.map((l) => (
              <span className="cv-skill-tag" key={l.id}>
                {l.name} ({langLabels[l.level]})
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
            <div className="cv-timeline-item" key={r.id}>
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

      <header className={`cv-studio-banner ${pos !== "custom" ? `photo-${pos}` : ""}`}>
        <div style={{ flex: 1 }}>
          <h1 className="cv-name">{p.fullName || (lang === "en" ? "Your Full Name" : "Nama Lengkap Anda")}</h1>
          {p.title ? <div className="cv-title">{p.title}</div> : null}
          <div className="cv-contact">{contactInline(p, privacy)}</div>
        </div>
        {pos !== "custom" && (
          <Photo
            props={props}
            style={{ border: "2.5pt solid rgba(255,255,255,0.8)" }}
          />
        )}
      </header>

      <div className="cv-studio-body">
        {renderOrderedSections(props, renderers as never, renderCustom)}
      </div>
    </>
  );
}
