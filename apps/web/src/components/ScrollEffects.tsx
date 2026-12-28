"use client";

import { useEffect } from "react";
import Lenis from "lenis";

export function ScrollEffects() {
  useEffect(() => {
    try {
      const root = document.documentElement;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      root.classList.add("motion-ready");
      const items = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));

      for (const item of items) {
        const delay = Number(item.dataset.delay || 0);
        item.style.setProperty("--reveal-delay", String(delay) + "ms");
        if (item.dataset.reveal === "words") {
          const words = item.textContent?.trim().split(/\s+/) || [];
          item.replaceChildren(
            ...words.map((word, index) => {
              const span = document.createElement("span");
              span.className = "word-reveal";
              span.textContent = word + (index === words.length - 1 ? "" : " ");
              span.style.setProperty("--word-delay", String(delay + index * 18) + "ms");
              return span;
            })
          );
        }
      }

      if (reducedMotion || !("IntersectionObserver" in window)) {
        items.forEach((item) => item.classList.add("is-visible"));
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.01 }
      );

      items.forEach((item) => {
        // Elemen yang sudah di dalam viewport saat mount langsung dibuat terlihat
        const rect = item.getBoundingClientRect();
        if (rect.top < (window.innerHeight || document.documentElement.clientHeight)) {
          item.classList.add("is-visible");
        } else {
          observer.observe(item);
        }
      });

      let lenis: Lenis | null = null;
      let frame = 0;
      try {
        lenis = new Lenis({ smoothWheel: true });
        const raf = (time: number): void => {
          lenis?.raf(time);
          frame = requestAnimationFrame(raf);
        };
        frame = requestAnimationFrame(raf);
      } catch {
        /* Abaikan jika Lenis gagal inisialisasi */
      }

      const toggleScroll = (event: Event): void => {
        if ((event as CustomEvent<boolean>).detail) lenis?.stop();
        else lenis?.start();
      };
      window.addEventListener("skuy-menu-toggle", toggleScroll);

      return () => {
        observer.disconnect();
        window.removeEventListener("skuy-menu-toggle", toggleScroll);
        if (frame) cancelAnimationFrame(frame);
        lenis?.destroy();
        root.classList.remove("motion-ready");
      };
    } catch {
      // Fail-safe: tampilkan seluruh elemen jika terjadi kesalahan skrip
      document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-visible"));
    }
  }, []);

  return null;
}
