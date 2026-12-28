"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { Alert, Button, Field, TextInput } from "@skuy-cv/ui";
import { useI18n } from "@/lib/i18n";

function VerifyInner() {
  const { user, loading, refreshUser } = useAuth();
  const { lang } = useI18n();
  const isEn = lang === "en";
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");
  const safeRedirect = redirect && redirect.startsWith("/") && !redirect.startsWith("/admin") ? redirect : null;

  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resent, setResent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const redirected = useRef(false);

  useEffect(() => {
    document.title = isEn ? "Verify email | Skuy_CV" : "Verifikasi email | Skuy_CV";
  }, [isEn]);

  useEffect(() => {
    if (!loading && !user && !redirected.current) {
      redirected.current = true;
      router.replace("/login");
    }
    if (!loading && user?.emailVerified && !redirected.current) {
      redirected.current = true;
      router.replace(safeRedirect ?? "/dashboard");
    }
  }, [loading, user, router, safeRedirect]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const submit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code)) {
      setError(isEn ? "Enter the 6-digit code from your email." : "Masukkan 6 digit kode dari email Anda.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api("/auth/otp/confirm", { method: "POST", body: JSON.stringify({ code }) });
      await refreshUser();
      router.push(safeRedirect ?? "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : isEn ? "Invalid or expired code" : "Kode salah atau kedaluwarsa");
    } finally {
      setBusy(false);
    }
  };

  const resend = async (): Promise<void> => {
    setBusy(true);
    setError(null);
    try {
      await api("/auth/otp/request", { method: "POST" });
      setResent(true);
      setCooldown(60);
    } catch (err) {
      setError(err instanceof Error ? err.message : isEn ? "Failed to resend code" : "Gagal mengirim ulang kode");
    } finally {
      setBusy(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <span className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent-ink)] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div>
          <p className="eyebrow mb-3 text-xs">Skuy_CV · {isEn ? "Verification" : "Verifikasi"}</p>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
            {isEn ? "Verify your email" : "Verifikasi email Anda"}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--muted)]">
            {isEn ? "We sent a 6-digit code to " : "Kami mengirim kode 6 digit ke "}
            <strong className="text-[var(--ink)]">{user.email}</strong>.{" "}
            {isEn ? "Valid for 10 minutes." : "Berlaku 10 menit."}
          </p>
        </div>

        {error ? <Alert tone="error">{error}</Alert> : null}
        {resent ? (
          <Alert tone="success">
            {isEn ? "A new code has been sent. Check your inbox." : "Kode baru telah dikirim. Periksa kotak masuk Anda."}
          </Alert>
        ) : null}

        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
          <Field label={isEn ? "Verification code (OTP)" : "Kode verifikasi (OTP)"} required>
            <TextInput
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="\d{6}"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              required
              className="text-center text-3xl font-bold tracking-[0.4em] py-3"
              placeholder="••••••"
            />
          </Field>
          <Button type="submit" loading={busy} className="mt-1 w-full" disabled={code.length !== 6}>
            {isEn ? "Verify now →" : "Verifikasi sekarang →"}
          </Button>
        </form>

        <div className="flex items-center justify-between text-sm pt-2 border-t border-[var(--line)]">
          <span className="text-[var(--muted)]">
            {isEn ? "Didn't receive a code?" : "Tidak menerima kode?"}
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              disabled={cooldown > 0 || busy}
              onClick={() => void resend()}
              className="text-[var(--accent-ink)] font-medium hover:underline disabled:opacity-50"
            >
              {cooldown > 0
                ? `${isEn ? "Resend" : "Kirim ulang"} (${cooldown}s)`
                : isEn
                ? "Resend code"
                : "Kirim ulang kode"}
            </button>
            <button
              type="button"
              onClick={() => router.push(safeRedirect ?? "/dashboard")}
              className="text-[var(--muted)] hover:text-[var(--ink)] hover:underline"
            >
              {isEn ? "Skip for now →" : "Lewati dulu →"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <span className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent-ink)] border-t-transparent" />
        </div>
      }
    >
      <VerifyInner />
    </Suspense>
  );
}
