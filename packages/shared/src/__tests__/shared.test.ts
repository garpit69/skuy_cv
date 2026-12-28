import { describe, expect, it } from "vitest";
import { cvDataSchema, cvThemeSchema } from "../schema.js";
import { emptyCv, sampleCv, sanitizeSectionOrder } from "../defaults.js";
import { computeCompletion, estimatePageCount } from "../completion.js";
import { cvToPlainText } from "../text.js";
import { assessPassword } from "../security.js";
import { evaluateAtsReadiness } from "../screening.js";

describe("cvDataSchema", () => {
  it("menerima objek kosong dan mengisi default", () => {
    const parsed = cvDataSchema.parse({});
    expect(parsed.experiences).toEqual([]);
    expect(parsed.profile.fullName).toBe("");
    expect(parsed.summary).toBe("");
  });

  it("menerima photoId UUID maupun data URL base64 yang valid", () => {
    const validUuid = cvDataSchema.parse({ profile: { photoId: "550e8400-e29b-41d4-a716-446655440000" } });
    expect(validUuid.profile.photoId).toBe("550e8400-e29b-41d4-a716-446655440000");

    const validDataUrl = cvDataSchema.parse({
      profile: { photoId: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/" },
    });
    expect(validDataUrl.profile.photoId).toContain("data:image/jpeg;base64,");
  });

  it("menolak jenis level skill di luar 1-5", () => {
    expect(() =>
      cvDataSchema.parse({ skills: [{ id: "1", name: "X", level: 9 }] }),
    ).toThrow();
  });

  it("mengisi default employmentType", () => {
    const parsed = cvDataSchema.parse({
      experiences: [{ id: "1", role: "Dev", company: "PT" }],
    });
    expect(parsed.experiences[0].employmentType).toBe("full-time");
  });

  it("menolak array pengalaman > 30", () => {
    const list = Array.from({ length: 31 }, (_, i) => ({ id: String(i) }));
    expect(() => cvDataSchema.parse({ experiences: list })).toThrow();
  });

  it("menolak warna tema non-hex", () => {
    expect(() => cvThemeSchema.parse({ color: "red" })).toThrow();
    expect(cvThemeSchema.parse({ color: "#00ff00" }).color).toBe("#00ff00");
  });
});

describe("sanitizeSectionOrder", () => {
  it("membuang id tak dikenal dan duplikat, lalu melengkapi yang hilang", () => {
    const cv = sampleCv();
    const order = sanitizeSectionOrder(["skills", "skills", "haha", "summary"], cv);
    expect(order[0]).toBe("skills");
    expect(order).not.toContain("haha");
    expect(order).toContain("education");
    expect(new Set(order).size).toBe(order.length);
  });
});

describe("computeCompletion", () => {
  it("CV kosong punya skor rendah", () => {
    const r = computeCompletion(emptyCv());
    expect(r.percent).toBeLessThan(30);
    expect(r.missingTips.length).toBeGreaterThan(0);
  });

  it("CV contoh punya skor tinggi", () => {
    const r = computeCompletion(sampleCv());
    expect(r.percent).toBeGreaterThanOrEqual(70);
  });
});

describe("estimatePageCount", () => {
  it("minimal 1 halaman", () => {
    expect(estimatePageCount(emptyCv())).toBe(1);
  });
  it("CV contoh sekitar 1-2 halaman", () => {
    const pages = estimatePageCount(sampleCv());
    expect(pages).toBeGreaterThanOrEqual(1);
    expect(pages).toBeLessThanOrEqual(2);
  });
});

describe("cvToPlainText", () => {
  it("memuat nama dan poin pencapaian", () => {
    const cv = sampleCv();
    const txt = cvToPlainText(cv, sanitizeSectionOrder([], cv));
    expect(txt).toContain("RIZKY PRATAMA");
    expect(txt).toContain("- Membangun ulang dashboard");
    expect(txt).toContain("KEAHLIAN");
  });

  it("mode privasi menyembunyikan tautan pribadi", () => {
    const cv = sampleCv();
    const txt = cvToPlainText(cv, sanitizeSectionOrder([], cv), { privacyMode: true });
    expect(txt).not.toContain("linkedin.com");
  });

  it("tidak menyertakan seksi dan seksi kustom yang disembunyikan", () => {
    const cv = sampleCv();
    cv.customSections.push({
      id: "custom-hidden",
      title: "Informasi rahasia",
      kind: "text",
      content: "Isi rahasia",
      bullets: [],
    });
    const txt = cvToPlainText(
      cv,
      sanitizeSectionOrder([], cv),
      { hiddenSections: ["experiences", "custom-hidden"] },
    );

    expect(txt).not.toContain("PENGALAMAN KERJA");
    expect(txt).not.toContain("Isi rahasia");
    expect(txt).toContain("KEAHLIAN");
  });
});

describe("assessPassword", () => {
  it("sandi lemah terdeteksi", () => {
    expect(assessPassword("password").score).toBeLessThanOrEqual(1);
    expect(assessPassword("123456").score).toBe(0);
  });
  it("sandi kuat terdeteksi", () => {
    expect(assessPassword("Kucing#Terbang2026!").score).toBeGreaterThanOrEqual(3);
  });
});

describe("evaluateAtsReadiness", () => {
  it("memberikan skor tinggi pada CV contoh dengan template kreatif ATS-safe", () => {
    const cv = sampleCv();
    const theme = cvThemeSchema.parse({ templateId: "kreatif-studio" });
    const res = evaluateAtsReadiness(cv, theme, { templateAtsFriendly: true });
    expect(res.score).toBeGreaterThanOrEqual(75);
    expect(res.checks.find((c) => c.id === "structure")?.passed).toBe(true);
  });

  it("menghitung kecocokan kata kunci CV terhadap lowongan", () => {
    const cv = sampleCv();
    const theme = cvThemeSchema.parse({ templateId: "ats-modern" });
    const res = evaluateAtsReadiness(cv, theme, {
      templateAtsFriendly: true,
      jobDescription: "Dicari Frontend Engineer menguasai React, TypeScript, Next.js, Kubernetes",
    });
    expect(res.keywordCoveragePercent).not.toBeNull();
    expect(res.matchedKeywords).toContain("react");
    expect(res.missingKeywords).toContain("kubernetes");
  });
});
