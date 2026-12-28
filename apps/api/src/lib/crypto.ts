import { createCipheriv, createDecipheriv, createHash, randomBytes, randomInt } from "node:crypto";
import { config } from "../config.js";

export function sha256(input: string): string {
  return createHash("sha256").update(input).digest("hex");
}

export function randomToken(bytes = 48): string {
  return randomBytes(bytes).toString("base64url");
}

/** Sandi + pepper: pepper tidak pernah masuk database, hanya di secret manager. */
export function peppered(input: string): string {
  return input + config.AUTH_PEPPER;
}

export function otpCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function newSlug(length = 10): string {
  const alphabet = "abcdefghijkmnpqrstuvwxyz23456789";
  const bytes = randomBytes(length);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

export function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return createHash("sha256").update(ba).digest().compare(createHash("sha256").update(bb).digest()) === 0;
}

interface DataKey {
  version: string;
  key: Buffer;
}

const dataKeys: DataKey[] = config.DATA_KEYS.split(",").map((entry) => {
  const [version, hex] = entry.split(":");
  const key = Buffer.from(hex.trim(), "hex");
  if (key.length !== 32) throw new Error(`DATA_KEYS: kunci versi ${version} harus 32 byte (64 karakter hex)`);
  return { version: version.trim(), key };
});

const currentKey = dataKeys[0];

function findKey(version: string): DataKey | undefined {
  return dataKeys.find((k) => k.version === version);
}

/**
 * Enkripsi tingkat kolom AES-256-GCM. Format: versi.iv.tag.ciphertext (base64url).
 * Rotasi kunci: tambahkan versi baru di depan DATA_KEYS — dekripsi lama tetap berjalan.
 */
export function encryptField(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", currentKey.key, iv);
  const ct = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [currentKey.version, iv.toString("base64url"), tag.toString("base64url"), ct.toString("base64url")].join(
    ".",
  );
}

export function decryptField(payload: string): string {
  const [version, ivB64, tagB64, ctB64] = payload.split(".");
  const key = findKey(version);
  if (!key) throw new Error("Kunci dekripsi tidak ditemukan untuk versi " + version);
  const decipher = createDecipheriv("aes-256-gcm", key.key, Buffer.from(ivB64, "base64url"));
  decipher.setAuthTag(Buffer.from(tagB64, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(ctB64, "base64url")), decipher.final()]).toString("utf8");
}

export function anonymizeIp(ip: string | undefined): string | null {
  if (!ip) return null;
  if (ip.includes(":")) {
    const parts = ip.split(":");
    return parts.slice(0, 4).join(":") + "::";
  }
  const parts = ip.split(".");
  if (parts.length === 4) return `${parts[0]}.${parts[1]}.${parts[2]}.0`;
  return sha256(ip).slice(0, 16);
}
