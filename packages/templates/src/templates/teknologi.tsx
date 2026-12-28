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

export const teknologiCss = `
.cv.t-teknologi { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, monospace; }
.cv.t-teknologi .cv-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12pt; background: #f8fafc; border: 1pt solid #e2e8f0; border-radius: 6pt; padding: 12pt; }
.cv.t-teknologi .cv-name { font-size: 1.85em; font-weight: 800; color: #0f172a; margin: 0; letter-spacing: -0.02em; }
.cv.t-teknologi .cv-title { font-size: 1.05em; color: var(--t-primary); margin: 2pt 0 4pt; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-weight: 600; }
.cv.t-teknologi .cv-contact { font-size: 0.88em; color: #475569; }
.cv.t-teknologi .cv-photo { width: 26mm; height: 26mm; object-fit: cover; border-radius: 6pt; border: 1.5pt solid var(--t-primary); margin-left: 10pt; }
.cv.t-teknologi .cv-h2 { font-size: 0.95em; font-weight: 700; color: #0f172a; text-transform: uppercase; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  letter-spacing: 0.08em; margin: 0 0 6pt; border-bottom: 1.5pt solid #cbd5e1; padding-bottom: 2pt; display: flex; align-items: center; justify-content: space-between; }
.cv.t-teknologi .cv-entry { margin-bottom: 0.8em; }
.cv.t-teknologi .cv-entry:last-child { margin-bottom: 0; }
.cv.t-teknologi .cv-entry-head { display: flex; justify-content: space-between; gap: 1em; }
.cv.t-teknologi .cv-entry-role { font-weight: 700; color: #0f172a; }
.cv.t-teknologi .cv-entry-org { color: var(--t-primary); font-weight: 600; }
.cv.t-teknologi .cv-entry-meta { font-size: 0.86em; color: #64748b; font-family: ui-monospace, monospace; }
.cv.t-teknologi .cv-skill-chips { display: flex; flex-wrap: wrap; gap: 4pt; }
.cv.t-teknologi .cv-skill { background: #0f172a; color: #f8fafc; border-radius: 4pt; padding: 2pt 7pt; font-size: 0.82em; font-family: ui-monospace, monospace; font-weight: 600; }
.cv.t-teknologi .cv-lang-line { margin-bottom: 0.15em; font-size: 0.9em; }
`;

export function Teknologi(props: TemplateProps) {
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
          {org ? <span className="cv-entry-org"> @ {org}</span> : null}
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
          <h2 className="cv-h2">// {labels.summary}</h2>
          <p>{data.summary}</p>
        </section>
      ) : null,
    experiences: () =>
      data.experiences.length ? (
        <section>
          <h2 className="cv-h2">// {labels.experiences}</h2>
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
          <h2 className="cv-h2">// {labels.education}</h2>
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
          <h2 className="cv-h2">// {labels.skills}</h2>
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
          <h2 className="cv-h2">// {labels.projects}</h2>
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
          <h2 className="cv-h2">// {labels.certifications}</h2>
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
          <h2 className="cv-h2">// {labels.organizations}</h2>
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
          <h2 className="cv-h2">// {labels.languages}</h2>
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
          <h2 className="cv-h2">// {labels.references}</h2>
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
        <h2 className="cv-h2">// {s.title || (lang === "en" ? "Custom Section" : "Bagian Kustom")}</h2>
        {s.kind === "text" ? <p>{s.content}</p> : <Bullets items={s.bullets} />}
      </section>
    );
  };

  return (
    <div className="cv-body">
      <header className="cv-header">
        <div>
          <h1 className="cv-name">{p.fullName || (lang === "en" ? "Your Full Name" : "Nama Lengkap")}</h1>
          {p.title ? <div className="cv-title">&lt;{p.title} /&gt;</div> : null}
          <div className="cv-contact">{contactInline(p, privacy)}</div>
        </div>
        <Photo props={props} />
      </header>

      {renderOrderedSections(props, renderers, renderCustom)}
    </div>
  );
}
