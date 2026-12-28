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

export const atsMinimalisCss = `
.cv.t-ats-minimalis { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
.cv.t-ats-minimalis .cv-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12pt; border-bottom: 1.5pt solid #111827; padding-bottom: 8pt; }
.cv.t-ats-minimalis .cv-name { font-size: 1.85em; font-weight: 800; color: #111827; margin: 0; letter-spacing: -0.02em; line-height: 1.1; }
.cv.t-ats-minimalis .cv-title { font-size: 1.05em; color: var(--t-primary); margin: 3pt 0 4pt; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
.cv.t-ats-minimalis .cv-contact { font-size: 0.88em; color: #4b5563; line-height: 1.4; }
.cv.t-ats-minimalis .cv-photo { width: 25mm; height: 25mm; object-fit: cover; border-radius: 4pt; border: 1pt solid #e5e7eb; margin-left: 12pt; }
.cv.t-ats-minimalis .cv-h2 { font-size: 0.95em; font-weight: 800; color: #111827; text-transform: uppercase; letter-spacing: 0.08em; margin: 0 0 5pt; display: flex; align-items: center; gap: 5pt; }
.cv.t-ats-minimalis .cv-h2::before { content: ""; display: inline-block; width: 3.5pt; height: 10pt; background: var(--t-primary); border-radius: 1pt; }
.cv.t-ats-minimalis .cv-entry { margin-bottom: 0.7em; }
.cv.t-ats-minimalis .cv-entry:last-child { margin-bottom: 0; }
.cv.t-ats-minimalis .cv-entry-head { display: flex; justify-content: space-between; gap: 1em; }
.cv.t-ats-minimalis .cv-entry-role { font-weight: 700; color: #111827; }
.cv.t-ats-minimalis .cv-entry-org { color: #374151; font-weight: 600; }
.cv.t-ats-minimalis .cv-entry-meta { font-size: 0.88em; color: #6b7280; }
.cv.t-ats-minimalis .cv-skill-chips { display: flex; flex-wrap: wrap; gap: 4pt; }
.cv.t-ats-minimalis .cv-skill { background: #f3f4f6; color: #1f2937; border-radius: 3pt; padding: 1.5pt 6pt; font-size: 0.85em; font-weight: 500; }
.cv.t-ats-minimalis .cv-lang-line { margin-bottom: 0.15em; font-size: 0.92em; }
`;

export function AtsMinimalis(props: TemplateProps) {
  const { data, theme, lang = "id" } = props;
  const privacy = theme.privacyMode;
  const p = data.profile;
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
          <p>{data.summary}</p>
        </section>
      ) : null,
    experiences: () =>
      data.experiences.length ? (
        <section>
          <h2 className="cv-h2">{labels.experiences}</h2>
          {data.experiences.map((e) =>
            entry(
              e.role,
              e.company,
              [e.location, e.employmentType ? empLabels[e.employmentType] : ""]
                .filter(Boolean)
                .join(" • "),
              dateRange(e.start, e.end, e.current, lang),
              e.bullets,
              e.id,
            ),
          )}
        </section>
      ) : null,
    education: () =>
      data.education.length ? (
        <section>
          <h2 className="cv-h2">{labels.education}</h2>
          {data.education.map((e) =>
            entry(
              [e.degree, e.field].filter(Boolean).join(" — ") || e.institution,
              e.institution,
              [e.gpa && !privacy ? `${lang === "en" ? "GPA" : "IPK"} ${e.gpa}` : ""].filter(Boolean).join(" • "),
              dateRange(e.start, e.end, false, lang),
              e.highlights,
              e.id,
            ),
          )}
        </section>
      ) : null,
    skills: () =>
      data.skills.length ? (
        <section>
          <h2 className="cv-h2">{labels.skills}</h2>
          <div className="cv-skill-chips">
            {data.skills.map((s) => (
              <span className="cv-skill" key={s.id}>
                {s.name}
              </span>
            ))}
          </div>
        </section>
      ) : null,
    projects: () =>
      data.projects.length ? (
        <section>
          <h2 className="cv-h2">{labels.projects}</h2>
          {data.projects.map((pr) => (
            <div className="cv-entry" key={pr.id}>
              <div className="cv-entry-head">
                <span className="cv-entry-role">
                  {pr.name}
                  {pr.role ? ` — ${pr.role}` : ""}
                </span>
                {pr.url ? <span className="cv-entry-meta">{pr.url}</span> : null}
              </div>
              {pr.description ? <p>{pr.description}</p> : null}
              <Bullets items={pr.bullets} />
            </div>
          ))}
        </section>
      ) : null,
    certifications: () =>
      data.certifications.length ? (
        <section>
          <h2 className="cv-h2">{labels.certifications}</h2>
          {data.certifications.map((c) =>
            entry(
              c.name,
              c.issuer,
              !privacy && c.credentialId ? `ID: ${c.credentialId}` : "",
              c.issueDate,
              [],
              c.id,
            ),
          )}
        </section>
      ) : null,
    organizations: () =>
      data.organizations.length ? (
        <section>
          <h2 className="cv-h2">{labels.organizations}</h2>
          {data.organizations.map((o) =>
            entry(
              o.role,
              o.name,
              "",
              dateRange(o.start, o.end, false, lang),
              [o.description].filter(Boolean),
              o.id,
            ),
          )}
        </section>
      ) : null,
    languages: () =>
      data.languages.length ? (
        <section>
          <h2 className="cv-h2">{labels.languages}</h2>
          {data.languages.map((l) => (
            <div className="cv-lang-line" key={l.id}>
              <strong>{l.name}</strong> — {langLabels[l.level]}
            </div>
          ))}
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
                {[r.position, r.company, privacy ? "" : r.contact, r.relationship]
                  .filter(Boolean)
                  .join(" • ")}
              </div>
            </div>
          ))}
        </section>
      ) : null,
  };

  const renderCustom = (id: string) => {
    const s = data.customSections.find((x) => x.id === id);
    if (!s) return null;
    return (
      <section>
        <h2 className="cv-h2">{s.title || (lang === "en" ? "Custom Section" : "Bagian Kustom")}</h2>
        {s.kind === "text" ? <p>{s.content}</p> : <Bullets items={s.bullets} />}
      </section>
    );
  };

  return (
    <div className="cv-body">
      <header className="cv-header">
        <div>
          <h1 className="cv-name">{p.fullName || (lang === "en" ? "Your Full Name" : "Nama Lengkap")}</h1>
          {p.title ? <div className="cv-title">{p.title}</div> : null}
          <div className="cv-contact">{contactInline(p, privacy)}</div>
        </div>
        <Photo props={props} />
      </header>

      {renderOrderedSections(props, renderers, renderCustom)}
    </div>
  );
}
