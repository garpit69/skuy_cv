import React from "react";
import type { TemplateProps } from "../common.js";
import {
  Bullets,
  Photo,
  contactItems,
  dateRange,
  fmtDate,
  getEmploymentLabels,
  getLanguageLabels,
  getSectionLabels,
  renderOrderedSections,
} from "../common.js";

export const europassCss = `
.cv.t-europass .cv-header { display: flex; gap: 12pt; margin-bottom: var(--t-gap); }
.cv.t-europass .cv-header-text { flex: 1; }
.cv.t-europass .cv-name { font-size: 1.7em; font-weight: 400; margin: 0; color: var(--t-primary); }
.cv.t-europass .cv-title { font-size: 1.02em; font-weight: 600; margin: 0.1em 0 0.6em; }
.cv.t-europass .cv-contact-list { list-style: none; padding: 0; font-size: 0.9em; }
.cv.t-europass .cv-contact-list li { margin-bottom: 0.1em; }
.cv.t-europass .cv-photo { width: 28mm; height: 35mm; object-fit: cover; border: 1pt solid #d1d5db; }
.cv.t-europass .cv-h2 { background: #eef2f7; color: var(--t-primary); font-size: 0.95em; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.04em; padding: 2.5pt 6pt; margin: 0 0 0.55em; }
.cv.t-europass .cv-entry { margin-bottom: 0.8em; }
.cv.t-europass .cv-entry:last-child { margin-bottom: 0; }
.cv.t-europass .cv-entry-head { display: flex; justify-content: space-between; }
.cv.t-europass .cv-entry-role { font-weight: 700; }
.cv.t-europass .cv-entry-meta { font-size: 0.88em; color: #4b5563; }
.cv.t-europass .cv-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2pt 12pt; }
.cv.t-europass .cv-lang-line { display: flex; justify-content: space-between; }
.cv.t-europass .cv-skill { display: flex; justify-content: space-between; }
.cv.t-europass .cv-dots { letter-spacing: 1pt; color: var(--t-primary); }
`;

function Dots({ level }: { level: number }) {
  return <span className="cv-dots">{"●".repeat(level)}{"○".repeat(5 - level)}</span>;
}

export function Europass(props: TemplateProps) {
  const { data, theme, lang = "id" } = props;
  const privacy = theme.privacyMode;
  const p = data.profile;
  const labels = getSectionLabels(lang);
  const empLabels = getEmploymentLabels(lang);
  const langLabels = getLanguageLabels(lang);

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
          {data.experiences.map((e) => (
            <div className="cv-entry" key={e.id}>
              <div className="cv-entry-head">
                <span className="cv-entry-role">{e.role || "—"}</span>
                <span className="cv-entry-meta">{dateRange(e.start, e.end, e.current, lang)}</span>
              </div>
              <div className="cv-entry-meta">
                {[e.company, e.location, e.employmentType ? empLabels[e.employmentType] : ""]
                  .filter(Boolean)
                  .join(" • ")}
              </div>
              <Bullets items={e.bullets} />
            </div>
          ))}
        </section>
      ) : null,
    education: () =>
      data.education.length ? (
        <section>
          <h2 className="cv-h2">{labels.education}</h2>
          {data.education.map((e) => (
            <div className="cv-entry" key={e.id}>
              <div className="cv-entry-head">
                <span className="cv-entry-role">
                  {[e.degree, e.field].filter(Boolean).join(" — ") || e.institution}
                </span>
                <span className="cv-entry-meta">{dateRange(e.start, e.end, false, lang)}</span>
              </div>
              <div className="cv-entry-meta">
                {[e.institution, e.gpa ? `${lang === "en" ? "GPA" : "IPK"} ${e.gpa}` : ""].filter(Boolean).join(" • ")}
              </div>
              <Bullets items={e.highlights} />
            </div>
          ))}
        </section>
      ) : null,
    skills: () =>
      data.skills.length ? (
        <section>
          <h2 className="cv-h2">{labels.skills}</h2>
          <div className="cv-grid">
            {data.skills.map((s) => (
              <div className="cv-skill" key={s.id}>
                <span>{s.name}</span>
                <Dots level={s.level} />
              </div>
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
          {data.certifications.map((c) => (
            <div className="cv-entry" key={c.id}>
              <div className="cv-entry-head">
                <span className="cv-entry-role">{c.name}</span>
                <span className="cv-entry-meta">{fmtDate(c.issueDate, lang)}</span>
              </div>
              <div className="cv-entry-meta">
                {[c.issuer, c.credentialId].filter(Boolean).join(" • ")}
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
                <span className="cv-entry-role">
                  {o.role}
                  {o.name ? ` — ${o.name}` : ""}
                </span>
                <span className="cv-entry-meta">{dateRange(o.start, o.end, false, lang)}</span>
              </div>
              {o.description ? <p>{o.description}</p> : null}
            </div>
          ))}
        </section>
      ) : null,
    languages: () =>
      data.languages.length ? (
        <section>
          <h2 className="cv-h2">{labels.languages}</h2>
          {data.languages.map((l) => (
            <div className="cv-lang-line" key={l.id}>
              <span>{l.name}</span>
              <span className="cv-entry-meta">{langLabels[l.level]}</span>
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
        <div className="cv-header-text">
          <h1 className="cv-name">{p.fullName || (lang === "en" ? "Your Name" : "Nama Anda")}</h1>
          {p.title ? <div className="cv-title">{p.title}</div> : null}
          <ul className="cv-contact-list">
            {contactItems(p, privacy).map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        </div>
        <Photo props={props} />
      </div>
      {renderOrderedSections(props, renderers, custom)}
    </div>
  );
}
