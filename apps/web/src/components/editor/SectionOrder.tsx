"use client";

import { useRef, useState } from "react";
import type { CvData } from "@skuy-cv/shared";
import { SECTION_IDS } from "@skuy-cv/shared";
import { Toggle } from "@skuy-cv/ui";
import { sectionLabel } from "./sections";
import { useI18n } from "@/lib/i18n";

export function SectionOrder({
  order,
  hidden,
  data,
  onOrder,
  onHidden,
}: {
  order: string[];
  hidden: string[];
  data: CvData;
  onOrder: (order: string[]) => void;
  onHidden: (hidden: string[]) => void;
}) {
  const { lang } = useI18n();
  const isEn = lang === "en";
  const dragId = useRef<string | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);

  const drop = (targetId: string): void => {
    const from = order.indexOf(dragId.current ?? "");
    const to = order.indexOf(targetId);
    if (from < 0 || to < 0 || from === to) return;
    const copy = [...order];
    copy.splice(to, 0, copy.splice(from, 1)[0]);
    onOrder(copy);
    dragId.current = null;
    setDragOver(null);
  };

  const toggleHidden = (id: string): void => {
    onHidden(hidden.includes(id) ? hidden.filter((h) => h !== id) : [...hidden, id]);
  };

  return (
    <div>
      <p className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-200">
        {isEn ? "Section order & visibility" : "Urutan & tampilan bagian"}
      </p>
      <p className="mb-3 text-xs text-gray-500 dark:text-gray-400">
        {isEn
          ? "Drag and drop to reorder. Turn off a toggle to hide that section from your CV."
          : "Tarik lepas untuk mengurutkan. Matikan toggle untuk menyembunyikan bagian dari CV."}
      </p>
      <ul className="flex flex-col gap-1.5">
        {order.map((id) => {
          const isCustom = !SECTION_IDS.includes(id as never);
          const isHidden = hidden.includes(id);
          const label = sectionLabel(id, data, lang);
          return (
            <li
              key={id}
              draggable
              onDragStart={() => {
                dragId.current = id;
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(id);
              }}
              onDragLeave={() => setDragOver((d) => (d === id ? null : d))}
              onDrop={() => drop(id)}
              className={`flex cursor-grab items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm ${
                dragOver === id
                  ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                  : "border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800"
              } ${isHidden ? "opacity-50" : ""}`}
            >
              <span className="flex items-center gap-2 font-medium">
                <span aria-hidden className="text-gray-400">
                  ::
                </span>
                {label}
                {isCustom ? (
                  <span className="rounded bg-gray-100 px-1.5 text-xs text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                    {isEn ? "custom" : "kustom"}
                  </span>
                ) : null}
              </span>
              <Toggle
                checked={!isHidden}
                onChange={() => toggleHidden(id)}
                label={isEn ? `Show ${label}` : `Tampilkan ${label}`}
              />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
