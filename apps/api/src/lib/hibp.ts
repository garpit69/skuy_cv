import { createHash } from "node:crypto";
import { config } from "../config.js";

/**
 * Cek kebocoran sandi server-side via HIBP k-anonymity:
 * hanya 5 karakter pertama SHA-1 yang dikirim ke layanan HIBP.
 */
export async function isPasswordBreached(password: string): Promise<boolean> {
  if (!config.HIBP_ENABLED) return false;
  try {
    const hash = createHash("sha1").update(password).digest("hex").toUpperCase();
    const prefix = hash.slice(0, 5);
    const suffix = hash.slice(5);
    const res = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      headers: { "Add-Padding": "true" },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return false;
    const body = await res.text();
    return body
      .split("\n")
      .some((line) => line.trim().split(":")[0] === suffix);
  } catch {
    return false;
  }
}
