"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { Alert, Badge, Button, Card, Field, Select, TextArea, TextInput } from "@skuy-cv/ui";
import { onSocketEvent } from "@/lib/socket";
import { useI18n, type TranslationKey } from "@/lib/i18n";

interface Application {
  id: string;
  position: string;
  company: string;
  cvId: string | null;
  url: string;
  status: string;
  deadline: string | null;
  notes: string;
  updatedAt: string;
}

interface CvOption {
  id: string;
  title: string;
}

export default function TrackerPage() {
  const { user, loading: authLoading } = useAuth();
  const { t, lang } = useI18n();
  const router = useRouter();
  const [items, setItems] = useState<Application[] | null>(null);
  const [cvs, setCvs] = useState<CvOption[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    position: "",
    company: "",
    url: "",
    cvId: "",
    status: "saved",
    deadline: "",
    notes: "",
  });

  const columns: Array<{ id: string; label: string }> = [
    { id: "saved", label: t("colSaved") },
    { id: "applied", label: t("colApplied") },
    { id: "interview", label: t("colInterview") },
    { id: "offer", label: t("colOffer") },
    { id: "rejected", label: t("colRejected") },
  ];

  useEffect(() => {
    document.title = "Pelacak lamaran | Skuy_CV";
  }, []);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [authLoading, user, router]);

  const load = useCallback(async (): Promise<void> => {
    try {
      const [apps, cvList] = await Promise.all([
        api<{ applications: Application[] }>("/applications"),
        api<{ cvs: CvOption[] }>("/cvs"),
      ]);
      setItems(apps.applications);
      setCvs(cvList.cvs);
    } catch {
      setError("Gagal memuat data lamaran");
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    void load();
    const offApps = onSocketEvent("applications:changed", () => void load());
    const offCvs = onSocketEvent("cvs:changed", () => void load());
    return () => {
      offApps();
      offCvs();
    };
  }, [user, load]);

  const add = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!form.position.trim() || !form.company.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await api("/applications", {
        method: "POST",
        body: JSON.stringify({
          position: form.position.trim(),
          company: form.company.trim(),
          url: form.url.trim(),
          status: form.status,
          cvId: form.cvId || undefined,
          deadline: form.deadline ? new Date(form.deadline).toISOString() : undefined,
          notes: form.notes,
        }),
      });
      setForm({ position: "", company: "", url: "", cvId: "", status: "saved", deadline: "", notes: "" });
      setShowForm(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menambah lamaran");
    } finally {
      setBusy(false);
    }
  };

  const move = async (id: string, status: string): Promise<void> => {
    setItems((list) => list?.map((a) => (a.id === id ? { ...a, status } : a)) ?? null);
    try {
      await api(`/applications/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
    } catch {
      setError("Gagal memperbarui status");
      await load();
    }
  };

  const remove = async (id: string): Promise<void> => {
    if (!window.confirm("Hapus lamaran ini dari daftar?")) return;
    try {
      await api(`/applications/${id}`, { method: "DELETE" });
      await load();
    } catch {
      setError("Gagal menghapus lamaran");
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
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
        <div>
          <p className="eyebrow mb-2">{t("trackerEyebrow")}</p>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)]">
            {t("trackerTitle")}
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {t("trackerDesc")}
          </p>
        </div>
        <Button onClick={() => setShowForm((v) => !v)}>{showForm ? t("closeFormBtn") : t("addAppBtn")}</Button>
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}

      {showForm ? (
        <Card>
          <form onSubmit={add} className="grid gap-4 sm:grid-cols-2" noValidate>
            <Field label={t("fieldPosition")} required>
              <TextInput value={form.position} maxLength={160} placeholder="Frontend Developer" onChange={(e) => setForm({ ...form, position: e.target.value })} required />
            </Field>
            <Field label={t("fieldCompany")} required>
              <TextInput value={form.company} maxLength={160} placeholder="PT Teknologi Nusantara" onChange={(e) => setForm({ ...form, company: e.target.value })} required />
            </Field>
            <Field label={t("fieldUrl")}>
              <TextInput value={form.url} maxLength={300} placeholder="linkedin.com/jobs/…" onChange={(e) => setForm({ ...form, url: e.target.value })} />
            </Field>
            <Field label={t("fieldCvUsed")}>
              <Select value={form.cvId} onChange={(e) => setForm({ ...form, cvId: e.target.value })}>
                <option value="">{t("selectCvPrompt")}</option>
                {cvs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t("fieldStatus")}>
              <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {columns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t("fieldDeadline")}>
              <TextInput type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
            </Field>
            <div className="sm:col-span-2">
              <Field label={t("fieldNotes")}>
                <TextArea rows={3} maxLength={2000} value={form.notes} placeholder={lang === "en" ? "Application source, HR contact, interview notes…" : "Sumber lamaran, kontak HR, hasil interview…"} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" loading={busy}>
                {t("saveAppBtn")}
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      {items === null ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <span className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent-ink)] border-t-transparent" />
        </div>
      ) : items.length === 0 ? (
        <Card className="py-16 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface-2)] text-[var(--accent-ink)] border border-[var(--line)]">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="12" r="6" />
              <circle cx="12" cy="12" r="2" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-[var(--ink)]">{t("emptyTrackerTitle")}</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--muted)]">
            {t("emptyTrackerDesc")}
          </p>
          <Button onClick={() => setShowForm(true)} className="mt-6">
            {t("addFirstAppBtn")}
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {columns.map((col) => {
            const colItems = items.filter((a) => a.status === col.id);
            return (
              <div key={col.id} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3">
                <div className="mb-3 flex items-center justify-between px-1">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
                    {col.label}
                  </h2>
                  <Badge>{colItems.length}</Badge>
                </div>
                <div className="flex flex-col gap-2.5">
                  {colItems.map((a) => (
                    <Card key={a.id} className="!p-3.5 !rounded-xl">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-bold text-sm text-[var(--ink)]">{a.position}</p>
                          <p className="truncate text-xs text-[var(--muted)]">{a.company}</p>
                        </div>
                        <button
                          type="button"
                          aria-label="Hapus lamaran"
                          onClick={() => void remove(a.id)}
                          className="rounded p-1 text-[var(--muted)] hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                        >
                          ✕
                        </button>
                      </div>
                      {a.url ? (
                        <a
                          href={a.url.startsWith("http") ? a.url : `https://${a.url}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1.5 block truncate text-xs text-[var(--accent-ink)] hover:underline"
                        >
                          {a.url}
                        </a>
                      ) : null}
                      {a.deadline ? (
                        <p className="mt-1.5 text-xs font-medium text-amber-700 dark:text-amber-300 flex items-center gap-1">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <circle cx="12" cy="12" r="10" />
                            <polyline points="12 6 12 12 16 14" />
                          </svg>
                          <span>{t("deadlineBadge")} {new Date(a.deadline).toLocaleDateString(lang === "en" ? "en-US" : "id-ID")}</span>
                        </p>
                      ) : null}
                      <div className="mt-2.5">
                        <Select
                          aria-label="Ubah status"
                          value={a.status}
                          onChange={(e) => void move(a.id, e.target.value)}
                          className="!py-1 !text-xs"
                        >
                          {columns.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.label}
                            </option>
                          ))}
                        </Select>
                      </div>
                    </Card>
                  ))}
                  {colItems.length === 0 ? (
                    <p className="px-1 py-6 text-center text-xs text-[var(--muted)]">{t("emptyColumn")}</p>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
