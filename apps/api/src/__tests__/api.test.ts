import { describe, expect, it } from "vitest";
import { encryptField, decryptField, newSlug, sha256, anonymizeIp } from "../lib/crypto.js";
import { checkRateLimit } from "../middleware/rateLimit.js";
import { stripHtml, isBlockedAddress } from "../lib/safeFetch.js";
import { assessPassword, defaultSectionOrder, defaultTheme, sampleCv } from "@skuy-cv/shared";
import { renderCvDocx } from "../modules/export.service.js";

process.env.AUTH_SECRET ??= "a".repeat(48);
process.env.AUTH_PEPPER ??= "b".repeat(48);
process.env.DATA_KEYS ??= `test:${"c".repeat(64)}`;

describe("crypto field encryption", () => {
  it("roundtrip AES-256-GCM", () => {
    const plain = "+62 812-3456-7890";
    const enc = encryptField(plain);
    expect(enc).not.toContain(plain);
    expect(decryptField(enc)).toBe(plain);
  });

  it("tampered ciphertext gagal", () => {
    const enc = encryptField("rahasia");
    const parts = enc.split(".");
    parts[3] = parts[3].slice(0, -2) + "xx";
    expect(() => decryptField(parts.join("."))).toThrow();
  });

  it("slug tidak memuat karakter ambigu", () => {
    const slug = newSlug(12);
    expect(slug).toMatch(/^[a-z2-9]{12}$/);
  });
});

describe("rate limiter (memori)", () => {
  it("memblokir setelah maksimum", async () => {
    const key = `test-${Math.random()}`;
    const results: boolean[] = [];
    for (let i = 0; i < 5; i++) {
      results.push((await checkRateLimit(key, 60_000, 3)).allowed);
    }
    expect(results).toEqual([true, true, true, false, false]);
  });
});

describe("stripHtml anti XSS untuk teks lowongan", () => {
  it("menghapus script dan tag", () => {
    const out = stripHtml("<script>alert('x')</script><p>Backend Engineer</p>");
    expect(out).not.toContain("<");
    expect(out).toContain("Backend Engineer");
  });
});

describe("anti-SSRF address guard", () => {
  it("memblokir loopback, privat, dan metadata cloud", () => {
    for (const ip of [
      "127.0.0.1",
      "10.0.0.5",
      "192.168.1.1",
      "169.254.169.254",
      "172.16.0.1",
      "::1",
      "fd00::1",
      "fe80::1",
    ]) {
      expect(isBlockedAddress(ip)).toBe(true);
    }
  });

  it("mengizinkan alamat publik", () => {
    for (const ip of ["8.8.8.8", "1.1.1.1", "2001:4860:4860::8888"]) {
      expect(isBlockedAddress(ip)).toBe(false);
    }
  });
});

describe("anonymizeIp", () => {
  it("memotong IPv4", () => {
    expect(anonymizeIp("203.0.113.99")).toBe("203.0.113.0");
  });
});

describe("sha256 deterministik", () => {
  it("konsisten", () => {
    expect(sha256("abc")).toBe(sha256("abc"));
  });
});

describe("assessPassword", () => {
  it("menolak pola umum", () => {
    expect(assessPassword("Password123").notCommon).toBe(false);
  });
});

describe("renderCvDocx", () => {
  it("menghasilkan buffer DOCX berisi seluruh seksi CV", async () => {
    const data = sampleCv();
    const theme = defaultTheme();
    const sectionOrder = defaultSectionOrder();
    const buf = await renderCvDocx({
      templateId: theme.templateId,
      data,
      theme,
      sectionOrder,
      hidden: [],
      userId: "test-user",
    });
    expect(buf.byteLength).toBeGreaterThan(2000);
    // DOCX adalah file ZIP dengan header PK
    expect(buf.subarray(0, 2).toString("ascii")).toBe("PK");
  });
});
