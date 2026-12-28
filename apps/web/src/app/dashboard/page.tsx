"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { Alert, Badge, Button, Card, TextInput } from "@skuy-cv/ui";
import { TEMPLATES } from "@skuy-cv/templates";
import { loadGuestCv, clearGuestCv } from "@/lib/guest";
import { onSocketEvent } from "@/lib/socket";
import { useI18n } from "@/lib/i18n";

interface CvListItem {
  id: string;
  title: string;
  revision: number;
  publicEnabled: boolean;
  publicSlug: string | null;
  createdAt: string;
  updatedAt: string;
  completion: number;
  templateId: string;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const { t, lang } = useI18n();
  const router = useRouter();
  const [cvs, setCvs] = useState<CvListItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<{ id: string; title: string } | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const loadRequestId = useRef(0);
  const guestDoc = useMemo(() => loadGuestCv(), []);

  const load = useCallback(async () => {
    const requestId = ++loadRequestId.current;
    try {
      const data = await api<{ cvs: CvListItem[] }>(showArchived ? "/cvs/archived" : "/cvs");
      if (requestId !== loadRequestId.current) return;
      setCvs(data.cvs);
    } catch {
      if (requestId !== loadRequestId.current) return;
      setError(showArchived ? "Gagal memuat arsip CV" : "Gagal memuat daftar CV");
    }
  }, [showArchived]);

  useEffect(() => {
    document.title = "CV Saya | Skuy_CV";
  }, []);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    void load();
    const offChanged = onSocketEvent("cvs:changed", () => void load());
    const offUpdated = onSocketEvent("cv:updated", () => void load());
    return () => {
      loadRequestId.current += 1;
      offChanged();
      offUpdated();
    };
  }, [user, load]);

  const createCv = async (): Promise<void> => {
    setBusyId("new");
    try {
      const cv = await api<{ id: string }>("/cvs", {
        method: "POST",
        body: JSON.stringify(guestDoc ? { title: guestDoc.title, guestData: { title: guestDoc.title, data: guestDoc.data, theme: guestDoc.theme, sectionOrder: guestDoc.sectionOrder } } : {}),
      });
      if (guestDoc) clearGuestCv();
      router.push(`/editor/${cv.id}`);
    } catch {
      setError("Gagal membuat CV baru");
    } finally {
      setBusyId(null);
    }
  };

  const duplicate = async (id: string): Promise<void> => {
    setBusyId(id);
    try {
      await api(`/cvs/${id}/duplicate`, { method: "POST" });
      await load();
    } catch {
      setError("Gagal menduplikasi CV");
    } finally {
      setBusyId(null);
    }
  };

  const archive = async (id: string): Promise<void> => {
    setBusyId(id);
    setError(null);
    try {
      await api(`/cvs/${id}/archive`, { method: "PATCH", body: JSON.stringify({ archived: true }) });
      await load();
    } catch {
      setError("Gagal mengarsipkan CV");
    } finally {
      setBusyId(null);
    }
  };

  const restore = async (id: string): Promise<void> => {
    setBusyId(id);
    setError(null);
    try {
      await api(`/cvs/${id}/archive`, { method: "PATCH", body: JSON.stringify({ archived: false }) });
      await load();
    } catch {
      setError("Gagal memulihkan CV");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (id: string): Promise<void> => {
    if (!window.confirm("Hapus CV ini permanen? Riwayat versi juga akan terhapus.")) return;
    setBusyId(id);
    try {
      await api(`/cvs/${id}`, { method: "DELETE" });
      await load();
    } catch {
      setError("Gagal menghapus CV");
    } finally {
      setBusyId(null);
    }
  };

  const rename = async (): Promise<void> => {
    if (!renaming) return;
    const title = renaming.title.trim();
    if (!title) return;
    setBusyId(renaming.id);
    try {
      await api(`/cvs/${renaming.id}`, { method: "PATCH", body: JSON.stringify({ title }) });
      setRenaming(null);
      await load();
    } catch {
      setError("Gagal mengubah nama");
    } finally {
      setBusyId(null);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <span className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent-ink)] border-t-transparent" />
      </div>
    );
  }
  if (!user) return null;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6">
      {/* Khusus Akun Admin: Banner Akses Pusat Kendali */}
      {user.role === "ADMIN" && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border-2 border-[var(--accent)]/40 bg-[var(--surface-2)] p-4 sm:p-5 shadow-xs">
          <div className="flex items-center gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-lg font-bold text-white">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-[var(--ink)]">{t("adminRoleVerified")}</h2>
                <Badge tone="success">ADMIN</Badge>
              </div>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {t("adminRoleDesc")}
              </p>
            </div>
          </div>
          <Link
            href="/admin"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[var(--background)] hover:opacity-90 active:scale-[0.98] transition shrink-0 shadow-xs"
          >
            <span>{t("openAdminConsole")}</span>
            <span>→</span>
          </Link>
        </div>
      )}

      {/* Page header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
        <div>
          <p className="eyebrow mb-2">{t("dashboardEyebrow")}</p>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)]">
            {t("dashboardGreeting")}, {user.name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {t("dashboardDesc")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              setCvs(null);
              setError(null);
              setRenaming(null);
              setShowArchived((value) => !value);
            }}
          >
            {showArchived ? t("hideArchiveBtn") : t("showArchiveBtn")}
          </Button>
          <Button onClick={() => void createCv()} loading={busyId === "new"}>
            {t("createCvBtn")}
          </Button>
        </div>
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {!user.emailVerified ? (
        <Alert tone="warn">
          {t("emailUnverifiedWarn")}{" "}
          <Link href="/verify" className="font-bold underline">
            {t("verifyNow")}
          </Link>{" "}
          {t("verifySuffix")}
        </Alert>
      ) : null}

      {cvs === null ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Card key={i} className="animate-pulse">
              <div className="h-5 w-2/3 rounded-lg bg-[var(--surface-2)]" />
              <div className="mt-3 h-3 w-1/2 rounded-lg bg-[var(--surface)]" />
              <div className="mt-6 h-2 w-full rounded-lg bg-[var(--surface)]" />
            </Card>
          ))}
        </div>
      ) : cvs.length === 0 ? (
        <Card className="py-16 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface-2)] text-[var(--accent-ink)] border border-[var(--line)]">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-[var(--ink)]">
            {showArchived ? t("emptyArchiveTitle") : t("emptyCvTitle")}
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--muted)]">
            {showArchived ? t("emptyArchiveDesc") : t("emptyCvDesc")}
          </p>
          {!showArchived && guestDoc ? (
            <p className="mt-2 text-sm text-[var(--muted)]">
              {t("guestCvTransferred")} ({guestDoc.title})
            </p>
          ) : null}
          {showArchived ? (
            <Button onClick={() => setShowArchived(false)} className="mt-6">
              {t("hideArchiveBtn")}
            </Button>
          ) : (
            <Button onClick={() => void createCv()} loading={busyId === "new"} className="mt-6">
              {t("createFirstCvBtn")}
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cvs.map((cv) => {
            const tpl = TEMPLATES.find((t) => t.id === cv.templateId);
            return (
              <Card key={cv.id} className="flex flex-col gap-4">
                {/* Title / rename */}
                {renaming?.id === cv.id ? (
                  <div className="flex gap-2">
                    <TextInput
                      value={renaming.title}
                      autoFocus
                      maxLength={120}
                      onChange={(e) => setRenaming({ id: cv.id, title: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") void rename();
                        if (e.key === "Escape") setRenaming(null);
                      }}
                    />
                    <Button onClick={() => void rename()} loading={busyId === cv.id}>
                      {t("saveBtn")}
                    </Button>
                  </div>
                ) : showArchived ? (
                  <p className="text-left text-base font-bold text-[var(--ink)]">{cv.title}</p>
                ) : (
                  <button
                    type="button"
                    onClick={() => setRenaming({ id: cv.id, title: cv.title })}
                    className="text-left text-base font-bold text-[var(--ink)] hover:text-[var(--accent-ink)] transition-colors"
                    title={t("renameTooltip")}
                  >
                    {cv.title}
                  </button>
                )}

                {/* Meta badges */}
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{tpl?.name ?? cv.templateId}</Badge>
                  {showArchived ? <Badge>{t("archivedBadge")}</Badge> : null}
                  {cv.publicEnabled ? <Badge tone="success">{t("activeLinkBadge")}</Badge> : null}
                  <span className="text-xs text-[var(--muted)]">
                    {formatDate(cv.updatedAt)}
                  </span>
                </div>

                {/* Progress */}
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-[var(--muted)]">{t("completion")}</span>
                    <span className="font-bold text-[var(--ink)]">{cv.completion}%</span>
                  </div>
                  <div className="skuy-progress">
                    <div
                      className="skuy-progress-bar"
                      style={{ width: `${cv.completion}%` }}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-auto flex flex-wrap gap-2 border-t border-[var(--line)] pt-4">
                  {showArchived ? (
                    <Button onClick={() => void restore(cv.id)} loading={busyId === cv.id}>
                      {t("restoreBtn")}
                    </Button>
                  ) : (
                    <>
                      <Link
                        href={`/editor/${cv.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-ink)] px-3 py-1.5 text-sm font-semibold text-white transition hover:opacity-90"
                      >
                        {t("openEditorBtn")}
                      </Link>
                      <Button variant="secondary" onClick={() => void duplicate(cv.id)} disabled={busyId === cv.id}>
                        {t("duplicateBtn")}
                      </Button>
                      <Button variant="ghost" onClick={() => void archive(cv.id)} disabled={busyId === cv.id}>
                        {t("archiveBtn")}
                      </Button>
                      <Button variant="danger" onClick={() => void remove(cv.id)} disabled={busyId === cv.id}>
                        {t("deleteBtn")}
                      </Button>
                    </>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
