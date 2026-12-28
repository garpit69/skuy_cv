"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import {
  cvDataSchema,
  cvThemeSchema,
  defaultSectionOrder,
  defaultTheme,
  emptyCv,
  sanitizeSectionOrder,
} from "@skuy-cv/shared";
import type { CvData, CvTheme } from "@skuy-cv/shared";
import { useCvEditor, type CvDoc } from "@/lib/useCvEditor";
import { EditorShell } from "@/components/editor/EditorShell";
import { connectSocket } from "@/lib/socket";

export default function EditorPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  const editor = useCvEditor(
    {
      id,
      title: "CV Saya",
      data: emptyCv(),
      theme: defaultTheme(),
      sectionOrder: defaultSectionOrder(),
      hidden: [],
      revision: 0,
    },
    { guest: false },
  );

  useEffect(() => {
    document.title = "Editor CV | Skuy_CV";
  }, []);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [authLoading, user, router]);

  const load = useCallback(async (): Promise<void> => {
    try {
      const row = await api<{
        id: string;
        title: string;
        data: CvData;
        theme: CvTheme;
        sectionOrder: string[];
        hidden: string[];
        revision: number;
      }>(`/cvs/${id}`);
      editor.replaceDoc({
        id: row.id,
        title: row.title,
        data: cvDataSchema.parse(row.data),
        theme: cvThemeSchema.parse(row.theme),
        sectionOrder: sanitizeSectionOrder(row.sectionOrder ?? [], row.data),
        hidden: Array.isArray(row.hidden) ? row.hidden : [],
        revision: row.revision,
      });
      setLoaded(true);
    } catch {
      setError("CV tidak ditemukan atau Anda tidak punya akses.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user]);

  useEffect(() => {
    if (user) {
      connectSocket();
      void load();
    }
  }, [user, load]);

  if (error) {
    return (
      <div className="mx-auto max-w-md pt-16 text-center">
        <p className="text-xl font-bold text-[var(--ink)]">{error}</p>
        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[var(--accent-ink)] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
        >
          ← Kembali ke daftar CV
        </button>
      </div>
    );
  }
  if (authLoading || !user || !loaded) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <span className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent-ink)] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <EditorShell editor={editor} guest={false} emailVerified={user.emailVerified} reload={() => void load()} />
    </div>
  );
}
