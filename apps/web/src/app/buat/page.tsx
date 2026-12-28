"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { TEMPLATES } from "@skuy-cv/templates";
import { useI18n } from "@/lib/i18n";

function CreateCvGateInner() {
  const { user, loading } = useAuth();
  const { lang } = useI18n();
  const isEn = lang === "en";
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const initiatedRef = useRef(false);

  const requestedTemplate = useMemo(() => {
    const raw = searchParams.get("template");
    if (!raw) return null;
    const found = TEMPLATES.find((tpl) => tpl.id === raw);
    return found ? found.id : null;
  }, [searchParams]);

  const targetRedirect = requestedTemplate
    ? `/buat?template=${encodeURIComponent(requestedTemplate)}`
    : "/buat";

  useEffect(() => {
    document.title = isEn ? "Create CV | Skuy_CV" : "Buat CV | Skuy_CV";
  }, [isEn]);

  const createAndOpen = useCallback(async () => {
    setCreating(true);
    setError(null);
    try {
      const res = await api<{ id: string }>("/cvs", {
        method: "POST",
        body: JSON.stringify({
          title: isEn ? "My New CV" : "CV Baru Saya",
          ...(requestedTemplate ? { templateId: requestedTemplate } : {}),
        }),
      });
      router.replace(`/editor/${res.id}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
          ? "Failed to create CV. Please try again."
          : "Gagal membuat CV baru. Silakan coba lagi.",
      );
      setCreating(false);
    }
  }, [isEn, requestedTemplate, router]);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(targetRedirect)}`);
      return;
    }
    if (!initiatedRef.current) {
      initiatedRef.current = true;
      void createAndOpen();
    }
  }, [loading, user, router, targetRedirect, createAndOpen]);

  if (loading || (user && !error)) {
    return (
      <div className="mx-auto flex min-h-[55vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
        <span className="inline-block h-9 w-9 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
        <p className="text-sm font-medium text-[var(--muted)]">
          {user
            ? isEn
              ? "Preparing your CV workspace..."
              : "Menyiapkan ruang kerja CV Anda..."
            : isEn
            ? "Redirecting to sign in..."
            : "Mengarahkan ke halaman masuk..."}
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 pt-16 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--line)] bg-white text-[var(--accent)] dark:bg-[var(--surface)]">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
          {isEn ? "Sign In or Register First" : "Daftar atau Masuk Terlebih Dahulu"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
          {isEn
            ? "Create a free account or sign in to save your CV across devices and export it as PDF or DOCX."
            : "Silakan masuk atau daftar akun gratis agar CV tersimpan di semua perangkat dan siap diekspor ke PDF atau DOCX."}
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href={`/login?redirect=${encodeURIComponent(targetRedirect)}`}
            className="rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)]"
          >
            {isEn ? "Sign In" : "Masuk Akun"}
          </Link>
          <Link
            href={`/register?redirect=${encodeURIComponent(targetRedirect)}`}
            className="rounded-full border border-[var(--line)] bg-white px-6 py-2.5 text-sm font-semibold text-[var(--ink)] transition hover:bg-[var(--surface)] dark:bg-[var(--surface)]"
          >
            {isEn ? "Register Free" : "Daftar Gratis"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 pt-16 text-center">
      <p className="text-base font-bold text-red-600">{error}</p>
      <div className="mt-6 flex justify-center gap-3">
        <button
          type="button"
          onClick={() => void createAndOpen()}
          disabled={creating}
          className="rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
        >
          {creating
            ? isEn
              ? "Creating..."
              : "Membuat..."
            : isEn
            ? "Try Again"
            : "Coba Lagi"}
        </button>
        <Link
          href="/dashboard"
          className="rounded-full border border-[var(--line)] px-6 py-2.5 text-sm font-semibold text-[var(--ink)]"
        >
          {isEn ? "Open Dashboard" : "Buka Dashboard"}
        </Link>
      </div>
    </div>
  );
}

export default function GuestEditorPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <span className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
        </div>
      }
    >
      <CreateCvGateInner />
    </Suspense>
  );
}
