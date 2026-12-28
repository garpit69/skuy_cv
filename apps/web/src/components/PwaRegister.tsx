"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    if (process.env.NODE_ENV !== "production") {
      let cancelled = false;
      void (async () => {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map((registration) => registration.unregister()));

        if ("caches" in window) {
          const keys = await caches.keys();
          await Promise.all(keys.filter((key) => key.startsWith("skuy-")).map((key) => caches.delete(key)));
        }

        if (
          !cancelled &&
          navigator.serviceWorker.controller &&
          !sessionStorage.getItem("skuy-dev-sw-cleaned")
        ) {
          sessionStorage.setItem("skuy-dev-sw-cleaned", "1");
          window.location.reload();
        }
      })().catch(() => undefined);

      return () => {
        cancelled = true;
      };
    }

    const onLoad = (): void => {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => undefined);
    };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad);
    return () => window.removeEventListener("load", onLoad);
  }, []);
  return null;
}
