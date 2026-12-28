"use client";

import { useEffect, useState } from "react";
import { assessPassword, checkPasswordBreached } from "@skuy-cv/shared";

const BAR_COLORS = ["bg-red-500", "bg-orange-500", "bg-amber-500", "bg-sky-500", "bg-[var(--accent-ink)]"];

export function PasswordStrength({ password }: { password: string }) {
  const [breached, setBreached] = useState<boolean | null>(null);
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebounced(password), 700);
    return () => clearTimeout(t);
  }, [password]);

  useEffect(() => {
    if (debounced.length < 10) {
      setBreached(null);
      return;
    }
    let cancelled = false;
    void checkPasswordBreached(debounced).then((r) => {
      if (!cancelled) setBreached(r.pwned);
    });
    return () => {
      cancelled = true;
    };
  }, [debounced]);

  const assessment = assessPassword(password);
  const colors = ["bg-gray-200 dark:bg-gray-600", "bg-gray-200 dark:bg-gray-600", "bg-gray-200 dark:bg-gray-600", "bg-gray-200 dark:bg-gray-600"];

  return (
    <div aria-live="polite" className="mt-2">
      <div className="flex gap-1" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full ${
              i < assessment.score ? BAR_COLORS[assessment.score] : colors[i]
            }`}
          />
        ))}
      </div>
      <div className="mt-1 flex flex-wrap gap-x-3 text-xs">
        <span className="font-medium text-gray-700 dark:text-gray-300">{assessment.label}</span>
        {!assessment.lengthOk ? (
          <span className="text-gray-500 dark:text-gray-400">minimal 10 karakter</span>
        ) : null}
        {!assessment.varietyOk ? (
          <span className="text-gray-500 dark:text-gray-400">campur huruf besar/kecil, angka, simbol</span>
        ) : null}
      </div>
      {breached === true ? (
        <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
          ⚠ Sandi ini pernah bocor di internet ({debounced.length} karakter). Pilih sandi lain.
        </p>
      ) : breached === false ? (
        <p className="mt-1 text-xs text-[var(--accent-ink)] font-medium">
          ✓ Sandi tidak ditemukan di basis data kebocoran publik.
        </p>
      ) : null}
    </div>
  );
}
