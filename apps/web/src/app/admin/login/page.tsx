"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { ApiError } from "@/lib/api";
import { Alert, Button, Field, TextInput } from "@skuy-cv/ui";
import { useI18n } from "@/lib/i18n";

export default function AdminLoginPage() {
  const { user, login, loading: authLoading } = useAuth();
  const { t, lang } = useI18n();
  const router = useRouter();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [twoFactorRequired, setTwoFactorRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "Login Administrator | Skuy_CV Admin";
  }, []);

  useEffect(() => {
    if (!authLoading && user) {
      if (user.role === "ADMIN") {
        router.replace("/admin");
      }
    }
  }, [authLoading, user, router]);

  const submit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(identifier.trim(), password, {
        portal: "admin",
        ...(twoFactorCode ? { twoFactorCode } : {}),
      });
      router.replace("/admin");
    } catch (err) {
      if (err instanceof ApiError && err.code === "TWO_FACTOR_REQUIRED") {
        setTwoFactorRequired(true);
        setError(lang === "en" ? "Enter the 2FA code from your authenticator app." : "Masukkan kode 2FA dari aplikasi autentikator Anda.");
      } else if (err instanceof ApiError && err.code === "PORTAL_ROLE_MISMATCH") {
        setError(lang === "en" ? "This account is not an administrator. Use the visitor login portal." : "Akun ini bukan administrator. Gunakan portal login pengunjung.");
      } else {
        setError(
          err instanceof Error
            ? err.message
            : lang === "en"
            ? "Failed to authenticate administrator"
            : "Gagal masuk sebagai administrator. Periksa kembali username dan kata sandi."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0c0e12] px-4 py-12 text-white selection:bg-[var(--accent)] selection:text-black">
      {/* Background ambient glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent)]/10 blur-[120px]" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Top brand header */}
        <div className="mb-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 backdrop-blur-md hover:bg-white/10 transition"
          >
            <Image
              src="/logo-mark.svg"
              alt="Skuy CV"
              width={28}
              height={28}
              className="h-7 w-7 object-contain"
            />
            <span className="font-bold tracking-tight text-sm">
              <span className="text-[#0B55B7]">Skuy</span>
              <span className="text-[#B78308]">_Cv</span>
            </span>
            <span className="rounded-md bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
              Admin Portal
            </span>
          </Link>
        </div>

        {/* Card */}
        <div className="rounded-3xl border border-white/10 bg-[#141820]/90 p-8 shadow-2xl backdrop-blur-xl sm:p-10">
          <div className="mb-6">
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-white">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </span>
              <span className="font-mono text-xs uppercase tracking-widest text-gray-400">
                Pusat Kendali Sistem
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Login Administrator
            </h1>
            <p className="mt-1.5 text-xs text-gray-400 leading-relaxed">
              Portal khusus otorisasi pengelola untuk mengakses pemantauan metrik, telemetri, dan manajemen pengguna platform.
            </p>
          </div>

          {error ? (
            <div className="mb-5">
              <Alert tone="error">{error}</Alert>
            </div>
          ) : null}

          <form onSubmit={submit} className="flex flex-col gap-4.5" noValidate>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-gray-300">
                Username / Email Admin
              </label>
              <TextInput
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                maxLength={160}
                placeholder="garpit"
                className="!bg-[#0c0e12] !border-white/15 !text-white placeholder:text-gray-600 focus:!border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-gray-300">
                Kata Sandi Admin
              </label>
              <TextInput
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                maxLength={200}
                placeholder="••••••••"
                className="!bg-[#0c0e12] !border-white/15 !text-white placeholder:text-gray-600 focus:!border-[var(--accent)]"
              />
            </div>

            {twoFactorRequired ? (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-300">
                  Kode 2FA atau kode cadangan
                </label>
                <TextInput
                  type="text"
                  autoComplete="one-time-code"
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                  required
                  maxLength={32}
                  placeholder="000000"
                  className="!bg-[#0c0e12] !border-white/15 !text-white placeholder:text-gray-600 focus:!border-[var(--accent)]"
                />
              </div>
            ) : null}

            <Button
              type="submit"
              loading={loading}
              className="mt-2 w-full !rounded-xl !bg-[var(--accent)] !text-white !font-bold hover:!bg-[var(--accent-hover)] active:scale-[0.98] transition shadow-md"
            >
              Masuk ke Pusat Kendali →
            </Button>
          </form>
        </div>

        {/* Link kembali ke beranda utama tanpa menyatukan flow login */}
        <div className="mt-6 flex flex-col gap-2 text-center text-xs text-gray-400">
          <Link
            href="/login"
            className="font-medium text-gray-300 hover:text-white hover:underline"
          >
            Masuk sebagai pengunjung →
          </Link>
          <Link
            href="/"
            className="font-medium text-gray-300 hover:text-white hover:underline"
          >
            ← Kembali ke Beranda Utama
          </Link>
        </div>
      </div>
    </div>
  );
}

