import {
  cvDataSchema,
  cvThemeSchema,
  emptyCv,
  defaultTheme,
  defaultSectionOrder,
  type CvData,
  type CvTheme,
} from "@skuy-cv/shared";

const GUEST_KEY = "skuy_guest_cv";

export interface GuestDoc {
  title: string;
  data: CvData;
  theme: CvTheme;
  sectionOrder: string[];
  savedAt: string;
}

export function saveGuestCv(doc: Omit<GuestDoc, "savedAt">): void {
  try {
    const value: GuestDoc = { ...doc, savedAt: new Date().toISOString() };
    localStorage.setItem(GUEST_KEY, JSON.stringify(value));
  } catch {
    // storage penuh
  }
}

export function loadGuestCv(): GuestDoc | null {
  try {
    const raw = localStorage.getItem(GUEST_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GuestDoc>;
    const data = cvDataSchema.safeParse(parsed.data ?? {});
    const theme = cvThemeSchema.safeParse(parsed.theme ?? {});
    if (!data.success || !theme.success) return null;
    return {
      title: typeof parsed.title === "string" ? parsed.title : "CV Saya",
      data: data.data,
      theme: theme.data,
      sectionOrder:
        Array.isArray(parsed.sectionOrder) && parsed.sectionOrder.length > 0
          ? (parsed.sectionOrder as string[])
          : defaultSectionOrder(),
      savedAt: parsed.savedAt ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function clearGuestCv(): void {
  localStorage.removeItem(GUEST_KEY);
}

export function newGuestDoc(): GuestDoc {
  return {
    title: "CV Saya",
    data: emptyCv(),
    theme: defaultTheme(),
    sectionOrder: defaultSectionOrder(),
    savedAt: new Date().toISOString(),
  };
}
