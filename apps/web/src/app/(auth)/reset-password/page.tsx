"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Alert, Button, Field, TextInput } from "@skuy-cv/ui";
import { PasswordStrength } from "@/components/auth/PasswordStrength";

function ResetForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "Sandi baru | Skuy_CV";
  }, []);

  const submit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api(
        "/auth/password/reset",
        { method: "POST", body: JSON.stringify({ token, password }) },
        { skipAuth: true },
      );
      setDone(true);
      setTimeout(() => router.push("/login"), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Tautan tidak valid atau kedaluwarsa");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <Alert tone="error">
            Tautan tidak valid — token tidak ditemukan. Minta tautan baru dari halaman lupa sandi.
          </Alert>
          <Link href="/forgot-password" className="text-center text-sm font-medium text-[var(--accent-ink)] hover:underline">
            Minta tautan baru
          </Link>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <Alert tone="success">
            Kata sandi berhasil diubah. Semua sesi lain telah dikeluarkan. Mengalihkan ke halaman
            masuk…
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div>
          <p className="eyebrow mb-3 text-xs">Skuy_CV · Keamanan</p>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
            Buat kata sandi baru
          </h1>
          <p className="mt-1.5 text-sm text-[var(--muted)]">
            Sandi baru akan mengeluarkan semua sesi aktif di perangkat lain.
          </p>
        </div>

        {error ? <Alert tone="error">{error}</Alert> : null}

        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
          <Field label="Kata sandi baru" required hint="Minimal 10 karakter, dicek terhadap basis data kebocoran.">
            <TextInput
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={10}
              maxLength={200}
              placeholder="••••••••"
            />
            <PasswordStrength password={password} />
          </Field>
          <Button type="submit" loading={loading} className="mt-1 w-full" disabled={password.length < 10}>
            Simpan kata sandi baru →
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[40vh] items-center justify-center">
        <span className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent-ink)] border-t-transparent" />
      </div>
    }>
      <ResetForm />
    </Suspense>
  );
}
