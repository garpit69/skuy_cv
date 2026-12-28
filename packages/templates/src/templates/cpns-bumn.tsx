import React from "react";
import type { TemplateProps } from "../common.js";
import { Bullets, Photo, dateRange, fmtDate } from "../common.js";
import { LANGUAGE_LEVEL_LABELS } from "@skuy-cv/shared";

export const cpnsBumnCss = `
.cv.t-cpns-bumn { border: 1pt solid #111827; padding: calc(var(--t-m) - 6pt); }
.cv.t-cpns-bumn .cv-doc-title { text-align: center; font-size: 1.25em; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.14em; margin: 0 0 4pt; text-decoration: underline; }
.cv.t-cpns-bumn .cv-doc-sub { text-align: center; font-size: 0.9em; margin: 0 0 var(--t-gap); color: #374151; }
.cv.t-cpns-bumn .cv-header { display: flex; gap: 12pt; }
.cv.t-cpns-bumn .cv-header-main { flex: 1; }
.cv.t-cpns-bumn .cv-photo { width: 25mm; height: 32mm; object-fit: cover; border: 0.8pt solid #111827; flex-shrink: 0; }
.cv.t-cpns-bumn .cv-id-table { width: 100%; border-collapse: collapse; font-size: 0.95em; }
.cv.t-cpns-bumn .cv-id-table td { padding: 1.2pt 4pt; vertical-align: top; }
.cv.t-cpns-bumn .cv-id-table td:first-child { width: 34mm; font-weight: 600; }
.cv.t-cpns-bumn .cv-h2 { font-size: 0.98em; font-weight: 700; text-transform: uppercase;
  border-bottom: 0.8pt solid #111827; margin: 0 0 0.4em; padding-bottom: 1pt; }
.cv.t-cpns-bumn .cv-entry { margin-bottom: 0.7em; }
.cv.t-cpns-bumn .cv-entry:last-child { margin-bottom: 0; }
.cv.t-cpns-bumn .cv-entry-head { display: flex; justify-content: space-between; }
.cv.t-cpns-bumn .cv-entry-role { font-weight: 700; }
.cv.t-cpns-bumn .cv-entry-meta { font-size: 0.88em; color: #374151; }
.cv.t-cpns-bumn .cv-skill { display: inline; }
`;

export function CpnsBumn(props: TemplateProps) {
  const { data, theme } = props;
  const p = data.profile;
  const privacy = theme.privacyMode;

  const idRows: Array<[string, string]> = [
    ["Nama Lengkap", p.fullName],
    ["Tempat, Tanggal Lahir", [p.birthPlace, privacy ? "" : fmtDate(p.birthDate)].filter(Boolean).join(", ")],
    ["Jenis Kelamin / Agama", [p.gender, p.religion].filter(Boolean).join(" / ")],
    ["Status Perkawinan", privacy ? "" : p.maritalStatus],
    ["Kewarganegaraan", p.nationality],
    ["Alamat", privacy ? `${p.city}` : [p.address, p.city, p.province].filter(Boolean).join(", ")],
    ["Telepon / Email", [p.phone, p.email].filter(Boolean).join(" / ")],
  ].filter(([, v]) => Boolean(v)) as Array<[string, string]>;

  const renderers = {
    summary: () =>
      data.summary.trim() ? (
        <section>
          <h2 className="cv-h2">Profil Singkat</h2>
          <p>{data.summary}</p>
        </section>
      ) : null,
    experiences: () =>
      data.experiences.length ? (
        <section>
          <h2 className="cv-h2">Riwayat Pekerjaan / Pengalaman Kerja</h2>
          {data.experiences.map((e) => (
            <div className="cv-entry" key={e.id}>
              <div className="cv-entry-head">
                <span className="cv-entry-role">
                  {e.role}
                  {e.company ? ` — ${e.company}` : ""}
                </span>
                <span className="cv-entry-meta">{dateRange(e.start, e.end, e.current)}</span>
              </div>
              <div className="cv-entry-meta">{e.location}</div>
              <Bullets items={e.bullets} />
            </div>
          ))}
        </section>
      ) : null,
    education: () =>
      data.education.length ? (
        <section>
          <h2 className="cv-h2">Riwayat Pendidikan</h2>
          {data.education.map((e) => (
            <div className="cv-entry" key={e.id}>
              <div className="cv-entry-head">
                <span className="cv-entry-role">
                  {[e.degree, e.field].filter(Boolean).join(" — ") || e.institution}
                </span>
                <span className="cv-entry-meta">{dateRange(e.start, e.end)}</span>
              </div>
              <div className="cv-entry-meta">
                {[e.institution, e.gpa ? `IPK ${e.gpa}` : ""].filter(Boolean).join(" — ")}
              </div>
              <Bullets items={e.highlights} />
            </div>
          ))}
        </section>
      ) : null,
    skills: () =>
      data.skills.length ? (
        <section>
          <h2 className="cv-h2">Keahlian</h2>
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
          <h2 className="cv-h2">Proyek yang Pernah Dikerjakan</h2>
          {data.projects.map((pr) => (
            <div className="cv-entry" key={pr.id}>
              <span className="cv-entry-role">
                {pr.name}
                {pr.role ? ` — ${pr.role}` : ""}
              </span>
              {pr.description ? <p>{pr.description}</p> : null}
              <Bullets items={pr.bullets} />
            </div>
          ))}
        </section>
      ) : null,
    certifications: () =>
      data.certifications.length ? (
        <section>
          <h2 className="cv-h2">Riwayat Pelatihan dan Sertifikasi</h2>
          {data.certifications.map((c) => (
            <div className="cv-entry" key={c.id}>
              <div className="cv-entry-head">
                <span className="cv-entry-role">{c.name}</span>
                <span className="cv-entry-meta">{fmtDate(c.issueDate)}</span>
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
          <h2 className="cv-h2">Pengalaman Organisasi</h2>
          {data.organizations.map((o) => (
            <div className="cv-entry" key={o.id}>
              <div className="cv-entry-head">
                <span className="cv-entry-role">
                  {o.role}
                  {o.name ? ` — ${o.name}` : ""}
                </span>
                <span className="cv-entry-meta">{dateRange(o.start, o.end)}</span>
              </div>
              {o.description ? <p>{o.description}</p> : null}
            </div>
          ))}
        </section>
      ) : null,
    languages: () =>
      data.languages.length ? (
        <section>
          <h2 className="cv-h2">Kemampuan Bahasa</h2>
          {data.languages.map((l) => (
            <div key={l.id}>
              {l.name} — {LANGUAGE_LEVEL_LABELS[l.level]}
            </div>
          ))}
        </section>
      ) : null,
    references: () =>
      data.references.length ? (
        <section>
          <h2 className="cv-h2">Referensi</h2>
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

  const ordered = props.sectionOrder.filter((id) => !props.hidden.includes(id));
  const others = ordered.filter((id) => !(id in renderers));

  return (
    <div className="cv-body">
      <h1 className="cv-doc-title">Curriculum Vitae</h1>
      <div className="cv-doc-sub">{p.fullName ? "" : "Lengkapi data Anda di editor"}</div>
      <div className="cv-header">
        <div className="cv-header-main">
          <table className="cv-id-table">
            <tbody>
              {idRows.map(([k, v]) => (
                <tr key={k}>
                  <td>{k}</td>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Photo props={props} />
      </div>
      <div style={{ marginTop: "var(--t-gap)" }} />
      {ordered
        .filter((id) => id in renderers)
        .map((id) => {
          const renderer = renderers[id as keyof typeof renderers];
          return <div key={id} className="cv-section">{renderer()}</div>;
        })}
      {others.map((id) => {
        const c = data.customSections.find((x) => x.id === id);
        if (!c) return null;
        return (
          <div key={id} className="cv-section">
            {custom(id)}
          </div>
        );
      })}
    </div>
  );
}
