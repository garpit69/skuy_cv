"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  computeCompletion,
  estimatePageCount,
  newId,
  sanitizeSectionOrder,
  type CvData,
  type CvTheme,
} from "@skuy-cv/shared";
import { api } from "./api";
import { emitWithAck, getSocket, onSocketEvent, queuePendingSync } from "./socket";
import { saveGuestCv } from "./guest";

export interface CvDoc {
  id: string;
  title: string;
  data: CvData;
  theme: CvTheme;
  sectionOrder: string[];
  hidden: string[];
  revision: number;
}

export type SaveState = "idle" | "saving" | "saved" | "offline" | "conflict";

export interface CvEditor {
  doc: CvDoc;
  saveState: SaveState;
  completion: number;
  pages: number;
  onlineDevices: number;
  updateData: (updater: (draft: CvData) => CvData) => void;
  updateTheme: (patch: Partial<CvTheme>) => void;
  setSectionOrder: (order: string[]) => void;
  setHidden: (hidden: string[]) => void;
  setTitle: (title: string) => void;
  replaceDoc: (next: CvDoc) => void;
  snapshotVersion: () => Promise<void>;
}

interface SyncAck {
  ok: boolean;
  revision?: number;
  error?: string;
}

export function useCvEditor(initial: CvDoc, opts: { guest?: boolean } = {}): CvEditor {
  const [doc, setDoc] = useState<CvDoc>(initial);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [onlineDevices, setOnlineDevices] = useState(1);
  const skipNext = useRef(true);
  const docRef = useRef(doc);
  docRef.current = doc;

  const patchRemote = useCallback(async (next: CvDoc): Promise<void> => {
    const patch = {
      title: next.title,
      data: next.data,
      theme: next.theme,
      sectionOrder: next.sectionOrder,
      hidden: next.hidden,
      revision: next.revision,
    };
    setSaveState("saving");
    try {
      const ack = await emitWithAck<SyncAck>("cv:update", {
        cvId: next.id,
        ...patch,
      });
      if (ack.ok && typeof ack.revision === "number") {
        setDoc((d) => (d.revision === next.revision ? { ...d, revision: ack.revision! } : d));
        setSaveState("saved");
      } else if (ack.error === "REVISION_CONFLICT") {
        setSaveState("conflict");
      } else {
        setSaveState("idle");
      }
    } catch {
      try {
        await api(`/cvs/${next.id}`, { method: "PATCH", body: JSON.stringify(patch) });
        setDoc((d) => (d.revision === next.revision ? { ...d, revision: d.revision + 1 } : d));
        setSaveState("saved");
      } catch {
        queuePendingSync({ cvId: next.id, patch, revision: next.revision });
        setSaveState("offline");
      }
    }
  }, []);

  useEffect(() => {
    if (skipNext.current) {
      skipNext.current = false;
      return;
    }
    const next = docRef.current;
    if (opts.guest) {
      saveGuestCv({
        title: next.title,
        data: next.data,
        theme: next.theme,
        sectionOrder: next.sectionOrder,
      });
      setSaveState("saved");
      return;
    }
    const timer = setTimeout(() => void patchRemote(next), 350);
    return () => clearTimeout(timer);
  }, [doc, opts.guest, patchRemote]);

  useEffect(() => {
    if (opts.guest) return;
    return onSocketEvent("cv:updated", (payload) => {
      const p = payload as {
        cvId: string;
        title?: string;
        revision: number;
        data: CvData;
        theme: CvTheme;
        sectionOrder: string[];
        hidden: string[];
      };
      if (p.cvId !== docRef.current.id) return;
      if (p.revision <= docRef.current.revision) return;
      skipNext.current = true;
      setDoc((d) =>
        d.revision === p.revision - 1 || p.revision > d.revision
          ? {
              ...d,
              ...(typeof p.title === "string" ? { title: p.title } : {}),
              data: p.data,
              theme: p.theme,
              sectionOrder: sanitizeSectionOrder(p.sectionOrder, p.data),
              hidden: p.hidden,
              revision: p.revision,
            }
          : d,
      );
    });
  }, [opts.guest]);

  useEffect(() => {
    if (opts.guest) return;
    return onSocketEvent("cv:sync-conflict", (payload) => {
      const p = payload as {
        cvId: string;
        title?: string;
        revision: number;
        data: CvData;
        theme: CvTheme;
        sectionOrder: string[];
        hidden: string[];
      };
      if (p.cvId !== docRef.current.id) return;
      if (p.revision <= docRef.current.revision) return;
      skipNext.current = true;
      setDoc((d) => ({
        ...d,
        ...(typeof p.title === "string" ? { title: p.title } : {}),
        data: p.data,
        theme: p.theme,
        sectionOrder: sanitizeSectionOrder(p.sectionOrder, p.data),
        hidden: p.hidden,
        revision: p.revision,
      }));
      setSaveState("conflict");
    });
  }, [opts.guest]);

  useEffect(() => {
    if (opts.guest) return;
    return onSocketEvent("presence:state", (payload) => {
      const p = payload as { devices: number };
      setOnlineDevices(Math.max(1, p.devices));
    });
  }, [opts.guest]);

  useEffect(() => {
    if (opts.guest) return;
    const onOnline = (): void => setSaveState((s) => (s === "offline" ? "saving" : s));
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [opts.guest]);

  const updateData = useCallback((updater: (draft: CvData) => CvData) => {
    setDoc((d) => ({ ...d, data: updater(d.data) }));
  }, []);

  const updateTheme = useCallback((patch: Partial<CvTheme>) => {
    setDoc((d) => ({ ...d, theme: { ...d.theme, ...patch } }));
  }, []);

  const setSectionOrder = useCallback((order: string[]) => {
    setDoc((d) => ({ ...d, sectionOrder: sanitizeSectionOrder(order, d.data) }));
  }, []);

  const setHidden = useCallback((hidden: string[]) => {
    setDoc((d) => ({ ...d, hidden }));
  }, []);

  const setTitle = useCallback((title: string) => {
    setDoc((d) => ({ ...d, title }));
  }, []);

  /** Ganti dokumen utuh (mis. setelah muat awal / pulihkan versi) tanpa memicu autosave. */
  const replaceDoc = useCallback((next: CvDoc) => {
    skipNext.current = true;
    setDoc(next);
  }, []);

  const snapshotVersion = useCallback(async () => {
    const d = docRef.current;
    await api(`/cvs/${d.id}/versions`, { method: "POST" });
  }, []);

  const completion = computeCompletion(doc.data).percent;
  const pages = estimatePageCount(doc.data);

  return {
    doc,
    saveState,
    completion,
    pages,
    onlineDevices,
    updateData,
    updateTheme,
    setSectionOrder,
    setHidden,
    setTitle,
    replaceDoc,
    snapshotVersion,
  };
}

export function makeNewExperience(): CvData["experiences"][number] {
  return {
    id: newId(),
    role: "",
    company: "",
    employmentType: "full-time",
    location: "",
    start: "",
    end: "",
    current: false,
    bullets: [""],
  };
}

export function makeNewEducation(): CvData["education"][number] {
  return { id: newId(), institution: "", degree: "", field: "", gpa: "", start: "", end: "", highlights: [""] };
}

export function makeNewSkill(): CvData["skills"][number] {
  return { id: newId(), name: "", level: 3 };
}

export function makeNewCertification(): CvData["certifications"][number] {
  return { id: newId(), name: "", issuer: "", issueDate: "", credentialId: "", url: "" };
}

export function makeNewProject(): CvData["projects"][number] {
  return { id: newId(), name: "", role: "", url: "", description: "", bullets: [""] };
}

export function makeNewOrganization(): CvData["organizations"][number] {
  return { id: newId(), name: "", role: "", start: "", end: "", description: "" };
}

export function makeNewLanguage(): CvData["languages"][number] {
  return { id: newId(), name: "", level: "intermediate" };
}

export function makeNewReference(): CvData["references"][number] {
  return { id: newId(), name: "", position: "", company: "", contact: "", relationship: "" };
}

export function makeNewCustom(): CvData["customSections"][number] {
  return { id: newId(), title: "", kind: "bullets", content: "", bullets: [""] };
}

export { getSocket };
