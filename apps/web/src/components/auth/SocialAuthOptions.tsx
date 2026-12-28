"use client";

import { useState } from "react";

type Provider = "Google" | "Facebook" | "Apple";

function ProviderMark({ provider }: { provider: Provider }) {
  if (provider === "Google") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5">
        <path fill="#4285F4" d="M21.6 12.23c0-.72-.06-1.42-.18-2.09H12v3.96h5.38a4.6 4.6 0 0 1-2 3.02v2.55h3.25c1.9-1.75 2.97-4.33 2.97-7.44Z" />
        <path fill="#34A853" d="M12 22c2.7 0 4.97-.9 6.63-2.43l-3.25-2.55c-.9.6-2.04.96-3.38.96-2.6 0-4.8-1.76-5.58-4.12H3.06v2.63A10 10 0 0 0 12 22Z" />
        <path fill="#FBBC05" d="M6.42 13.86A6 6 0 0 1 6.1 12c0-.64.11-1.26.32-1.86V7.51H3.06A10 10 0 0 0 2 12c0 1.62.39 3.15 1.06 4.49l3.36-2.63Z" />
        <path fill="#EA4335" d="M12 6.02c1.47 0 2.79.51 3.83 1.52l2.87-2.87C16.96 2.98 14.7 2 12 2a10 10 0 0 0-8.94 5.51l3.36 2.63C7.2 7.78 9.4 6.02 12 6.02Z" />
      </svg>
    );
  }
  if (provider === "Facebook") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5">
        <circle cx="12" cy="12" r="10" fill="#0866FF" />
        <path fill="#fff" d="M13.55 20v-7.3h2.45l.37-2.85h-2.82V8.03c0-.82.23-1.38 1.41-1.38h1.5V4.1c-.26-.04-1.16-.11-2.21-.11-2.19 0-3.69 1.33-3.69 3.77v2.1H8.08v2.84h2.48V20h2.99Z" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-current">
      <path d="M16.37 12.2c.02 2.2 1.93 2.94 1.95 2.95-.02.05-.3 1.02-.98 2.02-.59.87-1.2 1.73-2.16 1.75-.95.02-1.26-.57-2.35-.57-1.1 0-1.44.55-2.33.59-.94.04-1.66-.94-2.25-1.8-1.22-1.76-2.15-4.96-.9-7.12.62-1.07 1.72-1.75 2.92-1.77.91-.02 1.77.62 2.33.62.56 0 1.61-.77 2.72-.66.47.02 1.8.19 2.65 1.44-.07.04-1.58.92-1.6 2.55ZM14.57 6.77c.5-.6.83-1.44.74-2.27-.72.03-1.58.48-2.1 1.08-.46.53-.87 1.38-.76 2.2.8.06 1.62-.4 2.12-1.01Z" />
    </svg>
  );
}

export function SocialAuthOptions() {
  const [notice, setNotice] = useState<Provider | null>(null);

  return (
    <section className="flex flex-col gap-3" aria-label="Pilihan masuk dengan akun lain">
      <div className="flex items-center gap-3 text-xs text-[var(--muted)]" aria-hidden="true">
        <span className="h-px flex-1 bg-[var(--line)]" />
        atau lanjutkan dengan
        <span className="h-px flex-1 bg-[var(--line)]" />
      </div>
      <div className="grid grid-cols-3 gap-2">
        {(["Google", "Facebook", "Apple"] as const).map((provider) => (
          <button
            key={provider}
            type="button"
            onClick={() => setNotice(provider)}
            className="flex min-h-16 flex-col items-center justify-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--background)] px-2 py-2 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--subtle)] hover:bg-[var(--surface)] dark:bg-[var(--surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
            aria-label={`${provider}, OAuth belum dikonfigurasi`}
          >
            <ProviderMark provider={provider} />
            <span>{provider}</span>
          </button>
        ))}
      </div>
      <p className="text-center text-[11px] leading-5 text-[var(--muted)]">
        Login sosial belum terhubung. Masuk dengan email tetap tersedia.
      </p>
      {notice ? (
        <p role="status" aria-live="polite" className="text-center text-xs text-[var(--accent-ink)] font-medium">
          {notice} belum aktif. OAuth memerlukan konfigurasi server dan kredensial provider.
        </p>
      ) : null}
    </section>
  );
}
