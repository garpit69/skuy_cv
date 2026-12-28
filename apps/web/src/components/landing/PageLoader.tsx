"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export function PageLoader() {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    // Hanya tampil 1 kali per sesi browser pada landing page
    if (typeof window !== "undefined") {
      const seen = sessionStorage.getItem("skuy_intro_seen");
      if (seen) {
        return;
      }
      setShouldRender(true);
      document.documentElement.style.overflow = "hidden";

      let count = 0;
      const interval = setInterval(() => {
        count += Math.floor(Math.random() * 8) + 4;
        if (count >= 100) {
          count = 100;
          setProgress(100);
          clearInterval(interval);
          setTimeout(() => {
            setDone(true);
            document.documentElement.style.overflow = "";
            sessionStorage.setItem("skuy_intro_seen", "true");
            setTimeout(() => setShouldRender(false), 750);
          }, 450);
        } else {
          setProgress(count);
        }
      }, 35);

      return () => {
        clearInterval(interval);
        document.documentElement.style.overflow = "";
      };
    }
  }, []);

  if (!shouldRender) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col justify-between bg-[#0a0a0a] p-6 sm:p-10 text-white transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        done ? "-translate-y-full pointer-events-none" : "translate-y-0"
      }`}
      aria-hidden={done}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-mono tracking-[0.25em] text-white/40 uppercase">
          Skuy_CV / 0.1
        </span>
        <span className="text-[11px] font-mono tracking-[0.25em] text-white/40 uppercase">
          Memuat Sistem
        </span>
      </div>

      {/* Center Brand */}
      <div className="flex flex-col items-center justify-center text-center gap-4">
        <div className="rounded-2xl bg-white/5 p-4 border border-white/10 backdrop-blur-md">
          <Image
            src="/logo-skuy-cv.svg"
            alt="Skuy CV"
            width={200}
            height={149}
            priority
            className="h-36 w-auto object-contain"
          />
        </div>
        <p className="text-sm font-medium tracking-wider text-white/60">
          Cerita kerja, dirangkai dengan jelas.
        </p>
      </div>

      {/* Bottom Counter & Progress */}
      <div className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between font-mono">
          <span className="text-xs tracking-widest text-white/40">SKUY_CV · ID / EN</span>
          <span className="text-4xl sm:text-6xl font-light tracking-tight text-white">
            {String(progress).padStart(3, "0")}
          </span>
        </div>
        <div className="h-[2px] w-full bg-white/10 overflow-hidden rounded-full">
          <div
            className="h-full bg-gradient-to-r from-[var(--accent-from)] to-[var(--accent)] transition-all duration-100 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}

