"use client";

import { useState } from "react";
import { TEMPLATES, TEMPLATE_CATEGORIES, type TemplateCategory } from "@skuy-cv/templates";
import type { CvTheme } from "@skuy-cv/shared";
import { Badge, Field, Select, Toggle } from "@skuy-cv/ui";
import { useI18n } from "@/lib/i18n";

const PRESET_COLORS = [
  "#dc2626",
  "#0f766e",
  "#1d4ed8",
  "#b91c1c",
  "#92400e",
  "#581c87",
  "#166534",
  "#334155",
];

export function ThemeControls({
  theme,
  onChange,
}: {
  theme: CvTheme;
  onChange: (patch: Partial<CvTheme>) => void;
}) {
  const { t, lang } = useI18n();
  const isEn = lang === "en";
  const [catFilter, setCatFilter] = useState<"all" | TemplateCategory>("all");

  const visibleTemplates =
    catFilter === "all" ? TEMPLATES : TEMPLATES.filter((tpl) => tpl.category === catFilter);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
            {t("templateSectionTitle")}
          </p>
          <div className="flex flex-wrap gap-1" role="tablist">
            <button
              type="button"
              onClick={() => setCatFilter("all")}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                catFilter === "all"
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              {isEn ? "All" : "Semua"} ({TEMPLATES.length})
            </button>
            {TEMPLATE_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCatFilter(c.id)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                  catFilter === c.id
                    ? "bg-[var(--accent)] text-white"
                    : "bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {c.id === "ats"
                  ? "ATS"
                  : c.id === "kreatif"
                  ? isEn
                    ? "Creative"
                    : "Kreatif"
                  : isEn
                  ? "Gov / Global"
                  : "CPNS / Khusus"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {visibleTemplates.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onChange({ templateId: tpl.id })}
              className={`rounded-xl border p-2.5 text-left text-xs transition cursor-pointer ${
                theme.templateId === tpl.id
                  ? "border-[var(--accent-ink)] bg-[var(--accent-soft)] ring-2 ring-[color-mix(in_srgb,var(--accent-ink)_20%,transparent)]"
                  : "border-[var(--line)] hover:border-[var(--subtle)]"
              }`}
            >
              <span className="block font-bold text-[var(--ink)]">{tpl.name}</span>
              <div className="mt-1 flex flex-wrap gap-1">
                {tpl.category === "kreatif" ? (
                  <Badge tone="success">{isEn ? "Creative ATS" : "Kreatif ATS"}</Badge>
                ) : tpl.atsFriendly ? (
                  <Badge tone="success">ATS</Badge>
                ) : (
                  <Badge>{isEn ? "Global" : "Khusus"}</Badge>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-200">
          {t("accentColorTitle")}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`${t("colorAria")} ${c}`}
              onClick={() => onChange({ color: c })}
              className={`h-8 w-8 rounded-full border-2 ${
                theme.color.toLowerCase() === c ? "border-gray-900 dark:border-white" : "border-transparent"
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
          <label className="flex items-center gap-1 text-xs">
            <input
              type="color"
              value={theme.color}
              onChange={(e) => onChange({ color: e.target.value })}
              className="h-8 w-8 cursor-pointer rounded-full border border-gray-300 bg-transparent p-0 dark:border-gray-600"
              aria-label={t("customColorAria")}
            />
            {t("customColor")}
          </label>
        </div>
      </div>

      <Grid>
        <Field label={t("fontFamilyTitle")}>
          <Select value={theme.fontFamily} onChange={(e) => onChange({ fontFamily: e.target.value as "sans" | "serif" })}>
            <option value="sans">{t("fontSans")}</option>
            <option value="serif">{t("fontSerif")}</option>
          </Select>
        </Field>
        <Field label={t("showPhotoLabel")}>
          <div className="pt-1.5">
            <Toggle
              checked={theme.showPhoto}
              onChange={(showPhoto) => onChange({ showPhoto })}
              label={t("showPhotoLabel")}
            />
          </div>
        </Field>
      </Grid>

      {theme.showPhoto && (
        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)] p-4 dark:bg-[var(--surface)]">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-bold text-[var(--ink)]">{t("photoSettingTitle")}</p>
            <span className="text-xs text-[var(--muted)]">{t("photoSettingSub")}</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("photoPositionLabel")}>
              <Select
                value={theme.photoPosition ?? "top-right"}
                onChange={(e) =>
                  onChange({
                    photoPosition: e.target.value as "top-right" | "top-left" | "top-center" | "custom",
                  })
                }
              >
                <option value="top-right">{t("posTopRight")}</option>
                <option value="top-left">{t("posTopLeft")}</option>
                <option value="top-center">{t("posTopCenter")}</option>
                <option value="custom">{t("posCustom")}</option>
              </Select>
            </Field>

            <Field label={t("photoShapeLabel")}>
              <Select
                value={theme.photoShape ?? "rounded"}
                onChange={(e) =>
                  onChange({
                    photoShape: e.target.value as "rounded" | "circle" | "square",
                  })
                }
              >
                <option value="rounded">{t("shapeRounded")}</option>
                <option value="circle">{t("shapeCircle")}</option>
                <option value="square">{t("shapeSquare")}</option>
              </Select>
            </Field>

            <Field label={`${t("photoSizeLabel")} — ${theme.photoSize ?? 90} px`}>
              <input
                type="range"
                min={50}
                max={150}
                step={5}
                value={theme.photoSize ?? 90}
                onChange={(e) => onChange({ photoSize: Number(e.target.value) })}
                className="w-full"
              />
            </Field>

            {theme.photoPosition === "custom" && (
              <div className="flex flex-col gap-3">
                <div>
                  <p className="text-xs font-medium text-[var(--muted)] mb-1.5">{t("quickPlacement")}</p>
                  <div className="grid grid-cols-4 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onChange({ photoX: 6, photoY: 3 })}
                      className="rounded-lg border border-[var(--line)] bg-[var(--surface)] py-1 text-center text-[10px] font-semibold text-[var(--ink)] hover:bg-[var(--surface-2)]"
                    >
                      {t("posTopLeftBtn")}
                    </button>
                    <button
                      type="button"
                      onClick={() => onChange({ photoX: 43, photoY: 3 })}
                      className="rounded-lg border border-[var(--line)] bg-[var(--surface)] py-1 text-center text-[10px] font-semibold text-[var(--ink)] hover:bg-[var(--surface-2)]"
                    >
                      {t("posCenterBtn")}
                    </button>
                    <button
                      type="button"
                      onClick={() => onChange({ photoX: 82, photoY: 3 })}
                      className="rounded-lg border border-[var(--line)] bg-[var(--surface)] py-1 text-center text-[10px] font-semibold text-[var(--ink)] hover:bg-[var(--surface-2)]"
                    >
                      {t("posTopRightBtn")}
                    </button>
                    <button
                      type="button"
                      onClick={() => onChange({ photoX: 6, photoY: 20 })}
                      className="rounded-lg border border-[var(--line)] bg-[var(--surface)] py-1 text-center text-[10px] font-semibold text-[var(--ink)] hover:bg-[var(--surface-2)]"
                    >
                      {t("posSideBtn")}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Field label={`Horizontal (X) ${Math.round(theme.photoX ?? 82)}%`}>
                    <input
                      type="range"
                      min={0}
                      max={90}
                      value={theme.photoX ?? 82}
                      onChange={(e) => onChange({ photoX: Number(e.target.value) })}
                      className="w-full"
                    />
                  </Field>
                  <Field label={`Vertikal (Y) ${Math.round(theme.photoY ?? 3)}%`}>
                    <input
                      type="range"
                      min={0}
                      max={90}
                      value={theme.photoY ?? 3}
                      onChange={(e) => onChange({ photoY: Number(e.target.value) })}
                      className="w-full"
                    />
                  </Field>
                </div>
              </div>
            )}
          </div>
          {theme.photoPosition === "custom" && (
            <p className="mt-2 text-xs text-[var(--muted)]">
              {t("photoCustomHint")}
            </p>
          )}
        </div>
      )}

      <Grid>
        <Field label={`${t("fontSizeLabel")} — ${Math.round(theme.fontScale * 100)}%`}>
          <input
            type="range"
            min={0.85}
            max={1.25}
            step={0.05}
            value={theme.fontScale}
            onChange={(e) => onChange({ fontScale: Number(e.target.value) })}
          />
        </Field>
        <Field label={`${t("lineSpacingLabel")} — ${Math.round(theme.spacing * 100)}%`}>
          <input
            type="range"
            min={0.7}
            max={1.4}
            step={0.05}
            value={theme.spacing}
            onChange={(e) => onChange({ spacing: Number(e.target.value) })}
          />
        </Field>
      </Grid>

      <div className="flex items-start justify-between gap-3 rounded-xl bg-amber-50 p-3 dark:bg-amber-900/30">
        <label className="text-sm">
          <span className="font-bold">{t("privacyModeTitle")}</span>
          <span className="block text-xs text-gray-600 dark:text-gray-300">
            {t("privacyModeDesc")}
          </span>
        </label>
        <Toggle
          checked={theme.privacyMode}
          onChange={(privacyMode) => onChange({ privacyMode })}
          label={t("privacyModeTitle")}
        />
      </div>
    </div>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2">{children}</div>;
}
