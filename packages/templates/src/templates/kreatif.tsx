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

export const kreatifCss = `
.cv.t-kreatif {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  color: #1e293b;
  position: relative;
  padding: 0 !important;
}
.cv.t-kreatif .cv-kreatif-grid {
  display: grid;
  grid-template-columns: 72mm 1fr;
  grid-template-areas: "sidebar main";
  min-height: 296mm;
}
.cv.t-kreatif .cv-sidebar {
  grid-area: sidebar;
  background: color-mix(in srgb, var(--t-primary) 12%, #f8fafc);
  border-right: 2pt solid color-mix(in srgb, var(--t-primary) 30%, transparent);
  padding: 24pt 16pt;
  display: flex;
  flex-direction: column;
  gap: 16pt;
}
.cv.t-kreatif .cv-sidebar-photo-wrap {
  display: flex;
  justify-content: center;
  margin-bottom: 4pt;
}
.cv.t-kreatif .cv-main {
  grid-area: main;
  padding: 24pt 20pt;
  display: flex;
  flex-direction: column;
  gap: var(--t-gap);
}
.cv.t-kreatif .cv-header-kreatif {
  border-bottom: 2pt solid var(--t-primary);
  padding-bottom: 12pt;
  margin-bottom: 4pt;
}
.cv.t-kreatif .cv-name {
  font-size: 2.2em;
  font-weight: 900;
  color: #0f172a;
  margin: 0;
  letter-spacing: -0.03em;
  line-height: 1.05;
  text-transform: uppercase;
}
.cv.t-kreatif .cv-title {
  font-size: 1.1em;
  color: var(--t-primary);
  margin: 4pt 0 0;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.cv.t-kreatif .cv-sidebar-h3 {
  font-size: 0.88em;
  font-weight: 800;
  color: var(--t-primary);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  border-bottom: 1.5pt solid color-mix(in srgb, var(--t-primary) 30%, transparent);
  padding-bottom: 3pt;
  margin: 0 0 8pt;
}
.cv.t-kreatif .cv-main-h2 {
  font-size: 1.05em;
  font-weight: 800;
  color: #0f172a;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  display: flex;
  align-items: center;
  gap: 6pt;
  margin: 0 0 8pt;
}
.cv.t-kreatif .cv-main-h2::after {
  content: "";
  flex: 1;
  height: 1pt;
  background: #e2e8f0;
}
.cv.t-kreatif .cv-sidebar-item {
  font-size: 0.85em;
  color: #334155;
  line-height: 1.45;
  word-break: break-word;
  margin-bottom: 6pt;
}
.cv.t-kreatif .cv-sidebar-item strong {
  color: #0f172a;
  display: block;
}
.cv.t-kreatif .cv-skill-bar {
  margin-bottom: 7pt;
}
.cv.t-kreatif .cv-skill-name {
  display: flex;
  justify-content: space-between;
  font-size: 0.82em;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 2pt;
}
.cv.t-kreatif .cv-skill-track {
  height: 4.5pt;
  background: #e2e8f0;
  border-radius: 999pt;
  overflow: hidden;
}
.cv.t-kreatif .cv-skill-fill {
  height: 100%;
  background: var(--t-primary);
  border-radius: 999pt;
}
.cv.t-kreatif .cv-entry {
  margin-bottom: 10pt;
}
.cv.t-kreatif .cv-entry:last-child {
  margin-bottom: 0;
}
.cv.t-kreatif .cv-entry-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 1em;
}
.cv.t-kreatif .cv-entry-role {
  font-weight: 700;
  color: #0f172a;
  font-size: 0.98em;
}
.cv.t-kreatif .cv-entry-org {
  color: var(--t-primary);
  font-weight: 600;
}
.cv.t-kreatif .cv-entry-meta {
  font-size: 0.85em;
  color: #64748b;
}
`;

export function Kreatif(props: TemplateProps) {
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

  const mainRenderers = {
    summary: () =>
      data.summary.trim() ? (
        <section>
          <h2 className="cv-main-h2">{labels.summary}</h2>
          <p style={{ lineHeight: 1.6, color: "#334155" }}>{data.summary}</p>
        </section>
      ) : null,
    experiences: () =>
      data.experiences.length ? (
        <section>
          <h2 className="cv-main-h2">{labels.experiences}</h2>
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
          <h2 className="cv-main-h2">{labels.projects}</h2>
          {data.projects.map((pr) => (
            <div className="cv-entry" key={pr.id}>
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
              {pr.description ? <p style={{ marginTop: "3pt", fontSize: "0.9em", color: "#475569" }}>{pr.description}</p> : null}
              <Bullets items={pr.bullets} />
            </div>
          ))}
        </section>
      ) : null,
    education: () =>
      data.education.length ? (
        <section>
          <h2 className="cv-main-h2">{labels.education}</h2>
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
    certifications: () =>
      data.certifications.length ? (
        <section>
          <h2 className="cv-main-h2">{labels.certifications}</h2>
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
        </section>
      ) : null,
    organizations: () =>
      data.organizations.length ? (
        <section>
          <h2 className="cv-main-h2">{labels.organizations}</h2>
          {data.organizations.map((o) => (
            <div className="cv-entry" key={o.id}>
              <div className="cv-entry-head">
                <span className="cv-entry-role">{o.name}</span>
                <span className="cv-entry-meta">{dateRange(o.start, o.end, false, lang)}</span>
              </div>
              {o.role ? <div className="cv-entry-meta">{o.role}</div> : null}
              {o.description ? <p style={{ marginTop: "3pt", fontSize: "0.9em", color: "#475569" }}>{o.description}</p> : null}
            </div>
          ))}
        </section>
      ) : null,
    references: () =>
      data.references.length ? (
        <section>
          <h2 className="cv-main-h2">{labels.references}</h2>
          {data.references.map((r) => (
            <div className="cv-entry" key={r.id}>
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
        <h2 className="cv-main-h2">{c.title || (lang === "en" ? "Additional Section" : "Bagian Tambahan")}</h2>
        {c.kind === "bullets" ? <Bullets items={c.bullets} /> : <p>{c.content}</p>}
      </section>
    );
  };

  return (
    <>
      {/* Jika foto kustom diposisikan bebas di kanvas */}
      {pos === "custom" && <Photo props={props} />}

      <div className="cv-kreatif-grid">
        {/* Kolom Konten Utama diletakkan lebih dulu di DOM agar lolos parser screening ATS secara berurutan */}
        <main className="cv-main">
          <header className="cv-header-kreatif">
            <h1 className="cv-name">{p.fullName || (lang === "en" ? "Your Full Name" : "Nama Lengkap Anda")}</h1>
            {p.title ? <div className="cv-title">{p.title}</div> : null}
          </header>

          {renderOrderedSections(props, mainRenderers as never, renderCustom)}
        </main>

        {/* Bilah Sisi (Sidebar) secara visual tetap di kiri via grid-template-areas */}
        <aside className="cv-sidebar">
          {pos !== "custom" && (
            <div className="cv-sidebar-photo-wrap">
              <Photo props={props} />
            </div>
          )}

          <div>
            <h3 className="cv-sidebar-h3">{lang === "en" ? "Contact & Info" : "Kontak & Info"}</h3>
            {p.email ? (
              <div className="cv-sidebar-item">
                <strong>Email</strong>
                {p.email}
              </div>
            ) : null}
            {p.phone ? (
              <div className="cv-sidebar-item">
                <strong>WhatsApp / {lang === "en" ? "Phone" : "HP"}</strong>
                {p.phone}
              </div>
            ) : null}
            {(p.city || p.province) ? (
              <div className="cv-sidebar-item">
                <strong>{lang === "en" ? "Location" : "Domisili"}</strong>
                {[p.city, p.province].filter(Boolean).join(", ")}
              </div>
            ) : null}
            {!privacy && p.linkedin ? (
              <div className="cv-sidebar-item">
                <strong>LinkedIn</strong>
                {p.linkedin.replace(/^https?:\/\/(www\.)?/, "")}
              </div>
            ) : null}
            {!privacy && p.github ? (
              <div className="cv-sidebar-item">
                <strong>GitHub / {lang === "en" ? "Portfolio" : "Portofolio"}</strong>
                {p.github.replace(/^https?:\/\/(www\.)?/, "")}
              </div>
            ) : null}
            {!privacy && p.website ? (
              <div className="cv-sidebar-item">
                <strong>{lang === "en" ? "Website" : "Situs Web"}</strong>
                {p.website.replace(/^https?:\/\/(www\.)?/, "")}
              </div>
            ) : null}
          </div>

          {data.skills.filter((s) => s.name.trim()).length > 0 && (
            <div>
              <h3 className="cv-sidebar-h3">{labels.skills}</h3>
              {data.skills
                .filter((s) => s.name.trim())
                .map((s) => {
                  const pct = Math.min(100, Math.max(20, (s.level ?? 3) * 20));
                  return (
                    <div className="cv-skill-bar" key={s.id}>
                      <div className="cv-skill-name">
                        <span>{s.name}</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="cv-skill-track">
                        <div className="cv-skill-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
            </div>
          )}

          {data.languages.length > 0 && (
            <div>
              <h3 className="cv-sidebar-h3">{labels.languages}</h3>
              {data.languages.map((l) => (
                <div className="cv-sidebar-item" key={l.id}>
                  <strong>{l.name}</strong>
                  <span>{langLabels[l.level]}</span>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
