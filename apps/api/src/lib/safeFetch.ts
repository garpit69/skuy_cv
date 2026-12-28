import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { ApiError } from "../middleware/errors.js";

const PRIVATE_V4 = [
  /^10\./,
  /^127\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^192\.168\./,
  /^0\./,
  /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./,
];

/** Apakah alamat IP (v4/v6) termasuk loopback/privat/link-local/metadata. */
export function isBlockedAddress(raw: string): boolean {
  const address = raw.replace(/^::ffff:/i, "").toLowerCase();
  if (address === "::1" || address === "::" || address === "0.0.0.0") return true;
  const version = isIP(address);
  if (version === 4) return PRIVATE_V4.some((r) => r.test(address));
  if (version === 6) {
    // fc00::/7 (unique-local), fe80::/10 (link-local)
    if (/^f[cd][0-9a-f]{2}:/.test(address)) return true;
    if (/^fe[89ab][0-9a-f]:/.test(address)) return true;
    return false;
  }
  return false;
}

/** Anti-SSRF untuk impor URL lowongan: blokir host lokal/internal/metadata. */
export async function assertPublicHost(hostname: string): Promise<void> {
  const host = hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (isIP(host)) {
    if (isBlockedAddress(host)) throw new ApiError(400, "URL_BLOCKED", "URL tidak diizinkan");
    return;
  }
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".internal") ||
    host.endsWith(".local")
  ) {
    throw new ApiError(400, "URL_BLOCKED", "URL tidak diizinkan");
  }
  const addresses = await lookup(host, { all: true }).catch(() => {
    throw new ApiError(400, "URL_INVALID", "Host tidak dapat diselesaikan");
  });
  for (const { address } of addresses) {
    if (isBlockedAddress(address)) throw new ApiError(400, "URL_BLOCKED", "URL tidak diizinkan");
  }
}

export interface SafeFetchOptions {
  maxBytes: number;
  timeoutMs: number;
  allowedHosts?: string[];
}

const MAX_REDIRECTS = 5;

/** Baca body dengan batas byte saat streaming — cegah memory DoS. */
async function readCapped(res: Response, maxBytes: number): Promise<string> {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let received = 0;
  let text = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value.byteLength;
      if (received > maxBytes) {
        await reader.cancel().catch(() => undefined);
        throw new ApiError(400, "TOO_LARGE", "Konten URL terlalu besar");
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    return text;
  } finally {
    try {
      reader.releaseLock();
    } catch {
      /* sudah ditutup */
    }
  }
}

/**
 * Fetch aman: skema http/https saja, host publik divalidasi di SETIAP hop
 * (termasuk target redirect) → mencegah SSRF via pengalihan, ukuran & waktu
 * terbatas, serta pembacaan body yang dibatasi saat streaming.
 */
export async function safeFetchText(rawUrl: string, opts: SafeFetchOptions): Promise<string> {
  let current: URL;
  try {
    current = new URL(rawUrl);
  } catch {
    throw new ApiError(400, "URL_INVALID", "Format URL tidak valid");
  }

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    if (current.protocol !== "http:" && current.protocol !== "https:") {
      throw new ApiError(400, "URL_INVALID", "Hanya http/https yang didukung");
    }
    if (opts.allowedHosts && !opts.allowedHosts.includes(current.hostname)) {
      throw new ApiError(400, "URL_BLOCKED", "Domain tidak diizinkan");
    }
    await assertPublicHost(current.hostname);

    const res = await fetch(current, {
      redirect: "manual",
      signal: AbortSignal.timeout(opts.timeoutMs),
      headers: { "User-Agent": "SkuyCV-ATS-Checker/1.0 (+https://skuycv.id)" },
    });

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      if (!location) throw new ApiError(400, "FETCH_FAILED", "Redirect tanpa tujuan");
      current = new URL(location, current);
      continue;
    }
    if (!res.ok) {
      throw new ApiError(400, "FETCH_FAILED", `Gagal mengambil URL (HTTP ${res.status})`);
    }
    const contentType = res.headers.get("content-type") ?? "";
    if (!/text\/|html|json|xml/i.test(contentType)) {
      throw new ApiError(400, "CONTENT_TYPE", "URL harus berisi teks/HTML");
    }
    return readCapped(res, opts.maxBytes);
  }
  throw new ApiError(400, "TOO_MANY_REDIRECTS", "Terlalu banyak pengalihan URL");
}

/** Buang tag HTML menjadi teks polos (untuk deskripsi lowongan). */
export function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}
