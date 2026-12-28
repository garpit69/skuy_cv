"use client";

import Link from "next/link";
import { useMemo, useState, useEffect } from "react";
import { SECTION_IDS, evaluateAtsReadiness, sanitizeSectionOrder } from "@skuy-cv/shared";
import { getTemplate } from "@skuy-cv/templates";
import { Badge, Button, TextInput } from "@skuy-cv/ui";
import { useCvEditor, type CvEditor } from "@/lib/useCvEditor";
import { fetchPhotoUri } from "@/lib/photo";
import { useI18n } from "@/lib/i18n";
import {
  AddCustomSectionButton,
  CustomSectionForm,
  ProfileForm,
  SECTION_FORMS,
  sectionLabel,
  type SectionFormProps,
} from "./sections";
import { SectionOrder } from "./SectionOrder";
import { ThemeControls } from "./ThemeControls";
import { PreviewPane } from "./PreviewPane";
import { ExportMenu } from "./ExportMenu";
import { WordingGeneratorModal } from "./WordingGeneratorModal";
import { AtsReadinessModal } from "./AtsReadinessModal";

export function EditorShell({
  editor,
  guest,
  emailVerified,
  reload,
}: {
  editor: CvEditor;
  guest: boolean;
  emailVerified: boolean;
  reload: () => void;
}) {
  const { doc, saveState, completion, pages, onlineDevices } = editor;
  const { t, lang } = useI18n();
  const [tab, setTab] = useState<"form" | "preview">("form");
  const [activeSection, setActiveSection] = useState<string>("profile");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [showWordingModal, setShowWordingModal] = useState(false);
  const [showScreeningModal, setShowScreeningModal] = useState(false);

  const liveScreening = useMemo(() => {
    const tpl = getTemplate(doc.theme.templateId);
    return evaluateAtsReadiness(doc.data, doc.theme, {
      templateAtsFriendly: tpl.atsFriendly,
      lang,
      sectionOrder: doc.sectionOrder,
    });
  }, [doc.data, doc.theme, doc.sectionOrder, lang]);

  const saveStateLabel: Record<CvEditor["saveState"], string> = {
    idle: t("stateIdle"),
    saving: t("stateSaving"),
    saved: t("stateSaved"),
    offline: t("stateOffline"),
    conflict: t("stateConflict"),
  };

  const formProps: SectionFormProps = useMemo(
    () => ({
      data: doc.data,
      onChange: (patch) => editor.updateData((draft) => ({ ...draft, ...patch })),
    }),
    [doc.data, editor],
  );

  useEffect(() => {
    const photoId = doc.data.profile.photoId;
    if (!photoId) {
      setPhotoUri(null);
      return;
    }
    // Jika foto adalah Data URL (base64) atau Blob URL lokal (berfungsi instan untuk guest & user)
    if (photoId.startsWith("data:") || photoId.startsWith("blob:") || photoId.startsWith("http")) {
      setPhotoUri(photoId);
      return;
    }
    let cancelled = false;
    void fetchPhotoUri(photoId).then((uri) => {
      if (!cancelled) setPhotoUri(uri);
    });
    return () => {
      cancelled = true;
    };
  }, [doc.data.profile.photoId]);

  const jump = (id: string): void => {
    setActiveSection(id);
    setTab("form");
    requestAnimationFrame(() => {
      document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const removeCustomSection = (sectionId: string): void => {
    editor.updateData((draft) => ({
      ...draft,
      customSections: draft.customSections.filter((s) => s.id !== sectionId),
    }));
    editor.setSectionOrder(doc.sectionOrder.filter((id) => id !== sectionId));
    editor.setHidden(doc.hidden.filter((id) => id !== sectionId));
  };

  const sections = useMemo(
    () => sanitizeSectionOrder(doc.sectionOrder, doc.data),
    [doc.sectionOrder, doc.data],
  );

  const navSections = useMemo(
    () => ["profile", ...sections.filter((s) => s !== "profile")],
    [sections],
  );

  const handlePhotoSet = (photoId: string | null): void => {
    if (photoId) {
      editor.updateTheme({ showPhoto: true });
    } else {
      editor.updateTheme({ showPhoto: false });
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Editor topbar */}
      <div className="cv-editor-topbar print:hidden flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--background)] p-3 dark:bg-[var(--surface)]">
        <TextInput
          value={doc.title}
          maxLength={120}
          aria-label={t("cvTitlePlaceholder")}
          placeholder={t("cvTitlePlaceholder")}
          className="max-w-xs flex-1 font-bold"
          onChange={(e) => editor.setTitle(e.target.value)}
        />
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Badge tone={saveState === "saved" ? "success" : saveState === "offline" || saveState === "conflict" ? "warn" : "default"}>
            {saveStateLabel[saveState]}
          </Badge>
          <Badge>{t("completion")} {completion}%</Badge>
          {!guest && onlineDevices > 1 ? (
            <Badge tone="success">{onlineDevices} {t("activeDevices")}</Badge>
          ) : null}
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowScreeningModal(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink)] shadow-xs transition-all hover:border-[var(--accent)] active:scale-[0.98] cursor-pointer"
            title={lang === "en" ? "Open ATS Readiness Check" : "Buka Pemeriksaan Kesiapan ATS"}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                liveScreening.grade === "excellent"
                  ? "bg-emerald-500"
                  : liveScreening.grade === "good"
                  ? "bg-amber-500"
                  : "bg-[var(--accent)]"
              }`}
            />
            <span>Screening {liveScreening.score}%</span>
          </button>
          <button
            type="button"
            onClick={() => setShowWordingModal(true)}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] shadow-xs transition-all hover:bg-[var(--accent)] hover:text-white active:scale-[0.98] cursor-pointer"
            title={t("wordingButton")}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            <span>{t("wordingButton")}</span>
            <span className="hidden sm:inline-block rounded-full bg-[var(--accent-ink)] px-1.5 py-0.2 text-[10px] text-white">
              {lang === "en" ? "Auto-synced" : "Tersinkron"}
            </span>
          </button>
          <ExportMenu
            cvId={guest ? null : doc.id}
            title={doc.title}
            guest={guest}
            emailVerified={emailVerified}
            onVersionRestored={reload}
          />
        </div>
      </div>

      {guest ? (
        <div className="skuy-alert skuy-alert-info print:hidden rounded-2xl text-sm">
          {t("guestNotice")}{" "}
          <Link href="/register" className="font-bold underline">
            {t("guestNoticeLink")}
          </Link>{" "}
          {t("guestNoticeEnd")}
        </div>
      ) : null}

      {/* Mobile tab switcher */}
      <div className="cv-mobile-tabs print:hidden flex gap-2 lg:hidden">
        {(["form", "preview"] as const).map((tTab) => (
          <button
            key={tTab}
            type="button"
            onClick={() => setTab(tTab)}
            className={`flex-1 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
              tab === tTab
                ? "bg-[var(--accent-ink)] text-white"
                : "border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--surface)]"
            }`}
          >
            {tTab === "form" ? t("tabForm") : t("tabPreview")}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] print:!block">
        {/* Left: forms */}
        <div className={`cv-editor-left-pane print:hidden flex flex-col gap-6 ${tab === "preview" ? "hidden lg:flex" : "flex"}`}>
          {/* Section nav pills */}
          <nav
            aria-label="Bagian CV"
            className="flex flex-wrap gap-1.5 rounded-2xl border border-[var(--line)] bg-[var(--background)] p-2 dark:bg-[var(--surface)]"
          >
            {navSections.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => jump(id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  activeSection === id
                    ? "bg-[var(--accent-ink)] text-white"
                    : "text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
                }`}
              >
                {id === "profile" ? t("profileNav") : sectionLabel(id, doc.data, lang)}
              </button>
            ))}
          </nav>

          {/* 1. BAGIAN UTAMA WAJIB: Profil & Kontak */}
          <section
            id="section-profile"
            onFocusCapture={() => setActiveSection("profile")}
            className="scroll-mt-20 rounded-2xl border-2 border-[var(--accent-ink)]/30 bg-[var(--background)] p-5 dark:bg-[var(--surface)] shadow-xs"
          >
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-[var(--line)] pb-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-white">
                  1
                </span>
                <div>
                  <h2 className="text-base font-bold text-[var(--ink)]">{t("profileTitle")}</h2>
                  <p className="text-xs text-[var(--muted)]">{t("profileDesc")}</p>
                </div>
              </div>
              <Badge tone="success">{t("required")}</Badge>
            </div>
            <ProfileForm {...formProps} onPhotoSet={handlePhotoSet} />
          </section>

          {/* Section forms lainnya sesuai urutan */}
          {sections.filter((id) => id !== "profile").map((id) => {
            const Form = SECTION_FORMS[id];
            return (
              <section
                key={id}
                id={`section-${id}`}
                onFocusCapture={() => setActiveSection(id)}
                className="scroll-mt-20 rounded-2xl border border-[var(--line)] bg-[var(--background)] p-4 dark:bg-[var(--surface)]"
              >
                <h2 className="mb-4 flex items-center justify-between gap-2 text-base font-bold text-[var(--ink)]">
                  {sectionLabel(id, doc.data, lang)}
                  {SECTION_IDS.includes(id as never) ? null : (
                    <button
                      type="button"
                      onClick={() => removeCustomSection(id)}
                      className="text-xs font-semibold text-red-500 hover:underline"
                    >
                      {t("removeSection")}
                    </button>
                  )}
                </h2>
                {Form ? (
                  <Form {...formProps} />
                ) : (
                  <CustomSectionForm
                    {...formProps}
                    sectionId={id}
                    onRemoveSection={removeCustomSection}
                  />
                )}
              </section>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <AddCustomSectionButton {...formProps} />
            <p className="text-xs text-[var(--muted)]">
              {t("customSectionHint")}
            </p>
          </div>

          {/* Theme & section order */}
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--background)] p-4 dark:bg-[var(--surface)]">
            <h2 className="mb-4 text-base font-bold text-[var(--ink)]">{t("themeAndOrder")}</h2>
            <ThemeControls theme={doc.theme} onChange={editor.updateTheme} />
            <div className="mt-6">
              <SectionOrder
                order={doc.sectionOrder}
                hidden={doc.hidden}
                data={doc.data}
                onOrder={editor.setSectionOrder}
                onHidden={editor.setHidden}
              />
            </div>
          </div>
        </div>

        {/* Right: live preview */}
        <div className={`cv-preview-column lg:sticky lg:top-20 lg:h-[calc(100vh-7rem)] ${tab === "form" ? "hidden lg:block" : "block"} print:!block print:!static print:!h-auto print:!w-full`}>
          <PreviewPane
            templateId={doc.theme.templateId}
            data={doc.data}
            theme={doc.theme}
            sectionOrder={doc.sectionOrder}
            hidden={doc.hidden}
            photoUri={photoUri}
            pages={pages}
            onUpdateTheme={editor.updateTheme}
          />
        </div>
      </div>

      <WordingGeneratorModal
        data={doc.data}
        isOpen={showWordingModal}
        onClose={() => setShowWordingModal(false)}
      />

      <AtsReadinessModal
        data={doc.data}
        theme={doc.theme}
        sectionOrder={doc.sectionOrder}
        isOpen={showScreeningModal}
        onClose={() => setShowScreeningModal(false)}
      />
    </div>
  );
}
