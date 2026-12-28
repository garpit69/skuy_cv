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

export const atsKlasikCss = `
.cv.t-ats-klasik .cv-name { font-size: 1.75em; font-weight: 700; letter-spacing: 0.02em; margin: 0 0 0.1em; }
.cv.t-ats-klasik .cv-title { font-size: 1.05em; margin: 0 0 0.4em; color: #374151; }
.cv.t-ats-klasik .cv-contact { font-size: 0.92em; margin-bottom: calc(var(--t-gap) + 2pt); }
.cv.t-ats-klasik .cv-h2 { font-size: 1.02em; font-weight: 700; text-transform: uppercase;
  border-bottom: 1pt solid #6b7280; padding-bottom: 2pt; margin: 0 0 0.45em; letter-spacing: 0.03em; }
.cv.t-ats-klasik .cv-entry { margin-bottom: 0.75em; }
.cv.t-ats-klasik .cv-entry:last-child { margin-bottom: 0; }
.cv.t-ats-klasik .cv-entry-head { display: flex; justify-content: space-between; gap: 1em; }
.cv.t-ats-klasik .cv-entry-role { font-weight: 700; }
.cv.t-ats-klasik .cv-entry-org { font-weight: 600; }
.cv.t-ats-klasik .cv-entry-meta { font-size: 0.9em; color: #4b5563; }
.cv.t-ats-klasik .cv-photo { float: right; width: 26mm; height: 26mm; object-fit: cover; margin: 0 0 4pt 8pt; }
.cv.t-ats-klasik .cv-skills-list { display: block; }
.cv.t-ats-klasik .cv-skill { margin-bottom: 0.1em; }
.cv.t-ats-klasik .cv-lang-line { margin-bottom: 0.1em; }
`;

export function AtsKlasik(props: TemplateProps) {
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
                <span className="cv-entry-role">
                  {e.role}
                  {e.company ? ` — ${e.company}` : ""}
                </span>
                <span className="cv-entry-meta">{dateRange(e.start, e.end, e.current, lang)}</span>
              </div>
              <div className="cv-entry-meta">
                {[e.location, e.employmentType ? empLabels[e.employmentType] : ""]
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
              <div className="cv-entry-meta">{[e.institution, e.gpa ? `${lang === "en" ? "GPA" : "IPK"} ${e.gpa}` : ""].filter(Boolean).join(" • ")}</div>
              <Bullets items={e.highlights} />
            </div>
          ))}
        </section>
      ) : null,
    skills: () =>
      data.skills.length ? (
        <section>
          <h2 className="cv-h2">{labels.skills}</h2>
          <div className="cv-skills-list">
            {data.skills.map((s) => (
              <div className="cv-skill" key={s.id}>
                {s.name}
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
                {pr.url ? (
                  <span className="cv-entry-meta">
                    <a href={pr.url.startsWith("http") ? pr.url : `https://${pr.url}`} target="_blank" rel="noreferrer">
                      {pr.url.replace(/^https?:\/\//, "")}
                    </a>
                  </span>
                ) : null}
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
                <span className="cv-entry-role">
                  {c.name}
                  {c.issuer ? ` — ${c.issuer}` : ""}
                </span>
                <span className="cv-entry-meta">{fmtYear(c.issueDate)}</span>
              </div>
              {c.credentialId ? <div className="cv-entry-meta">ID: {c.credentialId}</div> : null}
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
                {[r.position, r.company, privacy ? "" : r.contact, r.relationship]
                  .filter(Boolean)
                  .join(" • ")}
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
      <Photo props={props} />
      <h1 className="cv-name">{p.fullName || (lang === "en" ? "Your Name" : "Nama Anda")}</h1>
      {p.title ? <div className="cv-title">{p.title}</div> : null}
      <div className="cv-contact">{contactInline(p, privacy)}</div>
      {renderOrderedSections(props, renderers, custom)}
    </div>
  );
}

function fmtYear(d: string): string {
  return d ? d.split("-")[0] : "";
}
