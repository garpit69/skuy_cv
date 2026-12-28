"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { fetchPhotoUri } from "@/lib/photo";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { PhotoCropDialog } from "./PhotoCropDialog";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Gagal membaca foto yang sudah dipotong."));
    };
    reader.onerror = () => reject(new Error("Gagal membaca foto yang sudah dipotong."));
    reader.readAsDataURL(blob);
  });
}

export function PhotoUploader({
  photoId,
  onSetPhoto,
}: {
  photoId: string | null;
  onSetPhoto: (photoId: string | null) => void;
}) {
  const { user } = useAuth();
  const { t, lang } = useI18n();
  const isEn = lang === "en";
  const [uri, setUri] = useState<string | null>(photoId);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!photoId) {
      setUri(null);
      return;
    }
    if (photoId.startsWith("data:") || photoId.startsWith("blob:") || photoId.startsWith("http")) {
      setUri(photoId);
      return;
    }
    if (!user) {
      setUri(null);
      return;
    }
    let cancelled = false;
    void fetchPhotoUri(photoId).then((result) => {
      if (!cancelled) setUri(result);
    });
    return () => {
      cancelled = true;
    };
  }, [photoId, user]);

  const startCrop = (file: File): void => {
    setError(null);
    if (file.size > MAX_FILE_SIZE) {
      setError(isEn ? "Maximum photo size is 5 MB." : "Ukuran file maksimal 5 MB.");
      return;
    }
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError(isEn ? "Use a JPG, PNG, or WebP image." : "Gunakan gambar JPG, PNG, atau WebP.");
      return;
    }
    setCropFile(file);
  };

  const adjustExistingPhoto = async (): Promise<void> => {
    if (!uri || busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(uri);
      if (!response.ok) throw new Error(t("photoCropLoadError"));
      const blob = await response.blob();
      startCrop(new File([blob], "foto.jpg", { type: blob.type || "image/jpeg" }));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("photoCropLoadError"));
    } finally {
      setBusy(false);
    }
  };

  const applyCrop = async (blob: Blob): Promise<boolean> => {
    setBusy(true);
    setError(null);
    try {
      const dataUrl = await blobToDataUrl(blob);
      setUri(dataUrl);
      onSetPhoto(dataUrl);

      if (user) {
        try {
          const form = new FormData();
          form.append("photo", new File([blob], "foto.jpg", { type: "image/jpeg" }));
          const data = await api<{ id: string }>("/uploads/photo", { method: "POST", body: form });
          onSetPhoto(data.id);
        } catch {
          setError(
            isEn
              ? "The crop is applied to this CV, but could not be uploaded to your account."
              : "Crop diterapkan pada CV, tetapi foto belum berhasil diunggah ke akun.",
          );
        }
      }
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : t("photoCropError");
      setError(message);
      throw new Error(message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border-2 border-dashed border-gray-300 bg-gray-100 dark:border-gray-600 dark:bg-gray-700">
        {uri ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={uri} alt="Foto profil CV" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center text-xs font-semibold text-gray-400 dark:text-gray-500">
            {isEn ? "Photo" : "Foto Profil"}
          </div>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) startCrop(file);
          }}
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={busy}
            className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] transition hover:bg-[var(--surface-2)] disabled:opacity-50"
          >
            {busy
              ? t("photoProcessing")
              : uri
                ? t("changePhoto")
                : isEn
                  ? "Upload photo"
                  : "Unggah foto"}
          </button>
          {uri && (
            <button
              type="button"
              onClick={() => void adjustExistingPhoto()}
              disabled={busy}
              className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] transition hover:bg-[var(--surface-2)] disabled:opacity-50"
            >
              {t("adjustPhotoCrop")}
            </button>
          )}
          {uri && (
            <button
              type="button"
              onClick={() => {
                setUri(null);
                setError(null);
                onSetPhoto(null);
              }}
              disabled={busy}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-900/30"
            >
              {t("deletePhoto")}
            </button>
          )}
        </div>
        {error && <p className="max-w-xs text-xs text-red-600 dark:text-red-400">{error}</p>}
        <p className="max-w-xs text-xs text-[var(--muted)]">{t("photoFormatHint")}</p>
      </div>
      {cropFile && (
        <PhotoCropDialog
          file={cropFile}
          busy={busy}
          onCancel={() => setCropFile(null)}
          onApply={applyCrop}
        />
      )}
    </div>
  );
}
