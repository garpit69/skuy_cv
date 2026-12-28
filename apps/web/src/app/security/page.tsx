"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { Alert, Badge, Button, Card, Field, TextInput } from "@skuy-cv/ui";
import QRCode from "qrcode";

interface TwoFactorSetup {
  secret: string;
  otpauthUrl: string;
}

interface SessionItem {
  id: string;
  deviceInfo: string | null;
  userAgent: string | null;
  lastSeenAt: string;
  createdAt: string;
  expiresAt: string;
}

interface LoginEventItem {
  ip: string | null;
  userAgent: string | null;
  success: boolean;
  reason: string | null;
  createdAt: string;
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function describeDevice(ua: string | null, deviceInfo: string | null): string {
  if (deviceInfo) return deviceInfo;
  if (!ua) return "Perangkat tidak dikenal";
  const os = /windows/i.test(ua)
    ? "Windows"
    : /android/i.test(ua)
      ? "Android"
      : /iphone|ipad|ios/i.test(ua)
        ? "iOS"
        : /mac os/i.test(ua)
          ? "macOS"
          : /linux/i.test(ua)
            ? "Linux"
            : "Perangkat lain";
  const browser = /edg/i.test(ua)
    ? "Edge"
    : /opr|opera/i.test(ua)
      ? "Opera"
      : /chrome/i.test(ua)
        ? "Chrome"
        : /firefox/i.test(ua)
          ? "Firefox"
          : /safari/i.test(ua)
            ? "Safari"
            : "";
  return [os, browser].filter(Boolean).join(" · ") || "Perangkat lain";
}

export default function SecurityPage() {
  const { user, loading: authLoading, logout, refreshUser } = useAuth();
  const router = useRouter();
  const [sessions, setSessions] = useState<SessionItem[] | null>(null);
  const [logins, setLogins] = useState<LoginEventItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [twoFactorSetup, setTwoFactorSetup] = useState<TwoFactorSetup | null>(null);
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [twoFactorBusy, setTwoFactorBusy] = useState(false);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");

  useEffect(() => {
    document.title = "Keamanan & sesi | Skuy_CV";
  }, []);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [authLoading, user, router]);

  const load = useCallback(async (): Promise<void> => {
    try {
      const data = await api<{ sessions: SessionItem[]; recentLogins: LoginEventItem[] }>(
        "/auth/sessions",
      );
      setSessions(data.sessions);
      setLogins(data.recentLogins);
    } catch {
      setError("Gagal memuat data sesi");
    }
  }, []);

  useEffect(() => {
    if (user) void load();
  }, [user, load]);

  useEffect(() => {
    if (!twoFactorSetup) {
      setQrDataUrl(null);
      return;
    }
    let cancelled = false;
    void QRCode.toDataURL(twoFactorSetup.otpauthUrl, { width: 192, margin: 1 })
      .then((url) => { if (!cancelled) setQrDataUrl(url); })
      .catch(() => { if (!cancelled) setQrDataUrl(null); });
    return () => { cancelled = true; };
  }, [twoFactorSetup]);

  const revoke = async (id: string): Promise<void> => {
    setBusy(true);
    try {
      await api(`/auth/sessions/${id}`, { method: "DELETE" });
      await load();
    } catch {
      setError("Gagal mencabut sesi");
    } finally {
      setBusy(false);
    }
  };

  const logoutAll = async (): Promise<void> => {
    if (!window.confirm("Keluar dari semua perangkat? Anda harus masuk kembali di semuanya.")) return;
    setBusy(true);
    try {
      await api("/auth/logout-all", { method: "POST" });
      await logout();
      router.push("/login");
    } catch {
      setError("Gagal keluar dari semua perangkat");
    } finally {
      setBusy(false);
    }
  };

  const deleteAccount = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!deletePassword) {
      setError("Masukkan kata sandi Anda untuk mengonfirmasi penghapusan akun.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api("/me", {
        method: "DELETE",
        body: JSON.stringify({ password: deletePassword }),
      });
      await logout();
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus akun — periksa kata sandi Anda.");
    } finally {
      setBusy(false);
    }
  };

  const startTwoFactor = async (): Promise<void> => {
    setTwoFactorBusy(true);
    setError(null);
    try {
      const setup = await api<TwoFactorSetup>("/me/2fa/setup", { method: "POST" });
      setTwoFactorSetup(setup);
    } catch (setupError) {
      setError(setupError instanceof Error ? setupError.message : "Gagal memulai pengaturan 2FA.");
    } finally {
      setTwoFactorBusy(false);
    }
  };

  const confirmTwoFactor = async (): Promise<void> => {
    setTwoFactorBusy(true);
    setError(null);
    try {
      const result = await api<{ backupCodes: string[] }>("/me/2fa/verify", { method: "POST", body: JSON.stringify({ code: twoFactorCode.trim() }) });
      setBackupCodes(result.backupCodes);
      setTwoFactorSetup(null);
      setTwoFactorCode("");
      await refreshUser();
    } catch (verifyError) {
      setError(verifyError instanceof Error ? verifyError.message : "Kode 2FA tidak valid.");
    } finally {
      setTwoFactorBusy(false);
    }
  };

  const disableTwoFactor = async (): Promise<void> => {
    setTwoFactorBusy(true);
    setError(null);
    try {
      await api("/me/2fa", { method: "DELETE", body: JSON.stringify({ code: twoFactorCode.trim() }) });
      setBackupCodes([]);
      setTwoFactorCode("");
      await refreshUser();
    } catch (disableError) {
      setError(disableError instanceof Error ? disableError.message : "Gagal menonaktifkan 2FA.");
    } finally {
      setTwoFactorBusy(false);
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
    <div className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-8 sm:px-6">
      <div className="border-b border-[var(--line)] pb-6">
        <p className="eyebrow mb-2">Akun & Privasi</p>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)]">Keamanan & Sesi</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Kelola perangkat yang sedang masuk dan pantau aktivitas akun Anda.
        </p>
      </div>
      {error ? <Alert tone="error">{error}</Alert> : null}

      <Card className="flex flex-col gap-3">
        <h2 className="font-bold text-[var(--ink)]">Status akun</h2>
        <div className="grid gap-2 text-sm sm:grid-cols-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[var(--muted)]">Email terverifikasi</span>
            <Badge tone={user.emailVerified ? "success" : "warn"}>
              {user.emailVerified ? "ya" : "belum"}
            </Badge>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[var(--muted)]">Anggota sejak</span>
            <span className="text-[var(--ink)]">{formatDateTime(user.createdAt)}</span>
          </div>
        </div>
      </Card>

      <Card className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-[var(--ink)]">Autentikasi dua faktor (2FA)</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">Tambahkan kode sekali pakai untuk melindungi akun.</p>
          </div>
          <Badge tone={user.twoFactorEnabled ? "success" : "warn"}>{user.twoFactorEnabled ? "Aktif" : "Belum aktif"}</Badge>
        </div>
        {backupCodes.length ? (
          <Alert tone="success">Simpan kode cadangan ini di tempat aman. Kode hanya ditampilkan sekali.
            <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-xs sm:grid-cols-5">{backupCodes.map((code) => <code key={code} className="rounded bg-white/70 px-2 py-1 text-center">{code}</code>)}</div>
          </Alert>
        ) : null}
        {!user.twoFactorEnabled && !twoFactorSetup ? (
          <Button onClick={() => void startTwoFactor()} loading={twoFactorBusy} variant="secondary" className="w-fit">Aktifkan 2FA</Button>
        ) : null}
        {twoFactorSetup ? (
          <div className="grid gap-5 sm:grid-cols-[200px_1fr]">
            <div className="flex min-h-48 items-center justify-center rounded-xl bg-white p-3 shadow-sm">
              {qrDataUrl ? <img src={qrDataUrl} alt="QR untuk aplikasi autentikator" width="192" height="192" /> : <span className="text-xs text-[var(--muted)]">Membuat QR...</span>}
            </div>
            <div className="flex flex-col gap-3">
              <p className="text-sm text-[var(--muted)]">Pindai QR menggunakan aplikasi autentikator (Google Authenticator, dsb.), lalu masukkan kode 6 digit.</p>
              <code className="break-all rounded-lg bg-[var(--surface-2)] p-2 text-xs text-[var(--ink)]">{twoFactorSetup.secret}</code>
              <Field label="Kode verifikasi" required><TextInput value={twoFactorCode} onChange={(event) => setTwoFactorCode(event.target.value)} inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000" /></Field>
              <div className="flex gap-2"><Button onClick={() => void confirmTwoFactor()} loading={twoFactorBusy} disabled={twoFactorCode.length !== 6}>Verifikasi dan aktifkan</Button><Button variant="ghost" onClick={() => { setTwoFactorSetup(null); setTwoFactorCode(""); }}>Batal</Button></div>
            </div>
          </div>
        ) : null}
        {user.twoFactorEnabled ? (
          <div className="flex flex-wrap items-end gap-3">
            <Field label="Kode autentikasi" required hint="Kode TOTP atau satu backup code."><TextInput value={twoFactorCode} onChange={(event) => setTwoFactorCode(event.target.value)} autoComplete="one-time-code" maxLength={32} /></Field>
            <Button variant="danger" onClick={() => void disableTwoFactor()} loading={twoFactorBusy} disabled={twoFactorCode.length < 6}>Nonaktifkan 2FA</Button>
          </div>
        ) : null}
      </Card>

      <Card className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-[var(--ink)]">Perangkat aktif</h2>
          <Button variant="danger" onClick={() => void logoutAll()} disabled={busy}>
            Keluar semua perangkat
          </Button>
        </div>
        {sessions === null ? (
          <p className="text-sm text-[var(--muted)]">Memuat…</p>
        ) : (
          <ul className="divide-y divide-[var(--line)]">
            {sessions.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-semibold text-sm text-[var(--ink)]">{describeDevice(s.userAgent, s.deviceInfo)}</p>
                  <p className="text-xs text-[var(--muted)]">
                    Aktif terakhir {formatDateTime(s.lastSeenAt)} · kedaluwarsa{" "}
                    {formatDateTime(s.expiresAt)}
                  </p>
                </div>
                <Button variant="secondary" onClick={() => void revoke(s.id)} disabled={busy}>
                  Cabut
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="font-bold text-[var(--ink)]">Percobaan masuk terakhir</h2>
        {logins === null ? (
          <p className="text-sm text-[var(--muted)]">Memuat…</p>
        ) : logins.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">Belum ada catatan.</p>
        ) : (
          <ul className="divide-y divide-[var(--line)]">
            {logins.map((l, i) => (
              <li key={i} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <div>
                  <p className="font-medium text-[var(--ink)]">{describeDevice(l.userAgent, null)}</p>
                  <p className="text-xs text-[var(--muted)]">
                    {formatDateTime(l.createdAt)}
                    {l.ip ? ` · ${l.ip}` : ""}
                    {l.reason ? ` · ${l.reason}` : ""}
                  </p>
                </div>
                <Badge tone={l.success ? "success" : "warn"}>
                  {l.success ? "berhasil" : "gagal"}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="flex flex-col gap-3 border-red-200 dark:border-red-900/40">
        <h2 className="font-bold text-red-600 dark:text-red-400">Zona berbahaya</h2>
        <p className="text-sm text-[var(--muted)]">
          Menghapus akun akan menghilangkan semua CV, riwayat versi, dan data pribadi Anda secara
          permanen (sesuai UU PDP). Unduh CV Anda terlebih dahulu bila perlu.
        </p>
        {!deleteConfirmOpen ? (
          <Button
            variant="danger"
            onClick={() => setDeleteConfirmOpen(true)}
            disabled={busy}
            className="w-fit"
          >
            Hapus akun saya
          </Button>
        ) : (
          <form onSubmit={(e) => void deleteAccount(e)} className="mt-2 flex flex-col gap-3 max-w-sm rounded-xl border border-red-200 bg-red-50/50 p-4 dark:border-red-900/40 dark:bg-red-950/20">
            <Field label="Konfirmasi kata sandi" required>
              <TextInput
                type="password"
                autoComplete="current-password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                placeholder="Masukkan kata sandi akun Anda"
                required
              />
            </Field>
            <div className="flex gap-2">
              <Button type="submit" variant="danger" loading={busy} disabled={!deletePassword}>
                Konfirmasi Hapus Permanen
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setDeleteConfirmOpen(false);
                  setDeletePassword("");
                }}
                disabled={busy}
              >
                Batal
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}
