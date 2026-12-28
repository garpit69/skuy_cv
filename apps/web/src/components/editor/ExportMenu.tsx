"use client";

import { useCallback, useEffect, useState } from "react";
import QRCode from "qrcode";
import { api, downloadBlob } from "@/lib/api";
import { Alert, Badge, Button, Field, TextInput, Toggle } from "@skuy-cv/ui";
import { useI18n } from "@/lib/i18n";

interface ShareInfo {
  enabled: boolean;
  slug: string | null;
  expiresAt: string | null;
  hasPassword: boolean;
}

interface VersionItem {
  id: string;
  revision: number;
  createdAt: string;
}

export function ExportMenu({
  cvId,
  title,
  guest,
  emailVerified,
  onVersionRestored,
}: {
  cvId: string | null;
  title: string;
  guest: boolean;
  emailVerified: boolean;
  onVersionRestored: () => void;
}) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState<"export" | "share" | "versions" | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [share, setShare] = useState<ShareInfo | null>(null);
  const [shareLoading, setShareLoading] = useState(false);
  const [sharePassword, setSharePassword] = useState("");
  const [qrData, setQrData] = useState<string | null>(null);
  const [versions, setVersions] = useState<VersionItem[] | null>(null);
  const [versionsLoading, setVersionsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (guest || !cvId || open !== "share") return;
    let active = true;
    setShare(null);
    setShareLoading(true);
    void (async () => {
      try {
        const data = await api<ShareInfo>(`/cvs/${cvId}/share`);
        if (active) setShare(data);
      } catch {
        if (active) {
          setError(lang === "en" ? "Failed to load link settings" : "Gagal memuat pengaturan tautan");
        }
      } finally {
        if (active) setShareLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [open, cvId, guest, lang]);

  useEffect(() => {
    if (guest || !cvId || open !== "versions") return;
    let active = true;
    setVersions(null);
    setVersionsLoading(true);
    void (async () => {
      try {
        const data = await api<{ versions: VersionItem[] }>(`/cvs/${cvId}/versions`);
        if (active) setVersions(data.versions);
      } catch {
        if (active) {
          setError(lang === "en" ? "Failed to load version history" : "Gagal memuat riwayat versi");
        }
      } finally {
        if (active) setVersionsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [open, cvId, guest, lang]);

  const publicUrl = useCallback((): string => {
    if (!share?.slug) return "";
    return typeof window !== "undefined" ? `${window.location.origin}/p/${share.slug}` : "";
  }, [share]);

  useEffect(() => {
    if (!share?.enabled || !share.slug) {
      setQrData(null);
      return;
    }
    let active = true;
    setQrData(null);
    void QRCode.toDataURL(publicUrl(), { width: 160, margin: 1 })
      .then((data) => {
        if (active) setQrData(data);
      })
      .catch(() => {
        if (active) {
          setError(lang === "en" ? "Unable to generate the QR code" : "QR code gagal dibuat");
        }
      });
    return () => {
      active = false;
    };
  }, [share, publicUrl, lang]);

  const printCv = (): void => {
    setOpen(null);
    window.setTimeout(() => {
      window.print();
    }, 120);
  };

  const doExport = async (format: "pdf" | "txt" | "docx"): Promise<void> => {
    if (guest || !cvId || busy !== null) return;
    setBusy(format);
    setError(null);
    try {
      await downloadBlob(`/cvs/${cvId}/export`, { format }, `${title || "CV"}.${format}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : lang === "en"
          ? "Server export failed. The browser print alternative is available below."
          : "Ekspor server gagal. Opsi cetak lewat browser tersedia di bagian alternatif."
      );
    } finally {
      setBusy(null);
    }
  };

  const patchShare = async (patch: Record<string, unknown>): Promise<void> => {
    if (!cvId || busy !== null) return;
    if (patch.enabled === true && !emailVerified) {
      setError(
        lang === "en"
          ? "Verify your email before enabling a public link."
          : "Verifikasi email sebelum mengaktifkan tautan publik.",
      );
      return;
    }
    setBusy("share");
    setError(null);
    try {
      const data = await api<ShareInfo>(`/cvs/${cvId}/share`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      setShare(data);
      if (patch.password !== undefined) setSharePassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : lang === "en" ? "Failed to save link settings" : "Gagal menyimpan pengaturan tautan");
    } finally {
      setBusy(null);
    }
  };

  const restore = async (versionId: string): Promise<void> => {
    if (!cvId || busy !== null) return;
    const confirmMsg =
      lang === "en"
        ? "Restore this version? Changes made after this version will be replaced."
        : "Pulihkan versi ini? Perubahan setelah versi tersebut akan digantikan.";
    if (!window.confirm(confirmMsg)) return;
    setBusy(versionId);
    setError(null);
    try {
      await api(`/cvs/${cvId}/versions/${versionId}/restore`, { method: "POST" });
      onVersionRestored();
      const data = await api<{ versions: VersionItem[] }>(`/cvs/${cvId}/versions`);
      setVersions(data.versions);
    } catch (err) {
      setError(err instanceof Error ? err.message : lang === "en" ? "Failed to restore version" : "Gagal memulihkan versi");
    } finally {
      setBusy(null);
    }
  };

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(publicUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : lang === "en"
          ? "Unable to copy the link"
          : "Tautan gagal disalin",
      );
    }
  };

  const Tab = ({ id, label }: { id: "export" | "share" | "versions"; label: string }): React.ReactNode => (
    <button
      type="button"
      onClick={() => {
        setError(null);
        setOpen(open === id ? null : id);
      }}
      className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
        open === id
          ? "bg-[var(--accent-ink)] text-white"
          : "border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--surface)]"
      }`}
    >
      {label}
    </button>
  );

  const browserPrintOption = (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={printCv}
        className="flex items-center justify-center gap-2 rounded-xl bg-[var(--ink)] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[var(--background)] hover:opacity-90 active:scale-[0.98] transition shadow-xs cursor-pointer"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="6 9 6 2 18 2 18 9" />
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
          <rect x="6" y="14" width="12" height="8" />
        </svg>
        <span>{t("printBtn")}</span>
      </button>
      <p className="text-[11px] text-[var(--muted)] text-center">
        {t("printHint")}
      </p>
    </div>
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Tab id="export" label={t("exportTab")} />
        {!guest ? <Tab id="share" label={t("shareTab")} /> : null}
        {!guest ? <Tab id="versions" label={t("versionsTab")} /> : null}
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}

      {open === "export" ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--line)] bg-[var(--background)] p-4 dark:bg-[var(--surface)] shadow-md">
          <div className="flex items-center justify-between border-b border-[var(--line)] pb-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
              {t("exportOptionsTitle")}
            </span>
            <span className="text-[11px] text-[var(--accent-ink)] font-semibold">{t("freeTag")}</span>
          </div>

          {guest ? browserPrintOption : null}

          {!guest ? (
            <div className="border-t border-[var(--line)] pt-3 mt-1 flex flex-col gap-2">
              <span className="text-xs font-semibold text-[var(--muted)]">{t("cloudExportTitle")}</span>
              <div className="grid grid-cols-2 gap-2">
                <Button className="col-span-2" onClick={() => void doExport("pdf")} loading={busy === "pdf"} disabled={busy !== null}>
                  {t("pdfServerBtn")}
                </Button>
                <Button variant="secondary" onClick={() => void doExport("docx")} loading={busy === "docx"} disabled={busy !== null}>
                  {t("docxBtn")}
                </Button>
                <Button variant="secondary" onClick={() => void doExport("txt")} loading={busy === "txt"} disabled={busy !== null}>
                  {t("txtBtn")}
                </Button>
              </div>
              <p className="text-[11px] text-[var(--muted)]">
                {t("cloudExportDesc")}
              </p>
              <details className="border-t border-[var(--line)] pt-2">
                <summary className="cursor-pointer text-xs font-medium text-[var(--muted)] hover:text-[var(--ink)]">
                  {t("browserPrintAlternative")}
                </summary>
                <div className="pt-2">{browserPrintOption}</div>
              </details>
            </div>
          ) : (
            <div className="border-t border-[var(--line)] pt-3 mt-1 flex flex-col gap-2">
              <div className="rounded-xl bg-[var(--surface)] p-3 text-xs text-[var(--muted)] flex flex-col gap-1.5">
                <p className="font-semibold text-[var(--ink)]">{t("guestUpgradeTitle")}</p>
                <p>{t("guestUpgradeDesc")}</p>
                <a
                  href="/register"
                  className="mt-1 inline-flex items-center gap-1.5 font-bold text-[var(--accent-ink)] hover:underline"
                >
                  <span>{t("guestUpgradeLink")}</span>
                  <span>→</span>
                </a>
              </div>
            </div>
          )}
        </div>
      ) : null}

      {open === "share" ? (
        <div className="flex flex-col gap-4 rounded-2xl border border-[var(--line)] bg-[var(--background)] p-4 dark:bg-[var(--surface)]">
          {!emailVerified ? (
            <Alert tone="warn">
              {lang === "en"
                ? "Please verify your email before using the public sharing link."
                : "Verifikasi email Anda dulu sebelum memakai tautan publik."}
            </Alert>
          ) : null}
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-bold">{t("publicLinkTitle")}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {t("publicLinkDesc")}
              </p>
            </div>
            <Toggle
              checked={share?.enabled ?? false}
              onChange={(enabled) => void patchShare({ enabled })}
              label={t("enablePublicLink")}
              disabled={shareLoading || !share || busy !== null || (!emailVerified && !share.enabled)}
            />
          </div>
          {shareLoading ? <p className="text-sm text-[var(--muted)]">{t("loadingText")}</p> : null}
          {share?.enabled && share.slug ? (
            <>
              <div className="flex items-center gap-2">
                <TextInput readOnly value={publicUrl()} onFocus={(e) => e.target.select()} />
                <Button
                  variant="secondary"
                  onClick={() => void handleCopy()}
                  disabled={busy !== null}
                >
                  {copied ? t("copiedBtn") : t("copyBtn")}
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                {qrData ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={qrData} alt="QR tautan CV" width={140} height={140} className="rounded-lg border border-gray-200 dark:border-gray-700" />
                ) : null}
                <div className="flex flex-col gap-2">
                  <Button variant="ghost" onClick={() => void patchShare({ regenerateSlug: true })} loading={busy === "share"} disabled={busy !== null}>
                    {t("newLinkBtn")}
                  </Button>
                  <Button variant="ghost" onClick={() => void patchShare({ expiresInHours: 168 })} loading={busy === "share"} disabled={busy !== null}>
                    {t("valid7Days")}
                  </Button>
                  {share.hasPassword ? (
                    <Button variant="ghost" onClick={() => void patchShare({ password: null })} loading={busy === "share"} disabled={busy !== null}>
                      {t("removePassword")}
                    </Button>
                  ) : null}
                </div>
              </div>
              <Field label={t("passwordProtect")} hint={t("passwordProtectHint")}>
                <div className="flex gap-2">
                  <TextInput
                    type="password"
                    value={sharePassword}
                    maxLength={120}
                    placeholder={t("passwordPlaceholder")}
                    onChange={(e) => setSharePassword(e.target.value)}
                  />
                  <Button
                    variant="secondary"
                    disabled={!sharePassword || busy !== null}
                    loading={busy === "share"}
                    onClick={() => void patchShare({ password: sharePassword })}
                  >
                    {t("setPasswordBtn")}
                  </Button>
                </div>
              </Field>
              <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                <Badge tone={share.hasPassword ? "success" : "default"}>
                  {share.hasPassword ? t("hasPassword") : t("noPassword")}
                </Badge>
                {share.expiresAt ? (
                  <Badge tone="warn">
                    {t("expiresAtLabel")} {new Date(share.expiresAt).toLocaleDateString(lang === "en" ? "en-US" : "id-ID")}
                  </Badge>
                ) : (
                  <Badge>{t("noExpiry")}</Badge>
                )}
              </div>
            </>
          ) : null}
        </div>
      ) : null}

      {open === "versions" ? (
        <div className="flex flex-col gap-2 rounded-2xl border border-[var(--line)] bg-[var(--background)] p-4 dark:bg-[var(--surface)]">
          <div className="flex items-center justify-between">
            <p className="font-bold">{t("versionsTab")}</p>
            <Button
              variant="secondary"
              loading={busy === "snapshot"}
              disabled={busy !== null || versionsLoading}
              onClick={async () => {
                if (!cvId || busy !== null) return;
                setBusy("snapshot");
                setError(null);
                try {
                  await api(`/cvs/${cvId}/versions`, { method: "POST" });
                  const data = await api<{ versions: VersionItem[] }>(`/cvs/${cvId}/versions`);
                  setVersions(data.versions);
                } catch (err) {
                  setError(
                    err instanceof Error
                      ? err.message
                      : lang === "en"
                      ? "Failed to save snapshot"
                      : "Gagal menyimpan snapshot",
                  );
                } finally {
                  setBusy(null);
                }
              }}
            >
              {t("saveSnapshot")}
            </Button>
          </div>
          {versionsLoading ? (
            <p className="text-sm text-gray-500">{t("loadingText")}</p>
          ) : versions?.length === 0 ? (
            <p className="text-sm text-gray-500">
              {t("noSnapshots")}
            </p>
          ) : versions ? (
            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
              {versions.map((v) => (
                <li key={v.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span>
                    {t("revisionLabel")} #{v.revision} ·{" "}
                    {new Date(v.createdAt).toLocaleString(lang === "en" ? "en-US" : "id-ID", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  <Button variant="secondary" onClick={() => void restore(v.id)} disabled={busy !== null}>
                    {t("restoreVersion")}
                  </Button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
