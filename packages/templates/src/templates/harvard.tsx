import React from "react";
import type { TemplateProps } from "../common.js";
import { Bullets, contactInline, dateRange, renderOrderedSections } from "../common.js";
import { EMPLOYMENT_TYPE_LABELS, LANGUAGE_LEVEL_LABELS, SECTION_LABELS_EN } from "@skuy-cv/shared";

export const harvardCss = `
.cv.t-harvard { font-family: var(--t-font); }
.cv.t-harvard .cv-header { text-align: center; margin-bottom: calc(var(--t-gap) + 3pt); }
.cv.t-harvard .cv-name { font-size: 1.65em; font-weight: 400; letter-spacing: 0.08em;
  text-transform: uppercase; margin: 0; }
.cv.t-harvard .cv-title { font-style: italic; font-size: 1em; margin: 0.2em 0 0.6em; color: #374151; }
.cv.t-harvard .cv-contact { font-size: 0.9em; }
.cv.t-harvard .cv-h2 { font-size: 1em; font-weight: 700; text-align: center; text-transform: uppercase;
  letter-spacing: 0.12em; margin: 0 0 0.5em; }
.cv.t-harvard .cv-h2::before, .cv.t-harvard .cv-h2::after { content: "—"; color: #9ca3af; margin: 0 0.6em; }
.cv.t-harvard .cv-entry { margin-bottom: 0.8em; }
.cv.t-harvard .cv-entry:last-child { margin-bottom: 0; }
.cv.t-harvard .cv-entry-head { display: flex; justify-content: space-between; font-style: italic; }
.cv.t-harvard .cv-entry-role { font-weight: 700; font-style: normal; }
.cv.t-harvard .cv-entry-meta { font-size: 0.9em; }
.cv.t-harvard .cv-entry-body { margin-top: 0.15em; }
.cv.t-harvard .cv-photo { display: none; }
.cv.t-harvard .cv-lang-line { margin-bottom: 0.1em; }
.cv.t-harvard .cv-skill { display: inline; }
`;

export function Harvard(props: TemplateProps) {
  const { data, theme } = props;
  const privacy = theme.privacyMode;
  const p = data.profile;
  const L = SECTION_LABELS_EN;

  const renderers = {
    summary: () =>
      data.summary.trim() ? (
        <section>
          <h2 className="cv-h2">{L.summary}</h2>
          <p>{data.summary}</p>
        </section>
      ) : null,
    experiences: () =>
      data.experiences.length ? (
        <section>
          <h2 className="cv-h2">{L.experiences}</h2>
          {data.experiences.map((e) => (
            <div className="cv-entry" key={e.id}>
              <div className="cv-entry-head">
                <span className="cv-entry-role">{e.role}</span>
                <span className="cv-entry-meta">{dateRange(e.start, e.end, e.current)}</span>
              </div>
              <div className="cv-entry-body">
                <em>
                  {[e.company, e.location, e.employmentType ? EMPLOYMENT_TYPE_LABELS[e.employmentType] : ""]
                    .filter(Boolean)
                    .join(", ")}
                </em>
              </div>
              <Bullets items={e.bullets} />
            </div>
          ))}
        </section>
      ) : null,
    education: () =>
      data.education.length ? (
        <section>
          <h2 className="cv-h2">{L.education}</h2>
          {data.education.map((e) => (
            <div className="cv-entry" key={e.id}>
              <div className="cv-entry-head">
                <span className="cv-entry-role">{e.institution}</span>
                <span className="cv-entry-meta">{dateRange(e.start, e.end)}</span>
              </div>
              <div className="cv-entry-body">
                <em>{[e.degree, e.field, e.gpa ? `GPA ${e.gpa}` : ""].filter(Boolean).join(", ")}</em>
              </div>
              <Bullets items={e.highlights} />
            </div>
          ))}
        </section>
      ) : null,
    skills: () =>
      data.skills.length ? (
        <section>
          <h2 className="cv-h2">{L.skills}</h2>
          <p>
            {data.skills.map((s, i) => (
              <span key={s.id}>
                {s.name}
                {i < data.skills.length - 1 ? "; " : ""}
              </span>
            ))}
          </p>
        </section>
      ) : null,
    projects: () =>
      data.projects.length ? (
        <section>
          <h2 className="cv-h2">{L.projects}</h2>
          {data.projects.map((pr) => (
            <div className="cv-entry" key={pr.id}>
              <div className="cv-entry-head">
                <span className="cv-entry-role">{pr.name}</span>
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
          <h2 className="cv-h2">{L.certifications}</h2>
          {data.certifications.map((c) => (
            <div className="cv-entry" key={c.id}>
              <span className="cv-entry-role">{c.name}</span>
              <div className="cv-entry-meta">
                {[c.issuer, c.issueDate, c.credentialId].filter(Boolean).join(", ")}
              </div>
            </div>
          ))}
        </section>
      ) : null,
    organizations: () =>
      data.organizations.length ? (
        <section>
          <h2 className="cv-h2">{L.organizations}</h2>
          {data.organizations.map((o) => (
            <div className="cv-entry" key={o.id}>
              <div className="cv-entry-head">
                <span className="cv-entry-role">{o.role}</span>
                <span className="cv-entry-meta">{dateRange(o.start, o.end)}</span>
              </div>
              <em>{o.name}</em>
              {o.description ? <p>{o.description}</p> : null}
            </div>
          ))}
        </section>
      ) : null,
    languages: () =>
      data.languages.length ? (
        <section>
          <h2 className="cv-h2">{L.languages}</h2>
          {data.languages.map((l) => (
            <div className="cv-lang-line" key={l.id}>
              {l.name}: {l.level}
            </div>
          ))}
        </section>
      ) : null,
    references: () =>
      data.references.length ? (
        <section>
          <h2 className="cv-h2">{L.references}</h2>
          <p>
            {data.references.map((r) => (
              <span key={r.id}>
                {r.name} ({[r.position, r.company, privacy ? "" : r.contact].filter(Boolean).join(", ")})
              </span>
            ))}
          </p>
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
    <div className="cv-body t-serif">
      <div className="cv-header">
        <h1 className="cv-name">{p.fullName || "Nama Anda"}</h1>
        {p.title ? <div className="cv-title">{p.title}</div> : null}
        <div className="cv-contact">{contactInline(p, privacy)}</div>
      </div>
      {renderOrderedSections(props, renderers, custom)}
    </div>
  );
}
