"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";

export function LiquidReveal() {
  const { lang } = useI18n();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animFrame: number;
    let width = 0;
    let height = 0;
    let dpr = 1;

    // Pointer state
    const pointer = { x: -1000, y: -1000, targetX: -1000, targetY: -1000, isDown: false };
    const trails: Array<{ x: number; y: number; r: number; alpha: number }> = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
    };

    resize();
    window.addEventListener("resize", resize);

    let isVisible = true;
    const observer = new IntersectionObserver((entries) => {
      isVisible = entries[0]?.isIntersecting ?? false;
    });
    observer.observe(container);

    let autoSweepTime = 0;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const render = () => {
      if (isVisible && !reducedMotion) {
        ctx.clearRect(0, 0, width, height);

        // Auto sweep jika di perangkat sentuh atau tidak ada interaksi kursor
        if (isTouch || pointer.x < 0) {
          autoSweepTime += 0.02;
          const sweepX = (Math.sin(autoSweepTime) * 0.4 + 0.5) * width;
          const sweepY = (Math.cos(autoSweepTime * 0.7) * 0.3 + 0.5) * height;
          trails.push({ x: sweepX, y: sweepY, r: 80, alpha: 0.85 });
        } else {
          // Interpolasi kursor halus
          pointer.x += (pointer.targetX - pointer.x) * 0.2;
          pointer.y += (pointer.targetY - pointer.y) * 0.2;
          trails.push({ x: pointer.x, y: pointer.y, r: 75, alpha: 0.9 });
        }

        // Gambar jejak dengan decay
        ctx.globalCompositeOperation = "source-over";
        for (let i = trails.length - 1; i >= 0; i--) {
          const t = trails[i];
          t.alpha -= 0.025;
          if (t.alpha <= 0) {
            trails.splice(i, 1);
            continue;
          }

          const grad = ctx.createRadialGradient(t.x, t.y, 0, t.x, t.y, t.r);
          grad.addColorStop(0, `rgba(220, 38, 38, ${t.alpha * 0.28})`);
          grad.addColorStop(0.5, `rgba(239, 68, 68, ${t.alpha * 0.12})`);
          grad.addColorStop(1, "rgba(0, 0, 0, 0)");

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animFrame = requestAnimationFrame(render);
    };

    render();

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      pointer.targetX = e.clientX - rect.left;
      pointer.targetY = e.clientY - rect.top;
      setIsHovered(true);
    };

    const handleMouseLeave = () => {
      pointer.targetX = -1000;
      pointer.targetY = -1000;
      setIsHovered(false);
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      const rect = container.getBoundingClientRect();
      pointer.targetX = touch.clientX - rect.left;
      pointer.targetY = touch.clientY - rect.top;
    };

    container.addEventListener("mousemove", handleMouseMove);
    container.addEventListener("mouseleave", handleMouseLeave);
    container.addEventListener("touchmove", handleTouchMove, { passive: true });

    return () => {
      cancelAnimationFrame(animFrame);
      window.removeEventListener("resize", resize);
      observer.disconnect();
      container.removeEventListener("mousemove", handleMouseMove);
      container.removeEventListener("mouseleave", handleMouseLeave);
      container.removeEventListener("touchmove", handleTouchMove);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden border border-[var(--line)] bg-[var(--surface)] shadow-md select-none group"
    >
      {/* Base Layer: CV Polos / Berantakan (Sebelum Skuy_CV) */}
      <div className="absolute inset-0 p-6 flex flex-col justify-between bg-white text-gray-800 transition-opacity duration-300">
        <div className="space-y-3">
          <div className="h-6 w-44 bg-gray-300 rounded font-bold" />
          <div className="h-3 w-64 bg-gray-200 rounded" />
          <div className="h-2 w-full bg-gray-200 rounded mt-4" />
          <div className="h-2 w-5/6 bg-gray-200 rounded" />
          <div className="h-2 w-4/6 bg-gray-200 rounded" />
        </div>

        <div className="mt-6 border-t border-dashed border-gray-300 pt-4 flex items-center justify-between text-[11px] text-gray-400 font-mono">
          <span>{lang === "en" ? "CLUTTERED FORMAT" : "FORMAT BERANTAKAN"}</span>
          <span>{lang === "en" ? "NOT ATS-FRIENDLY ✕" : "BELUM RAMAH ATS ✕"}</span>
        </div>
      </div>

      {/* Top Layer: CV Rapi Standar ATS Skuy_CV (Terungkap saat disentuh/hover) */}
      <div
        className={`absolute inset-0 p-6 flex flex-col justify-between bg-[#111827] text-white transition-opacity duration-500 ${
          isHovered ? "opacity-95" : "opacity-0"
        }`}
      >
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold tracking-tight text-white font-sans">
              Budi Santoso
            </h3>
            <span className="text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full bg-[var(--accent)] text-white">
              {lang === "en" ? "Screening: 98%" : "Skor Screening: 98%"}
            </span>
          </div>
          <p className="text-xs text-white/75">Software Engineer · Jakarta, Indonesia · budi@email.com</p>
          <div className="h-[1px] w-full bg-white/15 my-2" />
          <div className="space-y-1.5 text-xs text-white/85">
            <p className="font-semibold text-white">{lang === "en" ? "Professional Summary" : "Ringkasan Profesional"}</p>
            <p className="text-[11px] text-white/65 leading-relaxed">
              {lang === "en"
                ? "Architected scalable backend systems, driving a 40% reduction in API response times."
                : "Mengembangkan sistem dengan arsitektur terukur, meningkatkan efisiensi waktu respon hingga 40%."}
            </p>
          </div>
        </div>

        <div className="border-t border-white/10 pt-3 flex items-center justify-between text-[11px] text-emerald-300 font-mono">
          <span>{lang === "en" ? "OPTIMIZED WITH SKUY_CV" : "TEROPTIMASI SKUY_CV"}</span>
          <span>{lang === "en" ? "ATS & CREATIVE READY ✓" : "RAMAH ATS & KREATIF ✓"}</span>
        </div>
      </div>

      {/* Canvas Glow Particle Overlay */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />

      {/* Floating Prompt Badge */}
      <div className="absolute bottom-3 right-3 pointer-events-none rounded-full bg-[#111827]/85 px-3 py-1 text-[10px] font-mono tracking-wider text-white/90 backdrop-blur-sm border border-white/15">
        {lang === "en" ? "Move cursor to compare" : "Gerakkan kursor untuk bandingkan"}
      </div>
    </div>
  );
}

