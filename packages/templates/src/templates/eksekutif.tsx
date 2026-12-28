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

export const eksekutifCss = `
.cv.t-eksekutif { font-family: 'Times New Roman', Times, Georgia, serif; line-height: 1.45; }
.cv.t-eksekutif .cv-header { text-align: center; margin-bottom: 14pt; border-bottom: 2pt double #1f2937; padding-bottom: 10pt; }
.cv.t-eksekutif .cv-photo-box { display: flex; justify-content: center; margin-bottom: 6pt; }
.cv.t-eksekutif .cv-photo { width: 28mm; height: 32mm; object-fit: cover; border: 1pt solid #1f2937; padding: 1pt; margin: 0 auto 6pt; }
.cv.t-eksekutif .cv-name { font-size: 2.1em; font-weight: 700; color: #111827; letter-spacing: 0.04em; margin: 0; text-transform: uppercase; }
.cv.t-eksekutif .cv-title { font-size: 1.1em; color: var(--t-primary); margin: 3pt 0 5pt; font-weight: 600; font-style: italic; letter-spacing: 0.03em; }
.cv.t-eksekutif .cv-contact { font-size: 0.9em; color: #374151; }
.cv.t-eksekutif .cv-h2 { font-size: 1.05em; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #111827;
  border-bottom: 1pt solid var(--t-primary); padding-bottom: 2pt; margin: 0 0 5pt; }
.cv.t-eksekutif .cv-entry { margin-bottom: 0.75em; }
.cv.t-eksekutif .cv-entry:last-child { margin-bottom: 0; }
.cv.t-eksekutif .cv-entry-head { display: flex; justify-content: space-between; gap: 1em; }
.cv.t-eksekutif .cv-entry-role { font-weight: 700; color: #111827; font-size: 1em; }
.cv.t-eksekutif .cv-entry-org { font-weight: 600; color: var(--t-primary); font-style: italic; }
.cv.t-eksekutif .cv-entry-meta { font-size: 0.88em; color: #4b5563; }
.cv.t-eksekutif .cv-skills-list { display: block; }
.cv.t-eksekutif .cv-skill { margin-bottom: 0.15em; }
.cv.t-eksekutif .cv-lang-line { margin-bottom: 0.15em; }
`;

export function Eksekutif(props: TemplateProps) {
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
          <p style={{ textAlign: "justify" }}>{data.summary}</p>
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
          <p className="cv-skills-list">
            {data.skills.map((s, idx) => (
              <span key={s.id}>
                <strong>{s.name}</strong>
                {idx < data.skills.length - 1 ? " • " : ""}
              </span>
            ))}
          </p>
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
              !privacy && c.credentialId ? `${lang === "en" ? "Credential ID" : "Nomor Registrasi"}: ${c.credentialId}` : "",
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
        <Photo props={props} />
        <h1 className="cv-name">{p.fullName || (lang === "en" ? "Your Full Name" : "Nama Lengkap")}</h1>
        {p.title ? <div className="cv-title">{p.title}</div> : null}
        <div className="cv-contact">{contactInline(p, privacy)}</div>
      </header>

      {renderOrderedSections(props, renderers, renderCustom)}
    </div>
  );
}
