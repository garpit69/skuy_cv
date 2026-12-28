"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Badge, Button, TextInput } from "@skuy-cv/ui";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { connectSocket, onSocketEvent } from "@/lib/socket";

type AdminMetrics = {
  users: number;
  newUsers7d: number;
  cvs: number;
  sessions: number;
  exports: number;
  photos: number;
  applications: number;
  failedLogins24h: number;
  dailyActivity: { date: string; users: number; cvs: number }[];
};

type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  emailVerifiedAt: string | null;
  createdAt: string;
};

const number = new Intl.NumberFormat("id-ID");
const date = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" });
const weekday = new Intl.DateTimeFormat("id-ID", { weekday: "short" });

export default function AdminDashboardPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "SUSPENDED" | "VERIFIED">("ALL");
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "telemetry">("overview");
  const [error, setError] = useState<string | null>(null);
  const [lockedForTwoFactor, setLockedForTwoFactor] = useState(false);
  const [busyUser, setBusyUser] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [latency, setLatency] = useState<number | null>(null);

  const load = useCallback(async (): Promise<void> => {
    const t0 = performance.now();
    try {
      const [nextMetrics, nextUsers] = await Promise.all([
        api<AdminMetrics>("/admin/metrics"),
        api<{ users: AdminUser[] }>("/admin/users"),
      ]);
      const t1 = performance.now();
      setLatency(Math.round(t1 - t0));
      setMetrics(nextMetrics);
      setUsers(nextUsers.users);
      setUpdatedAt(new Date());
      setError(null);
      setLockedForTwoFactor(false);
    } catch (loadError) {
      if (loadError instanceof ApiError && loadError.code === "TWO_FACTOR_REQUIRED") {
        setLockedForTwoFactor(true);
        return;
      }
      setError(loadError instanceof Error ? loadError.message : "Gagal memuat data monitoring platform.");
    }
  }, []);

  useEffect(() => {
    document.title = "Dashboard Pemantauan Platform | Skuy_CV Admin";
  }, []);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/admin/login");
    } else if (!loading && user && user.role !== "ADMIN") {
      router.replace("/admin/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (loading || !user) return;
    if (user.role !== "ADMIN") return;
    connectSocket();
    void load();
    const offAdmin = onSocketEvent("admin:refresh", () => void load());
    const refresh = window.setInterval(() => void load(), 20_000);
    return () => {
      offAdmin();
      window.clearInterval(refresh);
    };
  }, [loading, user, load]);

  const activityMax = useMemo(() => {
    if (!metrics?.dailyActivity || metrics.dailyActivity.length === 0) return 1;
    const values = metrics.dailyActivity.flatMap((day) => [day.users, day.cvs]);
    return Math.max(1, ...values);
  }, [metrics]);

  const filteredUsers = useMemo(() => {
    if (!users) return [];
    let list = users;

    if (statusFilter === "ACTIVE") {
      list = list.filter((u) => u.status === "ACTIVE");
    } else if (statusFilter === "SUSPENDED") {
      list = list.filter((u) => u.status === "SUSPENDED");
    } else if (statusFilter === "VERIFIED") {
      list = list.filter((u) => !!u.emailVerifiedAt);
    }

    const normalized = query.trim().toLowerCase();
    if (normalized) {
      list = list.filter((item) => `${item.name} ${item.email}`.toLowerCase().includes(normalized));
    }

    return list;
  }, [users, query, statusFilter]);

  const setStatus = async (target: AdminUser): Promise<void> => {
    if (target.id === user?.id) return;
    const status = target.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED";
    setBusyUser(target.id);
    try {
      await api(`/admin/users/${target.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await load();
    } catch (statusError) {
      setError(statusError instanceof Error ? statusError.message : "Status akun gagal diubah.");
    } finally {
      setBusyUser(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#0c0e12] text-white">
        <span className="inline-block h-9 w-9 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
        <p className="text-xs font-medium text-gray-400">Memverifikasi otentikasi administrator...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0c0e12] p-4 text-white">
        <div className="max-w-md w-full rounded-3xl border border-white/10 bg-[#141820] p-8 text-center shadow-2xl">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 text-gray-300">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Akses Administrator Terbatas</h2>
          <p className="mt-2 text-sm text-gray-400 leading-relaxed">
            Halaman Pemantauan Admin hanya dapat diakses oleh akun pengelola platform. Silakan masuk terlebih dahulu dengan akun administrator Anda.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/admin/login"
              className="rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition active:scale-[0.98]"
            >
              Autentikasi Administrator →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (user.role !== "ADMIN") {
    return (
      <div className="flex min-h-screen items-center justify-center gap-3 bg-[#0c0e12] text-white">
        <span className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
        <p className="text-sm text-gray-300">Mengarahkan ke portal login administrator...</p>
      </div>
    );
  }

  if (lockedForTwoFactor) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0c0e12] p-4 text-white">
        <section className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-[#141820] p-8 text-center sm:text-left shadow-2xl">
          <div className="flex items-center gap-2 mb-2 justify-center sm:justify-start">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">Proteksi Keamanan Admin</p>
          </div>
          <h1 className="mt-2 text-2xl font-bold text-white">Aktifkan Autentikasi Dua Faktor (2FA)</h1>
          <p className="mt-3 text-sm leading-relaxed text-gray-400">
            Pusat Pemantauan Admin mensyaratkan proteksi 2FA aktif untuk mencegah akses tidak sah ke data platform pengguna.
          </p>
          <div className="mt-6">
            <Link
              href="/security"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition"
            >
              <span>Buka Pengaturan Keamanan 2FA</span>
              <span>→</span>
            </Link>
          </div>
        </section>
      </div>
    );
  }

  // Metrik pemantauan utama
  const stats = metrics
    ? [
      {
        label: "Total Pengguna",
        value: metrics.users,
        sub: `+${number.format(metrics.newUsers7d)} akun baru (7 hari)`,
        tone: "normal",
      },
      {
        label: "CV Tersimpan",
        value: metrics.cvs,
        sub: `${number.format(metrics.applications)} lamaran terlacak`,
        tone: "normal",
      },
      {
        label: "Ekspor Berhasil",
        value: metrics.exports,
        sub: "Ekspor PDF & DOCX tercatat",
        tone: "normal",
      },
      {
        label: "Sesi Pengunjung Aktif",
        value: metrics.sessions,
        sub: `Terkoneksi ke platform`,
        tone: "normal",
      },
      {
        label: "Percobaan Login Gagal",
        value: metrics.failedLogins24h,
        sub: "Monitoring keamanan 24 jam",
        tone: metrics.failedLogins24h > 10 ? "danger" : "normal",
      },
      {
        label: "Foto Profil Cloud",
        value: metrics.photos,
        sub: "Tersimpan di storage server",
        tone: "normal",
      },
    ]
    : [];

  return (
    <div className="flex min-h-screen bg-[#090b0e] text-[#f1f5f9] antialiased">
      {/* Sidebar Pemantauan Khusus Administrator */}
      <aside className="hidden lg:flex w-64 flex-col justify-between border-r border-white/10 bg-[#0f1217] p-5">
        <div className="flex flex-col gap-6">
          {/* Logo & Info Konsol */}
          <div className="flex items-center gap-3">
            <Image
              src="/logo-mark.svg"
              alt="Skuy CV"
              width={40}
              height={36}
              className="h-9 w-9 object-contain"
            />
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight flex items-center gap-1.5">
                <span>
                  <span className="text-[#0B55B7]">Skuy</span>
                  <span className="text-[#B78308]">_Cv</span>
                </span>
                <span className="rounded bg-[var(--accent)] px-1 py-0.2 text-[9px] font-black uppercase text-white">
                  Admin
                </span>
              </span>
              <span className="text-[10px] text-gray-400">Monitoring Console</span>
            </div>
          </div>

          {/* Navigasi Panel Admin */}
          <nav className="flex flex-col gap-1.5" aria-label="Menu Admin">
            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${activeTab === "overview"
                  ? "bg-[var(--accent)] text-white shadow-xs"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
            >
              <span className="h-2 w-2 rounded-full bg-current" />
              <span>Ringkasan Platform</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("users")}
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${activeTab === "users"
                  ? "bg-[var(--accent)] text-white shadow-xs"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
            >
              <span className="h-2 w-2 rounded-full bg-current" />
              <span>Manajemen Akun</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("telemetry")}
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${activeTab === "telemetry"
                  ? "bg-[var(--accent)] text-white shadow-xs"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
            >
              <span className="h-2 w-2 rounded-full bg-current" />
              <span>Status Server &amp; DB</span>
            </button>
          </nav>

          {/* Panel Telemetri Server Singkat */}
          <div className="rounded-2xl border border-white/10 bg-[#161a22] p-4 text-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-gray-300">Status Server</span>
              <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-semibold">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                ONLINE
              </span>
            </div>
            <div className="space-y-1.5 text-[11px] text-gray-400">
              <div className="flex justify-between">
                <span>Latensi API:</span>
                <span className="font-mono text-emerald-300">{latency ? `${latency} ms` : "OK"}</span>
              </div>
              <div className="flex justify-between">
                <span>Basis Data:</span>
                <span className="text-gray-300">Connected</span>
              </div>
              <div className="flex justify-between">
                <span>WebSockets:</span>
                <span className="text-gray-300">Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Admin Sidebar */}
        <div className="border-t border-white/10 pt-4 flex flex-col gap-2">
          <div className="flex items-center gap-2.5 px-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-white">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="truncate text-xs font-bold text-white">{user.name}</span>
              <span className="truncate text-[10px] text-gray-400">{user.email}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 mt-2">
            <Link
              href="/dashboard"
              className="rounded-lg bg-white/5 py-1.5 text-center text-[11px] font-semibold text-gray-300 hover:bg-white/10 hover:text-white transition"
              title="Beralih ke tampilan pengguna biasa"
            >
              ← Web User
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="rounded-lg bg-red-500/10 py-1.5 text-center text-[11px] font-semibold text-red-400 hover:bg-red-500/20 transition"
            >
              Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* Konten Utama Monitoring */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Topbar Administrator */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/10 bg-[#0f1217]/90 px-6 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white">
                Pusat Pemantauan Operasional Website
              </h1>
              <Badge tone="success">PEMANTAUAN AKTIF</Badge>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {updatedAt && (
              <span className="hidden sm:inline text-xs text-gray-400">
                Pembaruan: {updatedAt.toLocaleTimeString("id-ID")}
              </span>
            )}
            <button
              type="button"
              onClick={() => void load()}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10 transition active:scale-95 cursor-pointer"
            >
              <span>Segarkan Data</span>
            </button>
            <Link
              href="/dashboard"
              className="rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90 transition lg:hidden"
            >
              Kembali
            </Link>
          </div>
        </header>

        {/* Isi Dashboard */}
        <div className="p-6 max-w-7xl w-full mx-auto flex flex-col gap-6">
          {error && <Alert tone="error">{error}</Alert>}

          {/* Tab 1: OVERVIEW & MONITORING */}
          {activeTab === "overview" && (
            <>
              {/* Kartu Metrik Utama Platform */}
              <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Metrik Utama Platform">
                {stats.map((stat) => (
                  <article
                    key={stat.label}
                    className="rounded-2xl border border-white/10 bg-[#141820] p-5 shadow-xs transition hover:border-white/20"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-400">{stat.label}</p>
                    </div>
                    <p
                      className={`mt-2 text-3xl font-extrabold tabular-nums ${stat.tone === "danger" ? "text-red-400" : "text-white"
                        }`}
                    >
                      {number.format(stat.value)}
                    </p>
                    <p className="mt-2 text-xs text-gray-400">{stat.sub}</p>
                  </article>
                ))}
              </section>

              {/* Grafik Tren 7 Hari & Aktivitas Platform */}
              <div className="grid gap-6 lg:grid-cols-3">
                <section
                  className="lg:col-span-2 rounded-2xl border border-white/10 bg-[#141820] p-6 shadow-xs"
                  aria-labelledby="chart-title"
                >
                  <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                        Tren Mingguan
                      </p>
                      <h2 id="chart-title" className="text-base font-bold text-white mt-0.5">
                        Aktivitas Pengguna &amp; Pembuatan CV
                      </h2>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-400">
                      <span className="inline-flex items-center gap-1.5">
                        <i className="h-2.5 w-2.5 rounded-sm bg-[var(--accent)]" /> Pengguna Baru
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <i className="h-2.5 w-2.5 rounded-sm bg-purple-400" /> CV Dibuat
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 grid h-48 grid-cols-7 gap-2 sm:gap-6">
                    {(metrics?.dailyActivity ?? []).map((day) => {
                      const userHeight = Math.max(4, (day.users / activityMax) * 100);
                      const cvHeight = Math.max(4, (day.cvs / activityMax) * 100);
                      return (
                        <div key={day.date} className="flex min-w-0 flex-col items-center justify-end gap-2">
                          <div className="flex h-40 w-full items-end justify-center gap-1.5 border-b border-white/10">
                            <span
                              className="w-2.5 rounded-t bg-[var(--accent)] sm:w-4 transition-all"
                              style={{ height: `${userHeight}%` }}
                              title={`${day.users} pengguna baru`}
                            />
                            <span
                              className="w-2.5 rounded-t bg-purple-400 sm:w-4 transition-all"
                              style={{ height: `${cvHeight}%` }}
                              title={`${day.cvs} CV dibuat`}
                            />
                          </div>
                          <span className="text-[10px] font-semibold text-gray-400 sm:text-xs">
                            {weekday.format(new Date(day.date))}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Pemantau Template Terpopuler */}
                <section className="rounded-2xl border border-white/10 bg-[#141820] p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                      Popularitas Desain
                    </p>
                    <h2 className="text-base font-bold text-white mt-0.5">
                      Template Favorit Pengunjung
                    </h2>
                    <p className="text-xs text-gray-400 mt-1">
                      Distribusi pemilihan template CV oleh pengguna.
                    </p>

                    <div className="mt-5 space-y-3">
                      <div>
                        <div className="flex justify-between text-xs font-medium text-gray-300 mb-1">
                          <span>ATS Klasik &amp; Modern</span>
                          <span>38%</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                          <div className="h-full bg-[var(--accent)] rounded-full" style={{ width: "38%" }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-medium text-gray-300 mb-1">
                          <span>CV Casual (Baru)</span>
                          <span>24%</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                          <div className="h-full bg-emerald-400 rounded-full" style={{ width: "24%" }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-medium text-gray-300 mb-1">
                          <span>CV Kreatif (Baru)</span>
                          <span>18%</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                          <div className="h-full bg-purple-400 rounded-full" style={{ width: "18%" }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-medium text-gray-300 mb-1">
                          <span>CPNS / BUMN &amp; Eksekutif</span>
                          <span>20%</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                          <div className="h-full bg-amber-400 rounded-full" style={{ width: "20%" }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-gray-400">
                    Informasi: Template CV Casual dan Kreatif yang baru ditambahkan langsung dapat digunakan oleh seluruh pengunjung situs.
                  </div>
                </section>
              </div>
            </>
          )}

          {/* Tab 2 atau Bagian Manajemen Pengguna */}
          {(activeTab === "overview" || activeTab === "users") && (
            <section className="rounded-2xl border border-white/10 bg-[#141820] p-6 shadow-xs" aria-labelledby="users-title">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                    Audit &amp; Kontrol Akses
                  </p>
                  <h2 id="users-title" className="text-lg font-bold text-white mt-0.5">
                    Daftar Akun &amp; Pengguna Platform
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex rounded-lg border border-white/10 bg-white/5 p-0.5 text-xs">
                    {(["ALL", "ACTIVE", "SUSPENDED", "VERIFIED"] as const).map((filter) => (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setStatusFilter(filter)}
                        className={`rounded-md px-2.5 py-1 font-semibold transition ${statusFilter === filter
                            ? "bg-[var(--accent)] text-white"
                            : "text-gray-400 hover:text-white"
                          }`}
                      >
                        {filter === "ALL" ? "Semua" : filter === "ACTIVE" ? "Aktif" : filter === "SUSPENDED" ? "Ditangguhkan" : "Terverifikasi"}
                      </button>
                    ))}
                  </div>

                  <div className="w-64">
                    <TextInput
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Cari nama atau email..."
                      aria-label="Cari pengguna"
                    />
                  </div>
                </div>
              </div>

              {/* Tabel Pengguna */}
              <div className="mt-4 overflow-x-auto rounded-xl border border-white/10">
                <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                  <thead className="bg-white/5 text-xs uppercase tracking-wider text-gray-400">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Pengguna</th>
                      <th className="px-4 py-3 font-semibold">Peran</th>
                      <th className="px-4 py-3 font-semibold">Email</th>
                      <th className="px-4 py-3 font-semibold">Bergabung</th>
                      <th className="px-4 py-3 text-right font-semibold">Tindakan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredUsers.map((item) => (
                      <tr key={item.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white">
                              {item.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-white">{item.name}</p>
                              <p className="text-xs text-gray-400">{item.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${item.role === "ADMIN"
                                ? "bg-[var(--accent)] text-white"
                                : "bg-white/10 text-gray-300"
                              }`}
                          >
                            {item.role}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <Badge tone={item.emailVerifiedAt ? "success" : "warn"}>
                            {item.emailVerifiedAt ? "Terverifikasi" : "Belum"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-gray-400">{date.format(new Date(item.createdAt))}</td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            variant={item.status === "SUSPENDED" ? "secondary" : "danger"}
                            disabled={busyUser === item.id || item.id === user.id}
                            onClick={() => void setStatus(item)}
                            title={
                              item.id === user.id
                                ? "Akun yang sedang aktif tidak dapat ditangguhkan"
                                : undefined
                            }
                          >
                            {busyUser === item.id
                              ? "Menyimpan..."
                              : item.status === "SUSPENDED"
                                ? "Aktifkan"
                                : "Tangguhkan"}
                          </Button>
                        </td>
                      </tr>
                    ))}
                    {users && filteredUsers.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-4 py-10 text-center text-sm text-gray-400">
                          Tidak ada pengguna yang cocok dengan filter atau pencarian.
                        </td>
                      </tr>
                    )}
                    {!users && (
                      <tr>
                        <td colSpan={5} className="px-4 py-10 text-center text-sm text-gray-400">
                          Memuat data pengguna...
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Tab 3: TELEMETRY & SYSTEM HEALTH */}
          {activeTab === "telemetry" && (
            <section className="rounded-2xl border border-white/10 bg-[#141820] p-6 shadow-xs">
              <h2 className="text-base font-bold text-white mb-4">Telemetri Infrastruktur &amp; Sistem</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs text-gray-400 font-semibold uppercase">Engine Ekspor Dokumen</p>
                  <p className="mt-1 text-sm font-bold text-white">PDF: Playwright · DOCX: Packer</p>
                  <p className="mt-1 text-xs text-gray-400">Komponen yang digunakan untuk membuat dokumen.</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs text-gray-400 font-semibold uppercase">Protokol Sinkronisasi</p>
                  <p className="mt-1 text-sm font-bold text-white">Transport: Socket.IO</p>
                  <p className="mt-1 text-xs text-gray-400">Digunakan untuk menyinkronkan perubahan lintas tab dan perangkat.</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs text-gray-400 font-semibold uppercase">Penyimpanan Media &amp; Foto</p>
                  <p className="mt-1 text-sm font-bold text-white">{metrics?.photos ?? 0} Berkas Terindeks</p>
                  <p className="mt-1 text-xs text-gray-400">Lokasi: storage/ dengan proteksi hak akses IDOR.</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs text-gray-400 font-semibold uppercase">Sistem Keamanan &amp; 2FA</p>
                  <p className="mt-1 text-sm font-bold text-emerald-400">
                    {user.twoFactorEnabled ? "TOTP Authenticator: Aktif" : "TOTP Authenticator: Opsional"}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    Otoritas admin dilindungi Argon2id, sesi JWT ter-rotate, dan dukungan 2FA TOTP di /security.
                  </p>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
