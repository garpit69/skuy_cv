"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Alert, Badge, Button, Field, TextInput } from "@skuy-cv/ui";
import { PasswordStrength } from "@/components/auth/PasswordStrength";
import { SocialAuthOptions } from "@/components/auth/SocialAuthOptions";
import { useI18n } from "@/lib/i18n";

type Availability = "unknown" | "checking" | "available" | "taken" | "invalid";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");
  const safeRedirect = redirect && redirect.startsWith("/") && !redirect.startsWith("/admin") ? redirect : null;

  const { login } = useAuth();
  const { t, lang } = useI18n();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [emailState, setEmailState] = useState<Availability>("unknown");
  const [usernameState, setUsernameState] = useState<Availability>("unknown");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    document.title = lang === "en" ? "Register | Skuy_CV" : "Daftar | Skuy_CV";
  }, [lang]);

  const checkAvailability = useCallback(
    async (field: "email" | "username", value: string): Promise<void> => {
      const setState = field === "email" ? setEmailState : setUsernameState;
      if (field === "email" && !/^\S+@\S+\.\S+$/.test(value)) {
        setState(value ? "invalid" : "unknown");
        return;
      }
      if (field === "username" && !/^[a-z0-9_]{3,30}$/.test(value)) {
        setState(value ? "invalid" : "unknown");
        return;
      }
      if (!value) {
        setState("unknown");
        return;
      }
      setState("checking");
      try {
        const data = await api<{ available: boolean }>(
          `/auth/check?${field}=${encodeURIComponent(value)}`,
        );
        setState(data.available ? "available" : "taken");
      } catch {
        setState("unknown");
      }
    },
    [],
  );

  useEffect(() => {
    const value = email.trim().toLowerCase();
    const timer = setTimeout(() => void checkAvailability("email", value), 500);
    return () => clearTimeout(timer);
  }, [email, checkAvailability]);

  useEffect(() => {
    const value = username.trim().toLowerCase();
    const timer = setTimeout(() => void checkAvailability("username", value), 500);
    return () => clearTimeout(timer);
  }, [username, checkAvailability]);

  const submit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setError(null);
    if (emailState === "taken" || usernameState === "taken" || emailState === "invalid" || usernameState === "invalid") {
      setError(lang === "en" ? "Please check your email/username." : "Periksa kembali email/username Anda.");
      return;
    }
    setLoading(true);
    abortRef.current?.abort();
    try {
      await api(
        "/auth/register",
        {
          method: "POST",
          body: JSON.stringify({
            name,
            email: email.trim().toLowerCase(),
            username: username.trim().toLowerCase() || undefined,
            password,
          }),
        },
        { skipAuth: true },
      );
      await login(email.trim().toLowerCase(), password);
      router.push(safeRedirect ? `/verify?redirect=${encodeURIComponent(safeRedirect)}` : "/verify");
    } catch (err) {
      setError(err instanceof Error ? err.message : lang === "en" ? "Registration failed" : "Gagal mendaftar");
    } finally {
      setLoading(false);
    }
  };

  const availabilityBadge = (state: Availability, takenLabel: string): React.ReactNode => {
    if (state === "checking") return <Badge>{t("checkingBadge")}</Badge>;
    if (state === "available") return <Badge tone="success">{t("availableBadge")}</Badge>;
    if (state === "taken") return <Badge tone="warn">{takenLabel}</Badge>;
    if (state === "invalid") return <Badge tone="warn">{t("invalidFormatBadge")}</Badge>;
    return null;
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div>
          <p className="eyebrow mb-3 text-xs">Skuy_CV · {t("createCv")}</p>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
            {t("registerTitle")}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--muted)]">
            {t("registerDesc")}
          </p>
        </div>
        {error ? <Alert tone="error">{error}</Alert> : null}
        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
          <Field label={t("fullNameLabel")} required>
            <TextInput
              value={name}
              autoComplete="name"
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={120}
              placeholder="cth: Rizky Pratama"
            />
          </Field>
          <Field label={t("emailLabel")} required hint={emailState === "unknown" ? (lang === "en" ? "Used for verification & password reset." : "Digunakan untuk verifikasi & reset sandi.") : undefined}>
            <div className="flex items-center gap-2">
              <TextInput
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                maxLength={160}
                placeholder="nama@email.com"
              />
              {availabilityBadge(emailState, t("emailTakenBadge"))}
            </div>
          </Field>
          <Field label={t("usernameLabel")} hint={t("usernameHint")}>
            <div className="flex items-center gap-2">
              <TextInput
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                maxLength={30}
                placeholder="rizky_p"
              />
              {availabilityBadge(usernameState, t("usernameTakenBadge"))}
            </div>
          </Field>
          <Field label={t("passwordLabel")} required hint={t("passwordHint")}>
            <TextInput
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={10}
              maxLength={200}
            />
            <PasswordStrength password={password} />
          </Field>
          <Button
            type="submit"
            loading={loading}
            className="mt-1 w-full"
            disabled={emailState === "taken" || usernameState === "taken"}
          >
            {t("submitRegister")}
          </Button>
        </form>
        <SocialAuthOptions />
        <p className="text-sm text-[var(--muted)]">
          {t("hasAccountLink")}{" "}
          <Link
            href={safeRedirect ? `/login?redirect=${encodeURIComponent(safeRedirect)}` : "/login"}
            className="text-[var(--accent-ink)] hover:underline"
          >
            {t("login")}
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <span className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent-ink)] border-t-transparent" />
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
