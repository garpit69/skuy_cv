"use client";

import { useMemo, useState } from "react";
import { evaluateAtsReadiness, type CvData, type CvTheme } from "@skuy-cv/shared";
import { getTemplate } from "@skuy-cv/templates";
import { Button, TextArea } from "@skuy-cv/ui";
import { useI18n } from "@/lib/i18n";

export function AtsReadinessModal({
  data,
  theme,
  sectionOrder,
  isOpen,
  onClose,
}: {
  data: CvData;
  theme: CvTheme;
  sectionOrder: string[];
  isOpen: boolean;
  onClose: () => void;
}) {
  const { lang } = useI18n();
  const isEn = lang === "en";
  const [jobDesc, setJobDesc] = useState("");

  const activeTpl = useMemo(() => getTemplate(theme.templateId), [theme.templateId]);

  const result = useMemo(
    () =>
      evaluateAtsReadiness(data, theme, {
        templateAtsFriendly: activeTpl.atsFriendly,
        jobDescription: jobDesc,
        lang,
        sectionOrder,
      }),
    [data, theme, activeTpl.atsFriendly, jobDesc, lang, sectionOrder],
  );

  if (!isOpen) return null;

  const badgeColors =
    result.grade === "excellent"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300"
      : result.grade === "good"
      ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-300"
      : "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:border-red-800 dark:text-red-300";

  return (
    <div className="cv-modal print:hidden fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-white shadow-2xl dark:bg-[var(--surface)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--line)] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[var(--accent)] dark:bg-red-950/40">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--ink)]">
                {isEn ? "ATS & Recruiter Readiness Check" : "Pemeriksaan Kesiapan ATS & Rekruter"}
              </h3>
              <p className="text-xs text-[var(--muted)]">
                {isEn
                  ? "Evaluates CV structure, quantified impact, and job keyword fit as you type."
                  : "Menilai kelayakan struktur template, pencapaian terukur, dan kecocokan kata kunci secara langsung."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? "Close" : "Tutup"}
            className="rounded-full p-2 text-[var(--muted)] hover:bg-[var(--surface)] cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="grid flex-1 gap-6 overflow-y-auto p-6 md:grid-cols-[1.2fr_1fr]">
          {/* Kiri: skor utama dan daftar pemeriksaan */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--background)] p-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  {isEn ? "Live Screening Score" : "Skor Kelolosan Screening"}
                </p>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <span className="text-4xl font-extrabold text-[var(--ink)]">{result.score}%</span>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badgeColors}`}>
                    {result.gradeLabel}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Template: <strong className="text-[var(--ink)]">{activeTpl.name}</strong> (
                  {activeTpl.atsFriendly
                    ? isEn
                      ? "ATS-Safe Structure"
                      : "Struktur Lolos ATS"
                    : isEn
                    ? "Non-ATS Special Layout"
                    : "Format Khusus"}
                  )
                </p>
              </div>
              <div className="text-right text-xs text-[var(--muted)]">
                <p>{result.pages} {isEn ? "page(s)" : "halaman"}</p>
                <p className="font-semibold text-[var(--ink)]">{result.completionPercent}% {isEn ? "complete" : "lengkap"}</p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              {result.checks.map((chk) => (
                <div
                  key={chk.id}
                  className="rounded-xl border border-[var(--line)] bg-[var(--canvas)] p-3 dark:bg-[var(--background)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                          chk.passed
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                        }`}
                      >
                        {chk.passed ? "✓" : "!"}
                      </span>
                      <span className="text-xs font-bold text-[var(--ink)]">{chk.label}</span>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[var(--muted)]">
                      {chk.score}/{chk.maxScore}
                    </span>
                  </div>
                  <p className="mt-1.5 pl-7 text-xs leading-relaxed text-[var(--muted)]">{chk.tip}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Kanan: pencocok kata kunci lowongan */}
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--background)] p-4 flex flex-col gap-3">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
                  {isEn ? "Job Keyword Matcher (Optional)" : "Pencocok Kata Kunci Lowongan (Opsional)"}
                </h4>
                <p className="mt-0.5 text-xs text-[var(--muted)]">
                  {isEn
                    ? "Paste the job requirements below to check keyword coverage."
                    : "Tempel deskripsi atau kualifikasi lowongan untuk melihat kecocokan kata kunci secara seketika."}
                </p>
              </div>
              <TextArea
                rows={5}
                value={jobDesc}
                onChange={(e) => setJobDesc(e.target.value)}
                placeholder={
                  isEn
                    ? "e.g., React, TypeScript, UI/UX, Figma, Agile, Rest API, 2+ years experience..."
                    : "cth: Menguasai React, Figma, UI/UX Research, Copywriting, komunikasi tim, target KPI..."
                }
              />

              {result.keywordCoveragePercent !== null ? (
                <div className="space-y-3 border-t border-[var(--line)] pt-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--muted)]">
                      {isEn ? "Keyword Coverage" : "Kecocokan Kata Kunci"}
                    </span>
                    <span className="font-bold text-[var(--accent-ink)]">
                      {result.keywordCoveragePercent}%
                    </span>
                  </div>

                  {result.matchedKeywords.length > 0 && (
                    <div>
                      <p className="mb-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                        {isEn ? "Found in your CV:" : "Sudah ada di CV Anda:"}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {result.matchedKeywords.map((kw) => (
                          <span
                            key={kw}
                            className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {result.missingKeywords.length > 0 && (
                    <div>
                      <p className="mb-1 text-[11px] font-bold text-[var(--accent-ink)]">
                        {isEn ? "Suggested keywords to add:" : "Disarankan untuk ditambahkan:"}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {result.missingKeywords.map((kw) => (
                          <span
                            key={kw}
                            className="rounded-full bg-red-50 border border-red-200 px-2 py-0.5 text-[10px] font-semibold text-red-700 dark:bg-red-950/40 dark:border-red-800 dark:text-red-300"
                          >
                            + {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-[11px] text-[var(--muted)] italic">
                  {isEn
                    ? "Enter at least 12 characters of a job description to analyze keywords."
                    : "Masukkan minimal 12 karakter syarat lowongan untuk memindai kata kunci otomatis."}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[var(--line)] px-6 py-3 text-xs text-[var(--muted)]">
          <span>
            {isEn
              ? "All Creative & ATS templates in Skuy_CV use linear text DOM for screening reliability."
              : "Template ATS dan Kreatif di Skuy_CV menggunakan struktur teks yang dirancang agar mudah dibaca sistem screening."}
          </span>
          <Button variant="primary" onClick={onClose} className="cursor-pointer">
            {isEn ? "Done" : "Selesai"}
          </Button>
        </div>
      </div>
    </div>
  );
}
