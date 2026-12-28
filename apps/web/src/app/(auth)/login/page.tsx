"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { ApiError } from "@/lib/api";
import { SocialAuthOptions } from "@/components/auth/SocialAuthOptions";
import { Alert, Button, Field, TextInput } from "@skuy-cv/ui";
import { useI18n } from "@/lib/i18n";

function LoginForm() {
  const { login, user, loading: authLoading } = useAuth();
  const { t, lang } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");
  const safeRedirect = redirect && redirect.startsWith("/") && !redirect.startsWith("/admin") ? redirect : null;

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [twoFactorRequired, setTwoFactorRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = lang === "en" ? "Sign In | Skuy_CV" : "Masuk | Skuy_CV";
  }, [lang]);

  useEffect(() => {
    if (!authLoading && user?.role === "ADMIN") router.replace("/admin");
  }, [authLoading, user, router]);

  const submit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(identifier.trim(), password, {
        portal: "user",
        ...(twoFactorCode ? { twoFactorCode } : {}),
      });
      router.push(safeRedirect ?? "/dashboard");
    } catch (err) {
      if (err instanceof ApiError && err.code === "TWO_FACTOR_REQUIRED") {
        setTwoFactorRequired(true);
        setError(lang === "en" ? "Enter the 2FA code from your authenticator app." : "Masukkan kode 2FA dari aplikasi autentikator Anda.");
      } else if (err instanceof ApiError && err.code === "PORTAL_ROLE_MISMATCH") {
        setError(lang === "en" ? "Administrator accounts must use the Admin Portal." : "Akun administrator harus masuk melalui Portal Admin.");
      } else {
        setError(err instanceof Error ? err.message : lang === "en" ? "Sign in failed" : "Gagal masuk");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div>
          <p className="eyebrow mb-3 text-xs">Skuy_CV · {t("login")}</p>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
            {t("loginTitle")}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--muted)]">
            {safeRedirect
              ? lang === "en"
                ? "Sign in to start building and saving your CV."
                : "Masuk terlebih dahulu untuk mulai membuat dan menyimpan CV."
              : t("loginDesc")}
          </p>
        </div>

        {error ? <Alert tone="error">{error}</Alert> : null}

        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
          <Field label={t("identifierLabel")} required>
            <TextInput
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              maxLength={160}
              placeholder="nama@email.com"
            />
          </Field>
          <Field label={t("passwordLabel")} required>
            <TextInput
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              maxLength={200}
              placeholder="••••••••"
            />
          </Field>
          {twoFactorRequired ? (
            <Field label={lang === "en" ? "2FA or backup code" : "Kode 2FA atau kode cadangan"} required>
              <TextInput
                type="text"
                autoComplete="one-time-code"
                value={twoFactorCode}
                onChange={(e) => setTwoFactorCode(e.target.value)}
                required
                maxLength={32}
                placeholder="000000"
              />
            </Field>
          ) : null}
          <Button type="submit" loading={loading} className="mt-1 w-full">
            {t("submitLogin")}
          </Button>
        </form>

        <SocialAuthOptions />

        <div className="flex justify-between text-sm">
          <Link
            href="/forgot-password"
            className="text-[var(--accent-ink)] hover:underline"
          >
            {t("forgotPasswordLink")}
          </Link>
          <Link
            href={safeRedirect ? `/register?redirect=${encodeURIComponent(safeRedirect)}` : "/register"}
            className="text-[var(--accent-ink)] hover:underline"
          >
            {t("noAccountLink")}
          </Link>
        </div>
        <p className="text-center text-sm">
          <Link href="/admin/login" className="text-[var(--accent-ink)] hover:underline">
            {lang === "en" ? "Administrator login" : "Masuk sebagai administrator"}
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <span className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent-ink)] border-t-transparent" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
