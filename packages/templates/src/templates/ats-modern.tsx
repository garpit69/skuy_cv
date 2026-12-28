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

export const atsModernCss = `
.cv.t-ats-modern { border-top: 4pt solid var(--t-primary); padding-top: calc(var(--t-m) - 6pt); }
.cv.t-ats-modern .cv-header { display: flex; gap: 10pt; align-items: flex-start; }
.cv.t-ats-modern .cv-header-main { flex: 1; }
.cv.t-ats-modern .cv-photo { width: 24mm; height: 24mm; object-fit: cover; border-radius: 50%; flex-shrink: 0; }
.cv.t-ats-modern .cv-name { font-size: 1.9em; font-weight: 800; color: var(--t-primary); margin: 0; letter-spacing: -0.01em; }
.cv.t-ats-modern .cv-title { font-size: 1.1em; color: #374151; margin: 0.15em 0 0.5em; font-weight: 600; }
.cv.t-ats-modern .cv-contact { font-size: 0.9em; color: #4b5563; margin-bottom: var(--t-gap); }
.cv.t-ats-modern .cv-h2 { font-size: 0.98em; font-weight: 800; color: var(--t-primary); text-transform: uppercase;
  letter-spacing: 0.06em; margin: 0 0 0.5em; }
.cv.t-ats-modern .cv-h2::after { content: ""; display: block; width: 100%; height: 1pt;
  background: linear-gradient(to right, var(--t-primary), transparent); margin-top: 2pt; }
.cv.t-ats-modern .cv-entry { margin-bottom: 0.8em; padding-left: 6pt; border-left: 1.5pt solid #e5e7eb; }
.cv.t-ats-modern .cv-entry:last-child { margin-bottom: 0; }
.cv.t-ats-modern .cv-entry-head { display: flex; justify-content: space-between; gap: 1em; }
.cv.t-ats-modern .cv-entry-role { font-weight: 700; }
.cv.t-ats-modern .cv-entry-org { color: var(--t-primary); font-weight: 600; }
.cv.t-ats-modern .cv-entry-meta { font-size: 0.88em; color: #6b7280; }
.cv.t-ats-modern .cv-skill-chips { display: flex; flex-wrap: wrap; gap: 3pt 4pt; }
.cv.t-ats-modern .cv-skill { border: 0.8pt solid var(--t-primary); color: var(--t-primary);
  border-radius: 999pt; padding: 0.5pt 6pt; font-size: 0.85em; }
.cv.t-ats-modern .cv-lang-line { margin-bottom: 0.15em; }
`;

export function AtsModern(props: TemplateProps) {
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
              [e.location, e.employmentType ? empLabels[e.employmentType] : ""].filter(Boolean).join(" • "),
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
              e.gpa ? `${lang === "en" ? "GPA" : "IPK"} ${e.gpa}` : "",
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
          {data.projects.map((pr) =>
            entry(
              pr.name,
              pr.role,
              [pr.url, pr.description].filter(Boolean).join(" • "),
              "",
              pr.bullets,
              pr.id,
            ),
          )}
        </section>
      ) : null,
    certifications: () =>
      data.certifications.length ? (
        <section>
          <h2 className="cv-h2">{labels.certifications}</h2>
          {data.certifications.map((c) =>
            entry(c.name, c.issuer, c.credentialId, c.issueDate ? c.issueDate.split("-")[0] : "", [], c.id),
          )}
        </section>
      ) : null,
    organizations: () =>
      data.organizations.length ? (
        <section>
          <h2 className="cv-h2">{labels.organizations}</h2>
          {data.organizations.map((o) =>
            entry(o.role, o.name, o.description, dateRange(o.start, o.end, false, lang), [], o.id),
          )}
        </section>
      ) : null,
    languages: () =>
      data.languages.length ? (
        <section>
          <h2 className="cv-h2">{labels.languages}</h2>
          {data.languages.map((l) => (
            <div className="cv-lang-line" key={l.id}>
              {l.name} — {langLabels[l.level]}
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
              <span className="cv-entry-role">{r.name}</span>
              <div className="cv-entry-meta">
                {[r.position, r.company, privacy ? "" : r.contact].filter(Boolean).join(" • ")}
              </div>
            </div>
          ))}
        </section>
      ) : null,
  };

  const custom = (id: string) => {
    const c = data.customSections.find((x) => x.id === id);
    if (!c) return null;
    const empty = c.kind === "text" ? !c.content.trim() : c.bullets.every((b) => !b.trim());
    if (empty) return null;
    return (
      <section>
        <h2 className="cv-h2">{c.title}</h2>
        {c.kind === "text" ? <p>{c.content}</p> : <Bullets items={c.bullets} />}
      </section>
    );
  };

  return (
    <div className="cv-body">
      <div className="cv-header">
        <div className="cv-header-main">
          <h1 className="cv-name">{p.fullName || (lang === "en" ? "Your Name" : "Nama Anda")}</h1>
          {p.title ? <div className="cv-title">{p.title}</div> : null}
          <div className="cv-contact">{contactInline(p, privacy)}</div>
        </div>
        <Photo props={props} />
      </div>
      {renderOrderedSections(props, renderers, custom)}
    </div>
  );
}
