"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallBanner() {
  const { t } = useI18n();
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [standalone, setStandalone] = useState(true);

  useEffect(() => {
    const standaloneCheck =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as { standalone?: boolean }).standalone === true;
    setStandalone(standaloneCheck);
    const ios = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
    setIsIos(ios);
    const onPrompt = (e: Event): void => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (standalone || dismissed) return null;
  if (!deferred && !isIos) return null;

  return (
    <div
      role="dialog"
      aria-label={t("installBannerTitle")}
      className="InstallBanner fixed inset-x-0 bottom-0 z-40 border-t border-[var(--line-on-dark)] bg-[var(--surface-dark)] px-4 py-3.5 text-white shadow-2xl print:hidden"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3">
        <div className="flex-1">
          <p className="text-sm font-bold text-white">{t("installBannerTitle")}</p>
          <p className="text-xs text-[var(--on-dark-muted)] mt-0.5">
            {isIos && !deferred
              ? t("installBannerIos")
              : t("installBannerDesc")}
          </p>
        </div>
        {deferred ? (
          <button
            type="button"
            onClick={() => {
              void deferred.prompt();
              setDeferred(null);
            }}
            className="rounded-full bg-white px-5 py-2 text-xs font-bold uppercase tracking-wider text-[var(--surface-dark)] hover:opacity-90 transition"
          >
            {t("installAction")}
          </button>
        ) : null}
        <button
          type="button"
          aria-label={t("laterAction")}
          onClick={() => setDismissed(true)}
          className="rounded-full px-3 py-2 text-xs font-medium text-[var(--on-dark-muted)] hover:text-white transition"
        >
          {t("laterAction")}
        </button>
      </div>
    </div>
  );
}
