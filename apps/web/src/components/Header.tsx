"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

// Navigasi untuk Pengunjung (Guest / Belum Login)
const guestNavLinks = [
  { label: "Template", href: "/#template" },
  { label: "Cara Kerja", href: "/#principles-title" },
  { label: "FAQ", href: "/#faq-title" },
  { label: "Bantuan", href: "/help" },
];

// Navigasi untuk Pengguna yang sudah Login
const userNavLinks = [
  { label: "CV Saya", href: "/dashboard" },
  { label: "Pelacak Lamaran", href: "/tracker" },
  { label: "Template", href: "/#template" },
  { label: "Bantuan", href: "/help" },
];

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  return (
    <button
      type="button"
      aria-label={dark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
      onClick={() => {
        const next = !dark;
        setDark(next);
        document.documentElement.classList.toggle("dark", next);
        try {
          localStorage.setItem("skuy-theme", next ? "dark" : "light");
        } catch {
          /* abaikan */
        }
      }}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--foreground)] transition-colors hover:bg-[var(--surface-2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
    >
      <svg
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {dark ? (
          <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z" />
        ) : (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />
          </>
        )}
      </svg>
    </button>
  );
}

export function Header() {
  const { user, loading, logout } = useAuth();
  const { lang, setLang, toggleLang, t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", menuOpen);
    window.dispatchEvent(new CustomEvent("skuy-menu-toggle", { detail: menuOpen }));
    return () => {
      document.documentElement.classList.remove("menu-open");
      window.dispatchEvent(new CustomEvent("skuy-menu-toggle", { detail: false }));
    };
  }, [menuOpen]);

  const closeMenu = (): void => setMenuOpen(false);

  // Navigasi responsif bilingual — tautan sekunder disederhanakan pada layar desktop menengah
  const guestLinks = [
    { label: t("template"), href: "/#template", secondary: false },
    { label: t("howItWorks"), href: "/#bento-features", secondary: false },
    { label: t("faq"), href: "/#faq", secondary: true },
    { label: t("help"), href: "/help", secondary: true },
  ];

  const userLinks = [
    { label: t("myCv"), href: "/dashboard", secondary: false },
    { label: t("tracker"), href: "/tracker", secondary: false },
    { label: t("template"), href: "/#template", secondary: true },
    { label: t("help"), href: "/help", secondary: true },
  ];

  const activeLinks = user ? userLinks : guestLinks;

  return (
    <>
      <header className="editorial-header print:hidden" aria-label="Header situs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Sisi Kiri: Logo Asli Skuy CV (Transparan, tanpa background plate) */}
          <div className="flex items-center gap-3">
            <Link
              href={user ? "/dashboard" : "/"}
              className="group flex items-center gap-2.5 rounded-lg py-1 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              aria-label="Skuy_CV Beranda"
            >
              {/* Ikon logo dipasangkan dengan wordmark agar tetap terbaca di navbar. */}
              <Image
                src="/logo-mark.svg"
                alt="Skuy CV"
                width={40}
                height={40}
                priority
                className="h-9 w-9 object-contain transition-transform duration-200 group-hover:scale-105 sm:h-10 sm:w-10"
              />
              <div className="flex flex-col">
                <span className="text-base font-bold tracking-tight sm:text-lg">
                  <span className="text-[#0B55B7]">Skuy</span>
                  <span className="text-[#B78308]">_Cv</span>
                </span>
                <span className="hidden text-[10px] font-medium uppercase tracking-wider text-[var(--muted)] sm:inline">
                  {t("subtitle")}
                </span>
              </div>
            </Link>
          </div>

          {/* Sisi Tengah: Navigasi Desktop Modern */}
          <nav className="desktop-nav-modern" aria-label="Navigasi utama">
            {activeLinks.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${item.secondary ? "nav-secondary-link " : ""}rounded-full px-3.5 py-1.5 text-xs font-medium transition-all lg:text-sm ${isActive
                    ? "bg-[var(--surface-2)] font-semibold text-[var(--foreground)] shadow-xs"
                    : "text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
                    }`}
                >
                  {item.label}
                </Link>
              );
            })}

            {/* Menu Admin Khusus jika user memiliki role ADMIN */}
            {user && user.role === "ADMIN" && (
              <Link
                href="/admin"
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all lg:text-sm ${pathname === "/admin"
                  ? "bg-[var(--surface-2)] font-semibold text-[var(--foreground)] shadow-xs"
                  : "text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
                  }`}
              >
                <span>{t("admin")}</span>
                <span className="rounded-full bg-[var(--accent)] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                  Admin
                </span>
              </Link>
            )}
          </nav>

          {/* Sisi Kanan: Aksi & Profil Pengguna */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Functional Interactive Language Switcher (Segmented ID | EN) */}
            <div className="inline-flex items-center rounded-full border border-[var(--line)] bg-[var(--surface)] p-0.5 text-xs font-semibold shadow-xs">
              <button
                type="button"
                onClick={() => setLang("id")}
                aria-pressed={lang === "id"}
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold transition-all cursor-pointer ${lang === "id"
                  ? "bg-[var(--accent-ink)] text-white shadow-xs"
                  : "text-[var(--muted)] hover:text-[var(--foreground)]"
                  }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLang("en")}
                aria-pressed={lang === "en"}
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold transition-all cursor-pointer ${lang === "en"
                  ? "bg-[var(--accent-ink)] text-white shadow-xs"
                  : "text-[var(--muted)] hover:text-[var(--foreground)]"
                  }`}
              >
                EN
              </button>
            </div>

            <ThemeToggle />

            {loading ? (
              <div className="h-8 w-20 animate-pulse rounded-full bg-[var(--surface)]" />
            ) : user ? (
              /* Aksi saat Pengguna Sudah Login (Dashboard User) */
              <div className="flex items-center gap-2">
                <Link
                  href="/buat"
                  className="hidden items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[var(--accent-hover)] active:scale-[0.98] sm:inline-flex"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    aria-hidden="true"
                  >
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  <span>{t("newCv")}</span>
                </Link>

                <div className="flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] py-1 pl-1.5 pr-2">
                  <Link
                    href="/dashboard"
                    className="flex items-center gap-2 transition-opacity hover:opacity-80"
                    title={`Dashboard — ${user.name} (${user.email})`}
                  >
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--foreground)] text-[11px] font-bold text-[var(--background)]">
                      {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                    </div>
                    <span className="hidden max-w-[100px] truncate text-xs font-medium text-[var(--foreground)] md:inline">
                      {user.name.split(" ")[0]}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => void logout()}
                    className="rounded-full p-1 text-[var(--muted)] transition-colors hover:bg-red-500/10 hover:text-red-500"
                    title="Keluar (Logout)"
                    aria-label="Keluar dari akun"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                  </button>
                </div>
              </div>
            ) : (
              /* Aksi saat Pengunjung Belum Login */
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Link
                  href="/login"
                  className="rounded-full px-3 py-1.5 text-xs font-medium text-[var(--foreground)] transition-colors hover:text-[var(--accent-ink)] sm:text-sm"
                >
                  {t("login")}
                </Link>
                <Link
                  href="/buat"
                  className="inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[var(--accent-hover)] active:scale-[0.98] sm:px-4 sm:py-2 sm:text-sm"
                >
                  {t("createCv")}
                </Link>
              </div>
            )}

            {/* Tombol Hamburger Mobile */}
            <button
              type="button"
              className="rounded-lg p-2 text-[var(--foreground)] transition-colors hover:bg-[var(--surface)] md:hidden"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {menuOpen ? (
                  <>
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </>
                ) : (
                  <>
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Overlay Menu untuk Mobile — Hanya dirender jika menuOpen aktif */}
      {menuOpen && (
        <div
          id="site-menu"
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#0a0a0a] text-white p-6 sm:p-10 md:hidden overflow-y-auto animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi mobile"
        >
          <div className="flex flex-col h-full justify-between">
            {/* Header Mobile Menu */}
            <div className="editorial-menu-top flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {/* Ikon logo dipasangkan dengan wordmark agar tetap terbaca di menu mobile. */}
                <Image
                  src="/logo-mark.svg"
                  alt="Skuy CV"
                  width={36}
                  height={36}
                  className="h-8 w-8 object-contain"
                />
                <span className="text-sm font-bold tracking-tight">
                  <span className="text-[#0B55B7]">Skuy</span>
                  <span className="text-[#B78308]">_Cv</span>
                </span>
              </div>
              <button
                type="button"
                onClick={closeMenu}
                aria-label="Tutup menu"
                className="flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1 text-xs uppercase tracking-wider text-white transition-colors hover:border-white/40"
              >
                Tutup <span aria-hidden="true">×</span>
              </button>
            </div>

            {/* Info Akun jika Pengguna Login di Mobile Drawer */}
            {user && (
              <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-white">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent)] font-bold text-white">
                    {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold">{user.name}</span>
                    <span className="text-xs text-white/60">{user.email}</span>
                  </div>
                  {user.role === "ADMIN" && (
                    <span className="ml-auto rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      Admin
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Link Navigasi Mobile (Disesuaikan Pengunjung vs User Login) */}
            <nav className="editorial-menu-nav my-auto py-6" aria-label="Menu lengkap">
              {activeLinks.map((item, index) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  style={{ transitionDelay: `${120 + index * 50}ms` }}
                  className="flex items-center gap-3 py-2 text-2xl font-light text-white hover:text-[var(--accent)] transition-colors"
                >
                  <span className="text-xs font-mono text-white/40">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{item.label}</span>
                </Link>
              ))}

              {user && user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  onClick={closeMenu}
                  style={{ transitionDelay: `${120 + (activeLinks.length + 1) * 50}ms` }}
                  className="flex items-center gap-3 py-2 text-2xl font-light text-[var(--accent)] transition-colors"
                >
                  <span className="text-xs font-mono text-white/40">
                    {String(activeLinks.length + 1).padStart(2, "0")}
                  </span>
                  <span>{t("admin")} (Admin)</span>
                </Link>
              )}
            </nav>

            {/* Footer Mobile Menu */}
            <div className="editorial-menu-bottom mt-auto border-t border-white/10 pt-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                {user ? (
                  <div className="flex items-center gap-3">
                    <Link
                      href="/dashboard"
                      onClick={closeMenu}
                      className="rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white"
                    >
                      {t("dashboard")}
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        closeMenu();
                        void logout();
                      }}
                      className="text-xs uppercase tracking-wider text-red-400 hover:text-red-300"
                    >
                      {t("logout")}
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <Link
                      href="/login"
                      onClick={closeMenu}
                      className="rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-white hover:bg-white/10"
                    >
                      {t("login")}
                    </Link>
                    <Link
                      href="/buat"
                      onClick={closeMenu}
                      className="rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white"
                    >
                      {t("createNow")}
                    </Link>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <div className="inline-flex items-center rounded-full border border-white/20 bg-white/10 p-0.5 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setLang("id")}
                      className={`rounded-full px-3 py-1 transition-all cursor-pointer ${lang === "id" ? "bg-white text-black font-bold shadow-xs" : "text-white/70 hover:text-white"
                        }`}
                    >
                      ID
                    </button>
                    <button
                      type="button"
                      onClick={() => setLang("en")}
                      className={`rounded-full px-3 py-1 transition-all cursor-pointer ${lang === "en" ? "bg-white text-black font-bold shadow-xs" : "text-white/70 hover:text-white"
                        }`}
                    >
                      EN
                    </button>
                  </div>
                  <span className="text-xs font-bold">
                    <span className="text-[#0B55B7]">Skuy</span>
                    <span className="text-[#B78308]">_Cv</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
