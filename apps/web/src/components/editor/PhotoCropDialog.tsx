"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";

const MAX_CROP_SIZE = 280;
const OUTPUT_SIZE = 600;

interface CropSource {
  url: string;
  width: number;
  height: number;
}

interface DragStart {
  clientX: number;
  clientY: number;
  offsetX: number;
  offsetY: number;
}

function clampOffset(offset: number, renderedSize: number, cropSize: number): number {
  const limit = Math.max(0, (renderedSize - cropSize) / 2);
  return Math.max(-limit, Math.min(limit, offset));
}

export function PhotoCropDialog({
  file,
  busy,
  onCancel,
  onApply,
}: {
  file: File;
  busy: boolean;
  onCancel: () => void;
  onApply: (blob: Blob) => Promise<boolean>;
}) {
  const { t } = useI18n();
  const [source, setSource] = useState<CropSource | null>(null);
  const [cropSize, setCropSize] = useState(MAX_CROP_SIZE);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<DragStart | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const resizeObserver = new ResizeObserver(() => {
      setCropSize(Math.max(1, Math.min(MAX_CROP_SIZE, viewport.clientWidth)));
    });
    resizeObserver.observe(viewport);
    setCropSize(Math.max(1, Math.min(MAX_CROP_SIZE, viewport.clientWidth)));
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    let cancelled = false;
    image.onload = () => {
      if (cancelled) return;
      imageRef.current = image;
      setSource({ url, width: image.naturalWidth, height: image.naturalHeight });
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setError(null);
    };
    image.onerror = () => {
      if (!cancelled) {
        setError("load");
      }
    };
    image.src = url;
    return () => {
      cancelled = true;
      imageRef.current = null;
      URL.revokeObjectURL(url);
    };
  }, [file]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape" && !busy && !processing) onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [busy, onCancel, processing]);

  const baseScale = source
    ? Math.max(cropSize / source.width, cropSize / source.height)
    : 0;
  const renderedWidth = source ? source.width * baseScale * zoom : cropSize;
  const renderedHeight = source ? source.height * baseScale * zoom : cropSize;

  const updateZoom = (value: number): void => {
    setZoom(value);
    setOffset((current) => ({
      x: clampOffset(current.x, source ? source.width * baseScale * value : cropSize, cropSize),
      y: clampOffset(current.y, source ? source.height * baseScale * value : cropSize, cropSize),
    }));
  };

  const createCrop = async (): Promise<Blob> => {
    const image = imageRef.current;
    if (!source || !image) throw new Error(t("photoCropLoadError"));

    const scale = baseScale * zoom;
    const cropWidth = cropSize / scale;
    const sx = Math.max(
      0,
      Math.min(source.width - cropWidth, (source.width - cropWidth) / 2 - offset.x / scale),
    );
    const sy = Math.max(
      0,
      Math.min(source.height - cropWidth, (source.height - cropWidth) / 2 - offset.y / scale),
    );
    const canvas = document.createElement("canvas");
    canvas.width = OUTPUT_SIZE;
    canvas.height = OUTPUT_SIZE;
    const context = canvas.getContext("2d");
    if (!context) throw new Error(t("photoCropError"));
    context.drawImage(
      image,
      sx,
      sy,
      cropWidth,
      cropWidth,
      0,
      0,
      OUTPUT_SIZE,
      OUTPUT_SIZE,
    );

    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error(t("photoCropError")))),
        "image/jpeg",
        0.9,
      );
    });
  };

  const apply = async (): Promise<void> => {
    setProcessing(true);
    setError(null);
    try {
      const blob = await createCrop();
      const applied = await onApply(blob);
      if (applied) onCancel();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("photoCropError"));
    } finally {
      setProcessing(false);
    }
  };

  const startDragging = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (!source || processing || busy) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      clientX: event.clientX,
      clientY: event.clientY,
      offsetX: offset.x,
      offsetY: offset.y,
    };
  };

  const moveCrop = (event: React.PointerEvent<HTMLDivElement>): void => {
    const start = dragRef.current;
    if (!start || !source) return;
    setOffset({
      x: clampOffset(
        start.offsetX + event.clientX - start.clientX,
        renderedWidth,
        cropSize,
      ),
      y: clampOffset(
        start.offsetY + event.clientY - start.clientY,
        renderedHeight,
        cropSize,
      ),
    });
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/65 p-4"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget && !busy && !processing) onCancel();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="photo-crop-title"
        className="w-full max-w-md rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 text-[var(--foreground)] shadow-2xl"
      >
        <h2 id="photo-crop-title" className="text-lg font-bold">
          {t("photoCropTitle")}
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("photoCropHint")}</p>

        <div
          ref={viewportRef}
          className="relative mx-auto mt-5 aspect-square w-full max-w-[280px] touch-none cursor-grab overflow-hidden rounded-lg bg-neutral-900 active:cursor-grabbing"
          onPointerDown={startDragging}
          onPointerMove={moveCrop}
          onPointerUp={() => {
            dragRef.current = null;
          }}
          onPointerCancel={() => {
            dragRef.current = null;
          }}
        >
          {source ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={source.url}
              alt=""
              draggable={false}
              className="pointer-events-none absolute max-w-none select-none"
              style={{
                width: renderedWidth,
                height: renderedHeight,
                left: `calc(50% + ${offset.x}px)`,
                top: `calc(50% + ${offset.y}px)`,
                transform: "translate(-50%, -50%)",
              }}
            />
          ) : !error ? (
            <div className="absolute inset-0 grid place-items-center text-sm text-white/70">
              {t("photoProcessing")}
            </div>
          ) : null}
          <div className="pointer-events-none absolute inset-0 border border-white/80" />
        </div>

        <label className="mt-5 block text-sm font-medium" htmlFor="photo-crop-zoom">
          {t("photoCropZoom")} — {Math.round(zoom * 100)}%
        </label>
        <input
          id="photo-crop-zoom"
          type="range"
          min={1}
          max={3}
          step={0.05}
          value={zoom}
          disabled={!source || busy || processing}
          onChange={(event) => updateZoom(Number(event.target.value))}
          className="mt-2 w-full accent-[var(--accent)]"
        />

        {error && (
          <p className="mt-3 text-sm text-red-600 dark:text-red-400">
            {error === "load" ? t("photoCropLoadError") : error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy || processing}
            className="rounded-lg border border-[var(--line)] px-4 py-2 text-sm font-semibold transition hover:bg-[var(--surface-2)] disabled:opacity-50"
          >
            {t("photoCropCancel")}
          </button>
          <button
            type="button"
            onClick={() => void apply()}
            disabled={!source || busy || processing}
            className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            {busy || processing ? t("photoProcessing") : t("photoCropApply")}
          </button>
        </div>
      </section>
    </div>
  );
}
