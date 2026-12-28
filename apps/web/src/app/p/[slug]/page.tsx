"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { API_URL } from "@/lib/api";
import { cvDataSchema, cvThemeSchema, sanitizeSectionOrder } from "@skuy-cv/shared";
import type { CvData, CvTheme } from "@skuy-cv/shared";
import { CvDocument } from "@skuy-cv/templates";
import { Alert, Button, Field, TextInput } from "@skuy-cv/ui";
import { useI18n } from "@/lib/i18n";

interface PublicCv {
  id: string;
  title: string;
  data: CvData;
  theme: CvTheme;
  sectionOrder: string[];
  hidden: string[];
}

type State =
  | { status: "loading" }
  | { status: "locked" }
  | { status: "open"; cv: PublicCv }
  | { status: "error"; code: string; message: string };

async function fetchPublic(slug: string, password?: string): Promise<State> {
  try {
    const res = await fetch(
      password
        ? `${API_URL}/public/cvs/${encodeURIComponent(slug)}/unlock`
        : `${API_URL}/public/cvs/${encodeURIComponent(slug)}`,
      {
        method: password ? "POST" : "GET",
        ...(password
          ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) }
          : {}),
      },
    );
    const json = (await res.json().catch(() => null)) as
      | { ok: boolean; data?: PublicCv; error?: { code: string; message: string } }
      | null;
    if (!res.ok || !json?.ok || !json.data) {
      return {
        status: "error",
        code: json?.error?.code ?? "UNKNOWN",
        message: json?.error?.message ?? "CV tidak dapat dibuka",
      };
    }
    return { status: "open", cv: json.data };
  } catch {
    return { status: "error", code: "NETWORK", message: "Gagal terhubung ke server" };
  }
}

export default function PublicCvPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, lang } = useI18n();
  const [state, setState] = useState<State>({ status: "loading" });
  const [password, setPassword] = useState("");
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = "CV | Skuy_CV";
  }, []);

  useEffect(() => {
    void fetchPublic(slug).then((s) => {
      setState(s.status === "error" && s.code === "PASSWORD_REQUIRED" ? { status: "locked" } : s);
    });
  }, [slug]);

  const unlock = useCallback(
    async (e: React.FormEvent): Promise<void> => {
      e.preventDefault();
      if (!password) return;
      setBusy(true);
      setUnlockError(null);
      const next = await fetchPublic(slug, password);
      setBusy(false);
      if (next.status === "error") {
        setState({ status: "locked" });
        setUnlockError(
          lang === "en"
            ? "Incorrect password. Please check and try again."
            : "Kata sandi salah. Silakan periksa dan coba kembali.",
        );
      } else {
        setState(next);
      }
    },
    [slug, password, lang],
  );

  if (state.status === "loading") {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <span className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent-ink)] border-t-transparent" />
      </div>
    );
  }

  if (state.status === "locked") {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div>
            <p className="eyebrow mb-3 text-xs">
              {lang === "en" ? "Skuy_CV · Protected Document" : "Skuy_CV · Proteksi Dokumen"}
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
              {lang === "en" ? "This CV is password protected" : "CV ini terproteksi"}
            </h1>
            <p className="mt-1.5 text-sm text-[var(--muted)]">
              {lang === "en"
                ? "Enter the password shared by the CV owner to view this document."
                : "Masukkan kata sandi yang diberikan pemilik CV untuk melihat dokumen ini."}
            </p>
          </div>
          {unlockError ? <Alert tone="error">{unlockError}</Alert> : null}
          <form onSubmit={unlock} className="flex flex-col gap-4" noValidate>
            <Field label={lang === "en" ? "Password" : "Kata sandi"} required>
              <TextInput
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                maxLength={120}
                autoFocus
                placeholder="••••••••"
              />
            </Field>
            <Button type="submit" loading={busy} className="mt-1 w-full">
              {t("openProtectedCv")}
            </Button>
          </form>
        </div>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="auth-page">
        <div className="auth-card text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface-2)] text-[var(--accent-ink)] border border-[var(--line)]">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-[var(--ink)]">{state.message}</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            {t("linkExpired")}
          </p>
        </div>
      </div>
    );
  }

  const { cv } = state;
  const parsedData = cvDataSchema.parse(cv.data);
  const parsedTheme = cvThemeSchema.parse(cv.theme);
  const publicPhotoUrl =
    !parsedTheme.privacyMode &&
    parsedData.profile.photoId &&
    parsedData.profile.photoId.startsWith("data:image/")
      ? parsedData.profile.photoId
      : null;

  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-4 py-8 sm:px-6">
      <div className="flex w-full flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-4 print:hidden">
        <p className="text-sm text-[var(--muted)]">
          {t("sharedVia")}{" "}
          <strong className="text-[var(--accent-ink)]">Skuy_CV</strong>
        </p>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--ink)] px-4 py-2 text-xs font-semibold text-[var(--background)] hover:opacity-90 transition active:scale-[0.98] cursor-pointer"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="6 9 6 2 18 2 18 9" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect x="6" y="14" width="12" height="8" />
          </svg>
          <span>{t("printPdfBtn")}</span>
        </button>
      </div>
      {cv.theme.privacyMode ? (
        <Alert tone="info" className="w-full print:hidden">
          {t("privacyAlert")}
        </Alert>
      ) : null}
      <div
        className="cv-print-area w-full max-w-[210mm] origin-top rounded-xl bg-white shadow-lg overflow-hidden"
        style={{ zoom: 1 }}
      >
        <CvDocument
          templateId={parsedTheme.templateId}
          data={parsedData}
          theme={parsedTheme}
          sectionOrder={sanitizeSectionOrder(cv.sectionOrder ?? [], parsedData)}
          hidden={cv.hidden ?? []}
          photoUrl={publicPhotoUrl}
          lang={lang}
        />
      </div>
      <p className="text-xs text-[var(--muted)] print:hidden">
        {lang === "en" ? "Create ATS-friendly resumes online free at Skuy_CV" : "Buat CV ramah ATS online gratis di Skuy_CV"}
      </p>
    </div>
  );
}
