"use client";

import { usePathname } from "next/navigation";
import { type ReactNode } from "react";
import { Header } from "./Header";
import { useI18n } from "@/lib/i18n";

export function SiteFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { t, lang } = useI18n();
  const isAdmin = pathname.startsWith("/admin");

  // Jika di halaman admin, jangan campurkan dengan header dan footer pengunjung!
  if (isAdmin) {
    return <main id="main">{children}</main>;
  }

  return (
    <>
      <Header />
      <main id="main">{children}</main>

      {/* Minimalist White Footer — Kontras tegas di atas latar krem gading */}
      <footer className="site-footer print:hidden">
        <div className="editorial-container site-footer-inner">
          <div className="flex flex-col gap-3 max-w-lg">
            <div className="inline-flex items-center gap-2.5 w-fit">
              <img
                src="/logo-mark.svg"
                alt="Skuy CV"
                className="h-8 w-8 object-contain"
                width={40}
                height={40}
              />
              <span className="text-sm font-bold tracking-tight">
                <span className="text-[#0B55B7]">Skuy</span>
                <span className="text-[#B78308]">_Cv</span>
              </span>
              <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--accent)] border border-red-200 dark:bg-red-950/40 dark:border-red-900">
                ATS · Kreatif · BUMN
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--muted)]">
              {lang === "en"
                ? "Platform Terms & Access: Free core CV builder, instant PDF/DOCX/TXT export with zero watermarks, encrypted data storage (Argon2id + AES-256-GCM), and private links controlled solely by you."
                : "Ketentuan Layanan & Keamanan: Pembuatan CV inti 100% gratis, ekspor PDF/DOCX/TXT bebas watermark, enkripsi data privat (Argon2id + AES-256-GCM), serta kontrol penuh tautan publik oleh pengguna."}
            </p>
            <span className="site-footer-copy">
              {t("footerCopy")}
            </span>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-4">
            <nav aria-label="Tautan footer">
              <ul className="site-footer-nav">
                <li><a href="/help">{t("footerHelp")}</a></li>
                <li><a href="/privacy">{t("footerPrivacy")}</a></li>
                <li><a href="/terms">{t("footerTerms")}</a></li>
                <li><a href="/security">{t("footerSecurity")}</a></li>
              </ul>
            </nav>
            <p className="text-[11px] font-mono text-[var(--muted)]">
              {lang === "en" ? "No credit card required · Zero hidden fees" : "Tanpa kartu kredit · Tanpa biaya tersembunyi"}
            </p>
          </div>
        </div>
        <div className="site-footer-wordmark" aria-hidden="true">SKUY CV</div>
      </footer>
    </>
  );
}
