"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CvDocument, TEMPLATES, TEMPLATE_CATEGORIES, type TemplateCategory } from "@skuy-cv/templates";
import { defaultSectionOrder, defaultTheme, evaluateAtsReadiness, sampleCv } from "@skuy-cv/shared";
import { useI18n } from "@/lib/i18n";

export function TemplateGallery() {
  const { lang } = useI18n();
  const isEn = lang === "en";
  const [activeCategory, setActiveCategory] = useState<"all" | TemplateCategory>("all");
  const [templateId, setTemplateId] = useState(TEMPLATES[0].id);

  const sample = useMemo(() => sampleCv(), []);
  const order = useMemo(() => defaultSectionOrder(), []);

  const filteredTemplates = useMemo(() => {
    if (activeCategory === "all") return TEMPLATES;
    return TEMPLATES.filter((t) => t.category === activeCategory);
  }, [activeCategory]);

  const activeTpl = TEMPLATES.find((t) => t.id === templateId) ?? TEMPLATES[0];

  const handleCategoryChange = (cat: "all" | TemplateCategory) => {
    setActiveCategory(cat);
    const list = cat === "all" ? TEMPLATES : TEMPLATES.filter((t) => t.category === cat);
    if (list.length > 0 && !list.some((t) => t.id === templateId)) {
      setTemplateId(list[0].id);
    }
  };

  // Hitung skor screening untuk template yang sedang dipilih.
  const liveScreening = useMemo(() => {
    const theme = defaultTheme({ templateId: activeTpl.id, showPhoto: true });
    return evaluateAtsReadiness(sample, theme, {
      templateAtsFriendly: activeTpl.atsFriendly,
      lang,
      sectionOrder: order,
    });
  }, [sample, activeTpl, lang, order]);

  const categoryCounts = useMemo(() => {
    return {
      all: TEMPLATES.length,
      ats: TEMPLATES.filter((t) => t.category === "ats").length,
      kreatif: TEMPLATES.filter((t) => t.category === "kreatif").length,
      khusus: TEMPLATES.filter((t) => t.category === "khusus").length,
    };
  }, []);

  const activeCategoryMeta = TEMPLATE_CATEGORIES.find((c) => c.id === activeCategory);

  return (
    <div className="space-y-8">
      {/* Tab Kategori Template: Semua / ATS / Kreatif / Khusus */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={isEn ? "Template categories" : "Kategori template CV"}>
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "all"}
            onClick={() => handleCategoryChange("all")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
              activeCategory === "all"
                ? "bg-[var(--accent)] text-white shadow-sm"
                : "border border-[var(--line)] bg-white text-[var(--ink)] hover:border-[var(--accent)] dark:bg-[var(--surface)]"
            }`}
          >
            <span>{isEn ? "All Formats" : "Semua Kategori"}</span>
            <span className={`rounded-full px-1.5 py-0.2 text-[10px] ${activeCategory === "all" ? "bg-white/20 text-white" : "bg-[var(--surface)] text-[var(--muted)]"}`}>
              {categoryCounts.all}
            </span>
          </button>

          {TEMPLATE_CATEGORIES.map((cat) => {
            const selected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => handleCategoryChange(cat.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                  selected
                    ? "bg-[var(--accent)] text-white shadow-sm"
                    : "border border-[var(--line)] bg-white text-[var(--ink)] hover:border-[var(--accent)] dark:bg-[var(--surface)]"
                }`}
              >
                <span>{isEn ? cat.labelEn : cat.labelId}</span>
                <span className={`rounded-full px-1.5 py-0.2 text-[10px] ${selected ? "bg-white/20 text-white" : "bg-[var(--surface)] text-[var(--muted)]"}`}>
                  {categoryCounts[cat.id]}
                </span>
              </button>
            );
          })}
        </div>

        {activeCategoryMeta && (
          <p className="text-xs text-[var(--muted)] max-w-md">
            {isEn ? activeCategoryMeta.descEn : activeCategoryMeta.descId}
          </p>
        )}
      </div>

      {/* Grid Kartu Template sesuai Kategori */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" role="radiogroup" aria-label={isEn ? "CV Template Gallery" : "Galeri Template CV"}>
        {filteredTemplates.map((tpl, idx) => {
          const isSelected = tpl.id === templateId;
          const catBadge =
            tpl.category === "kreatif"
              ? isEn
                ? "Creative · ATS-Safe"
                : "Kreatif · Lolos ATS"
              : tpl.atsFriendly
              ? isEn
                ? "ATS Friendly"
                : "Ramah ATS"
              : isEn
              ? "International Format"
              : "Format Khusus";

          return (
            <button
              key={tpl.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setTemplateId(tpl.id)}
              className={`group relative flex flex-col justify-between rounded-3xl p-5 text-left transition-all duration-300 cursor-pointer ${
                isSelected
                  ? "bg-[#111827] text-white ring-2 ring-[var(--accent)] shadow-xl scale-[1.015]"
                  : "bg-white text-[#111827] hover:-translate-y-0.5 hover:shadow-md border border-[var(--line)] dark:bg-[#1a2232] dark:text-white"
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono mb-3">
                  <span className={isSelected ? "text-white/50" : "text-[var(--muted)]"}>
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      tpl.atsFriendly
                        ? isSelected
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800"
                        : isSelected
                        ? "bg-white/15 text-white/80"
                        : "bg-[var(--surface)] text-[var(--muted)]"
                    }`}
                  >
                    {catBadge}
                  </span>
                </div>
                <h3
                  className={`text-lg font-bold tracking-tight transition-colors ${
                    isSelected
                      ? "text-white"
                      : "text-[#111827] group-hover:text-[var(--accent)] dark:text-white"
                  }`}
                >
                  {tpl.name}
                </h3>
                <p
                  className={`mt-2 text-xs line-clamp-2 leading-relaxed ${
                    isSelected ? "text-white/70" : "text-[var(--muted)]"
                  }`}
                >
                  {isEn ? tpl.descriptionEn : tpl.description}
                </p>
              </div>

              <div
                className={`mt-5 flex flex-wrap gap-1.5 border-t pt-3 ${
                  isSelected ? "border-white/15" : "border-[var(--line)]"
                }`}
              >
                {tpl.tags.map((tag) => (
                  <span
                    key={tag}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      isSelected
                        ? "bg-white/10 text-white/75"
                        : "bg-[var(--surface)] text-[var(--muted)]"
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {/* Pratinjau dokumen dan indikator skor screening */}
      <div className="rounded-3xl border border-[var(--line)] bg-white p-6 sm:p-8 shadow-sm dark:bg-[var(--surface)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[var(--line)] pb-5 mb-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="eyebrow text-xs">{isEn ? "Live Preview" : "Pratinjau Langsung"}</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {isEn ? `ATS Screening Score: ${liveScreening.score}%` : `Skor Screening ATS: ${liveScreening.score}%`}
              </span>
            </div>
            <h4 className="text-xl font-bold tracking-tight text-[var(--ink)]">
              {activeTpl.name}
            </h4>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              {isEn ? "Recommended for:" : "Direkomendasikan untuk:"} {isEn ? activeTpl.recommendedForEn : activeTpl.recommendedFor}
            </p>
          </div>
          <Link
            href={`/buat?template=${activeTpl.id}`}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-2.5 text-xs font-bold text-white hover:bg-[var(--accent-hover)] transition active:scale-[0.98] shadow-sm w-fit"
          >
            <span>{isEn ? "Use This Template" : "Gunakan Template Ini"}</span>
            <span>→</span>
          </Link>
        </div>

        <div className="flex justify-center overflow-hidden rounded-2xl bg-[var(--surface)] p-4 shadow-inner max-h-[560px]">
          <div
            className="cv-preview-scale origin-top"
            style={{ transform: "scale(0.48)", width: "210mm" }}
          >
            <CvDocument
              templateId={templateId}
              data={sample}
              theme={defaultTheme({ templateId, showPhoto: true, color: activeTpl.category === "kreatif" ? "#dc2626" : "#0f766e" })}
              sectionOrder={order}
              hidden={["references"]}
              photoUrl={null}
              lang={lang}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
