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

export const casualCss = `
.cv.t-casual {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  color: #1e293b;
  position: relative;
}
.cv.t-casual .cv-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16pt;
  padding: 16pt 18pt;
  background: color-mix(in srgb, var(--t-primary) 8%, #ffffff);
  border: 1pt solid color-mix(in srgb, var(--t-primary) 20%, transparent);
  border-radius: 12pt;
  margin-bottom: var(--t-gap);
}
.cv.t-casual .cv-header.photo-top-left {
  flex-direction: row-reverse;
  justify-content: flex-end;
}
.cv.t-casual .cv-header.photo-top-center {
  flex-direction: column;
  text-align: center;
}
.cv.t-casual .cv-header-main {
  flex: 1;
}
.cv.t-casual .cv-badge-greet {
  display: inline-block;
  padding: 2pt 8pt;
  background: color-mix(in srgb, var(--t-primary) 15%, transparent);
  color: var(--t-primary);
  font-size: 0.8em;
  font-weight: 700;
  border-radius: 999pt;
  margin-bottom: 5pt;
  letter-spacing: 0.02em;
}
.cv.t-casual .cv-name {
  font-size: 2.1em;
  font-weight: 800;
  color: #0f172a;
  margin: 0;
  letter-spacing: -0.02em;
  line-height: 1.1;
}
.cv.t-casual .cv-title {
  font-size: 1.15em;
  color: var(--t-primary);
  margin: 4pt 0 6pt;
  font-weight: 600;
}
.cv.t-casual .cv-contact {
  font-size: 0.88em;
  color: #64748b;
  line-height: 1.45;
}
.cv.t-casual .cv-h2 {
  font-size: 1.05em;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.01em;
  margin: 0 0 7pt;
  display: flex;
  align-items: center;
  gap: 6pt;
}
.cv.t-casual .cv-h2::before {
  content: "";
  display: inline-block;
  width: 7pt;
  height: 7pt;
  border-radius: 999pt;
  background: var(--t-primary);
}
.cv.t-casual .cv-card-entry {
  background: #f8fafc;
  border: 1pt solid #e2e8f0;
  border-radius: 8pt;
  padding: 8pt 10pt;
  margin-bottom: 8pt;
}
.cv.t-casual .cv-card-entry:last-child {
  margin-bottom: 0;
}
.cv.t-casual .cv-entry-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 1em;
}
.cv.t-casual .cv-entry-role {
  font-weight: 700;
  color: #0f172a;
  font-size: 0.98em;
}
.cv.t-casual .cv-entry-org {
  color: var(--t-primary);
  font-weight: 600;
}
.cv.t-casual .cv-entry-meta {
  font-size: 0.85em;
  color: #64748b;
}
.cv.t-casual .cv-skill-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5pt;
}
.cv.t-casual .cv-skill-pill {
  background: color-mix(in srgb, var(--t-primary) 10%, #ffffff);
  color: var(--t-primary);
  border: 1pt solid color-mix(in srgb, var(--t-primary) 25%, transparent);
  border-radius: 999pt;
  padding: 2.5pt 9pt;
  font-size: 0.85em;
  font-weight: 600;
}
.cv.t-casual .cv-lang-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4pt 8pt;
  background: #f8fafc;
  border-radius: 6pt;
  margin-bottom: 4pt;
  font-size: 0.9em;
}
`;

export function Casual(props: TemplateProps) {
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
    <div className="cv-card-entry" key={key}>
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
          <div className="cv-card-entry" style={{ background: "#ffffff", borderColor: "#cbd5e1" }}>
            <p style={{ lineHeight: 1.6 }}>{data.summary}</p>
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
    education: () =>
      data.education.length ? (
        <section>
          <h2 className="cv-h2">{labels.education}</h2>
          {data.education.map((ed) => {
            const degreeLine = [ed.degree, ed.field].filter(Boolean).join(" - ");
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
    skills: () => {
      const valid = data.skills.filter((s) => s.name.trim());
      if (!valid.length) return null;
      return (
        <section>
          <h2 className="cv-h2">{labels.skills}</h2>
          <div className="cv-skill-chips">
            {valid.map((s) => (
              <span className="cv-skill-pill" key={s.id}>
                {s.name}
              </span>
            ))}
          </div>
        </section>
      );
    },
    projects: () =>
      data.projects.length ? (
        <section>
          <h2 className="cv-h2">{labels.projects}</h2>
          {data.projects.map((pr) => (
            <div className="cv-card-entry" key={pr.id}>
              <div className="cv-entry-head">
                <span className="cv-entry-role">{pr.name}</span>
                {pr.url ? (
                  <a
                    href={pr.url}
                    className="cv-entry-meta"
                    style={{ color: "var(--t-primary)", textDecoration: "underline" }}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {lang === "en" ? "Project Link" : "Tautan Proyek"} ↗
                  </a>
                ) : null}
              </div>
              {pr.role ? <div className="cv-entry-meta">{lang === "en" ? "Role" : "Peran"}: {pr.role}</div> : null}
              {pr.description ? <p style={{ marginTop: "3pt", fontSize: "0.92em" }}>{pr.description}</p> : null}
              <Bullets items={pr.bullets} />
            </div>
          ))}
        </section>
      ) : null,
    certifications: () =>
      data.certifications.length ? (
        <section>
          <h2 className="cv-h2">{labels.certifications}</h2>
          {data.certifications.map((c) => (
            <div className="cv-card-entry" key={c.id}>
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
            <div className="cv-card-entry" key={o.id}>
              <div className="cv-entry-head">
                <span className="cv-entry-role">{o.name}</span>
                <span className="cv-entry-meta">{dateRange(o.start, o.end, false, lang)}</span>
              </div>
              {o.role ? <div className="cv-entry-meta">{o.role}</div> : null}
              {o.description ? <p style={{ marginTop: "3pt", fontSize: "0.92em" }}>{o.description}</p> : null}
            </div>
          ))}
        </section>
      ) : null,
    languages: () =>
      data.languages.length ? (
        <section>
          <h2 className="cv-h2">{labels.languages}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180pt, 1fr))", gap: "6pt" }}>
            {data.languages.map((l) => (
              <div className="cv-lang-card" key={l.id}>
                <span style={{ fontWeight: 600 }}>{l.name}</span>
                <span style={{ color: "#64748b", fontSize: "0.85em" }}>{langLabels[l.level]}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null,
    references: () =>
      data.references.length ? (
        <section>
          <h2 className="cv-h2">{labels.references}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200pt, 1fr))", gap: "6pt" }}>
            {data.references.map((r) => (
              <div className="cv-card-entry" key={r.id}>
                <div className="cv-entry-role">{r.name}</div>
                <div className="cv-entry-meta">
                  {r.position} {r.company ? `— ${r.company}` : ""}
                </div>
                {r.contact ? <div className="cv-entry-meta">{r.contact}</div> : null}
              </div>
            ))}
          </div>
        </section>
      ) : null,
  };

  const renderCustom = (id: string) => {
    const c = data.customSections.find((x) => x.id === id);
    if (!c) return null;
    return (
      <section>
        <h2 className="cv-h2">{c.title || (lang === "en" ? "Additional Section" : "Bagian Tambahan")}</h2>
        <div className="cv-card-entry">
          {c.kind === "bullets" ? <Bullets items={c.bullets} /> : <p>{c.content}</p>}
        </div>
      </section>
    );
  };

  return (
    <>
      {/* Jika foto kustom diposisikan bebas di kanvas */}
      {pos === "custom" && <Photo props={props} />}

      <header className={`cv-header photo-${pos}`}>
        <div className="cv-header-main">
          <span className="cv-badge-greet">{lang === "en" ? "Hello, I am" : "Halo, Saya"}</span>
          <h1 className="cv-name">{p.fullName || (lang === "en" ? "Your Full Name" : "Nama Lengkap Anda")}</h1>
          {p.title ? <div className="cv-title">{p.title}</div> : null}
          <div className="cv-contact">{contactInline(p, privacy)}</div>
        </div>
        {pos !== "custom" && <Photo props={props} />}
      </header>

      {renderOrderedSections(props, renderers, renderCustom)}
    </>
  );
}

