"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { Alert, Button, Field, TextInput } from "@skuy-cv/ui";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api(
        "/auth/password/forgot",
        { method: "POST", body: JSON.stringify({ email: email.trim().toLowerCase() }) },
        { skipAuth: true },
      );
    } catch {
      // tetap tampilkan pesan generik — cegah enumerasi akun
    } finally {
      setSent(true);
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div>
          <p className="eyebrow mb-3 text-xs">Skuy_CV · Akun</p>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
            Atur ulang kata sandi
          </h1>
          <p className="mt-1.5 text-sm text-[var(--muted)]">
            Masukkan email akun Anda. Jika terdaftar, kami kirim tautan atur ulang (berlaku 30 menit).
          </p>
        </div>

        {sent ? (
          <Alert tone="success">
            Jika email tersebut terdaftar, tautan atur ulang sudah dikirim. Periksa kotak masuk dan
            folder spam.
          </Alert>
        ) : null}
        {error ? <Alert tone="error">{error}</Alert> : null}

        {!sent ? (
          <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
            <Field label="Email" required>
              <TextInput
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                maxLength={160}
                placeholder="nama@email.com"
              />
            </Field>
            <Button type="submit" loading={loading} className="mt-1 w-full">
              Kirim tautan atur ulang →
            </Button>
          </form>
        ) : null}

        <p className="text-sm">
          <Link href="/login" className="text-[var(--accent-ink)] hover:underline">
            ← Kembali ke halaman masuk
          </Link>
        </p>
      </div>
    </div>
  );
}
