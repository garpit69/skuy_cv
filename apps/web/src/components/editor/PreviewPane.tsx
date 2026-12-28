"use client";

import { useEffect, useRef, useState } from "react";
import { CvDocument } from "@skuy-cv/templates";
import type { CvData, CvTheme } from "@skuy-cv/shared";
import { useI18n } from "@/lib/i18n";

// A4: 210mm x 297mm ≈ 794px x 1123px pada 96 DPI
const PAGE_W = 794;
const PAGE_H = 1123;

export function PreviewPane({
  data,
  theme,
  sectionOrder,
  hidden = [],
  templateId,
  photoUri,
  pages: externalPages,
  onUpdateTheme,
}: {
  data: CvData;
  theme: CvTheme;
  sectionOrder: string[];
  hidden?: string[];
  templateId: string;
  photoUri?: string | null;
  pages?: number;
  onUpdateTheme?: (patch: Partial<CvTheme>) => void;
}) {
  const { t, lang } = useI18n();
  const wrapRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [auto, setAuto] = useState(true);
  const [contentH, setContentH] = useState(PAGE_H);
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);

  // Auto-fit zoom terhadap lebar container
  useEffect(() => {
    if (!auto) return;
    const update = () => {
      const el = wrapRef.current;
      if (!el) return;
      const w = el.clientWidth - 24;
      const fit = Math.min(1, Math.max(0.35, w / PAGE_W));
      setZoom(Math.round(fit * 100) / 100);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [auto]);

  // Monitor tinggi konten untuk hitung halaman
  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const obs = new ResizeObserver(() => {
      setContentH(Math.max(PAGE_H, el.scrollHeight));
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const computedPages = Math.max(1, Math.ceil(contentH / PAGE_H));
  const pages = externalPages ?? computedPages;

  // Handler interaktif pergeseran foto CV di kanvas pratinjau
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!onUpdateTheme || !photoUri || !theme.showPhoto) return;
    const target = e.target as HTMLElement;
    // Cek apakah target atau parent adalah elemen foto cv
    if (!target.classList.contains("cv-photo") && !target.closest(".cv-photo")) return;

    e.preventDefault();
    setIsDraggingPhoto(true);

    const onPointerMove = (moveEvt: PointerEvent) => {
      const container = contentRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const clientX = moveEvt.clientX;
      const clientY = moveEvt.clientY;

      const rawX = (clientX - rect.left) / zoom;
      const rawY = (clientY - rect.top) / zoom;

      const photoSize = theme.photoSize ?? 90;
      // Posisi foto menggunakan koordinat halaman A4 agar tidak berubah saat teks membungkus.
      const clampedX = Math.max(10, Math.min(PAGE_W - photoSize - 10, rawX - photoSize / 2));
      const clampedY = Math.max(10, Math.min(PAGE_H - photoSize - 10, rawY - photoSize / 2));

      // Snapping rapi per 1% agar halus dan presisi
      const pctX = Math.round((clampedX / PAGE_W) * 100);
      const pctY = Math.round((clampedY / PAGE_H) * 100);

      onUpdateTheme({
        photoPosition: "custom",
        photoX: pctX,
        photoY: pctY,
      });
    };

    const onPointerUp = () => {
      setIsDraggingPhoto(false);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-2 print:!block print:!h-auto">
      <div className="cv-preview-controls print:hidden flex items-center justify-between gap-2 text-sm">
        <span className="text-gray-500 dark:text-gray-400">
          {t("pageEstimate")} {pages} {t("pageUnit")}{pages > 1 ? ` — ${t("pageWarning")}` : ""}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={t("zoomOutAria")}
            onClick={() => {
              setAuto(false);
              setZoom((z) => Math.max(0.3, Math.round((z - 0.1) * 10) / 10));
            }}
            className="rounded px-2 py-1 font-bold hover:bg-gray-200 dark:hover:bg-gray-700 cursor-pointer"
          >
            −
          </button>
          <span className="w-12 text-center text-xs text-gray-500 dark:text-gray-400">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            aria-label={t("zoomInAria")}
            onClick={() => {
              setAuto(false);
              setZoom((z) => Math.min(1.5, Math.round((z + 0.1) * 10) / 10));
            }}
            className="rounded px-2 py-1 font-bold hover:bg-gray-200 dark:hover:bg-gray-700 cursor-pointer"
          >
            +
          </button>
        </div>
      </div>
      <div ref={wrapRef} className="cv-preview-wrap print:!overflow-visible print:!p-0 print:!bg-transparent print:!border-none print:!rounded-none flex-1 overflow-auto rounded-xl bg-gray-200/60 p-3 dark:bg-gray-800">
        <div
          className={`cv-preview-canvas mx-auto relative bg-white shadow-lg select-none print:!shadow-none print:!w-full print:!h-auto print:!static print:!p-0 ${
            isDraggingPhoto ? "cursor-grabbing" : ""
          }`}
          style={{ width: PAGE_W * zoom, height: contentH * zoom }}
          onPointerDown={handlePointerDown}
        >
          {theme.showPhoto && photoUri && theme.photoPosition === "custom" && (
            <div className="cv-photo-drag-hint print:hidden absolute top-2 right-2 z-30 pointer-events-none rounded-md bg-black/60 px-2 py-1 text-[10px] font-medium text-white backdrop-blur-xs">
              {t("customPosActive")}
            </div>
          )}
          <div
            ref={contentRef}
            className="cv-print-area absolute top-0 left-0 origin-top-left bg-white print:!static print:!transform-none print:!w-[210mm] print:!shadow-none"
            style={{ width: PAGE_W, transform: `scale(${zoom})` }}
          >
            <CvDocument
              templateId={templateId}
              data={data}
              theme={theme}
              sectionOrder={sectionOrder}
              hidden={hidden}
              photoUrl={photoUri}
              lang={lang}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
