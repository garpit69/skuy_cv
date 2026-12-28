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

export const kreatifMinimalCss = `
.cv.t-kreatif-minimal {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  color: #111827;
  position: relative;
}
.cv.t-kreatif-minimal .cv-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16pt;
  margin-bottom: 18pt;
}
.cv.t-kreatif-minimal .cv-header.photo-top-left {
  flex-direction: row-reverse;
  justify-content: flex-end;
}
.cv.t-kreatif-minimal .cv-header.photo-top-center {
  flex-direction: column;
  text-align: center;
}
.cv.t-kreatif-minimal .cv-name {
  font-size: 2.3em;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #111827;
  margin: 0;
  line-height: 1.08;
}
.cv.t-kreatif-minimal .cv-title {
  font-size: 1.08em;
  font-weight: 600;
  color: var(--t-primary);
  margin-top: 3pt;
}
.cv.t-kreatif-minimal .cv-contact {
  font-size: 0.85em;
  color: #6b7280;
  margin-top: 6pt;
}
.cv.t-kreatif-minimal .cv-section {
  display: grid;
  grid-template-columns: 38mm 1fr;
  gap: 12pt;
  padding-top: 10pt;
  border-top: 1pt solid #e5e7eb;
}
.cv.t-kreatif-minimal .cv-h2 {
  font-size: 0.86em;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--t-primary);
  margin: 1pt 0 0;
}
.cv.t-kreatif-minimal .cv-entry {
  margin-bottom: 8pt;
}
.cv.t-kreatif-minimal .cv-entry:last-child {
  margin-bottom: 0;
}
.cv.t-kreatif-minimal .cv-entry-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 1em;
}
.cv.t-kreatif-minimal .cv-entry-role {
  font-weight: 700;
  color: #111827;
}
.cv.t-kreatif-minimal .cv-entry-org {
  color: #4b5563;
  font-weight: 500;
}
.cv.t-kreatif-minimal .cv-entry-meta {
  font-size: 0.84em;
  color: #6b7280;
}
.cv.t-kreatif-minimal .cv-pill-list {
  display: flex;
  flex-wrap: wrap;
  gap: 5pt;
}
.cv.t-kreatif-minimal .cv-pill {
  background: #f3f4f6;
  color: #111827;
  border-radius: 4pt;
  padding: 2pt 7pt;
  font-size: 0.85em;
  font-weight: 600;
}
`;

/**
 * Kreatif Minimalis — Tata letak Swiss Editorial 2-zona dengan judul seksi di kiri
 * dan konten linier di kanan, rapi secara estetika serta mudah dibaca mesin screening ATS.
 */
export function KreatifMinimal(props: TemplateProps) {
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
        <>
          <h2 className="cv-h2">{labels.summary}</h2>
          <p style={{ color: "#374151", lineHeight: 1.6 }}>{data.summary}</p>
        </>
      ) : null,
    experiences: () =>
      data.experiences.length ? (
        <>
          <h2 className="cv-h2">{labels.experiences}</h2>
          <div>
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
          </div>
        </>
      ) : null,
    education: () =>
      data.education.length ? (
        <>
          <h2 className="cv-h2">{labels.education}</h2>
          <div>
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
          </div>
        </>
      ) : null,
    projects: () =>
      data.projects.length ? (
        <>
          <h2 className="cv-h2">{labels.projects}</h2>
          <div>
            {data.projects.map((pr) => (
              <div className="cv-entry" key={pr.id}>
                <div className="cv-entry-head">
                  <span className="cv-entry-role">{pr.name}</span>
                  {pr.url ? (
                    <a href={pr.url} className="cv-entry-meta" style={{ color: "var(--t-primary)" }}>
                      {pr.url.replace(/^https?:\/\//, "")}
                    </a>
                  ) : null}
                </div>
                {pr.role ? <div className="cv-entry-meta">{pr.role}</div> : null}
                {pr.description ? <p style={{ fontSize: "0.9em", color: "#4b5563" }}>{pr.description}</p> : null}
                <Bullets items={pr.bullets} />
              </div>
            ))}
          </div>
        </>
      ) : null,
    skills: () =>
      data.skills.filter((s) => s.name.trim()).length ? (
        <>
          <h2 className="cv-h2">{labels.skills}</h2>
          <div className="cv-pill-list">
            {data.skills
              .filter((s) => s.name.trim())
              .map((s) => (
                <span className="cv-pill" key={s.id}>
                  {s.name}
                </span>
              ))}
          </div>
        </>
      ) : null,
    certifications: () =>
      data.certifications.length ? (
        <>
          <h2 className="cv-h2">{labels.certifications}</h2>
          <div>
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
          </div>
        </>
      ) : null,
    organizations: () =>
      data.organizations.length ? (
        <>
          <h2 className="cv-h2">{labels.organizations}</h2>
          <div>
            {data.organizations.map((o) => (
              <div className="cv-entry" key={o.id}>
                <div className="cv-entry-head">
                  <span className="cv-entry-role">{o.name}</span>
                  <span className="cv-entry-meta">{dateRange(o.start, o.end, false, lang)}</span>
                </div>
                {o.role ? <div className="cv-entry-meta">{o.role}</div> : null}
                {o.description ? <p style={{ fontSize: "0.9em", color: "#4b5563" }}>{o.description}</p> : null}
              </div>
            ))}
          </div>
        </>
      ) : null,
    languages: () =>
      data.languages.length ? (
        <>
          <h2 className="cv-h2">{labels.languages}</h2>
          <div className="cv-pill-list">
            {data.languages.map((l) => (
              <span className="cv-pill" key={l.id}>
                {l.name} ({langLabels[l.level]})
              </span>
            ))}
          </div>
        </>
      ) : null,
    references: () =>
      data.references.length ? (
        <>
          <h2 className="cv-h2">{labels.references}</h2>
          <div>
            {data.references.map((r) => (
              <div className="cv-entry" key={r.id}>
                <div className="cv-entry-role">{r.name}</div>
                <div className="cv-entry-meta">
                  {r.position} {r.company ? `— ${r.company}` : ""}
                </div>
                {r.contact ? <div className="cv-entry-meta">{r.contact}</div> : null}
              </div>
            ))}
          </div>
        </>
      ) : null,
  };

  const renderCustom = (id: string) => {
    const c = data.customSections.find((x) => x.id === id);
    if (!c) return null;
    return (
      <>
        <h2 className="cv-h2">{c.title || (lang === "en" ? "Additional" : "Tambahan")}</h2>
        <div>{c.kind === "bullets" ? <Bullets items={c.bullets} /> : <p>{c.content}</p>}</div>
      </>
    );
  };

  return (
    <>
      {pos === "custom" && <Photo props={props} />}

      <header className={`cv-header ${pos !== "custom" ? `photo-${pos}` : ""}`}>
        <div style={{ flex: 1 }}>
          <h1 className="cv-name">{p.fullName || (lang === "en" ? "Your Full Name" : "Nama Lengkap Anda")}</h1>
          {p.title ? <div className="cv-title">{p.title}</div> : null}
          <div className="cv-contact">{contactInline(p, privacy)}</div>
        </div>
        {pos !== "custom" && <Photo props={props} />}
      </header>

      {renderOrderedSections(props, renderers as never, renderCustom)}
    </>
  );
}
