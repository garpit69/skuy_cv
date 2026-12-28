const COMMON_PASSWORDS = [
  "password",
  "123456",
  "12345678",
  "qwerty",
  "abc123",
  "monkey",
  "letmein",
  "dragon",
  "111111",
  "baseball",
  "iloveyou",
  "trustno1",
  "sunshine",
  "master",
  "welcome",
  "shadow",
  "ashley",
  "football",
  "jesus",
  "michael",
  "ninja",
  "mustang",
  "password1",
  "admin",
  "indonesia",
  "rahasia",
  "skuy2024",
];

const PATTERNS = [
  /^[0-9]+$/,
  /^[a-z]+$/,
  /^[A-Z]+$/,
  /^(.)\1+$/,
  /^(?:[a-z]+[0-9]+|[0-9]+[a-z]+)$/i,
];

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  lengthOk: boolean;
  varietyOk: boolean;
  notCommon: boolean;
}

/**
 * Penilaian kekuatan sandi heuristik (sisi klien, tanpa mengirim sandi).
 * Pemeriksaan kebocoran dilakukan terpisah via HIBP k-anonymity
 * (hanya 5 karakter pertama hash SHA-1 yang dikirim).
 */
export function assessPassword(password: string): PasswordStrength {
  const lengthOk = password.length >= 10;
  const classes =
    (/[a-z]/.test(password) ? 1 : 0) +
    (/[A-Z]/.test(password) ? 1 : 0) +
    (/[0-9]/.test(password) ? 1 : 0) +
    (/[^a-zA-Z0-9]/.test(password) ? 1 : 0);
  const varietyOk = classes >= 3;
  const lower = password.toLowerCase();
  const notCommon =
    !COMMON_PASSWORDS.some((c) => lower.includes(c)) &&
    !PATTERNS.some((r) => r.test(password)) &&
    password.length >= 8;

  let score = 0;
  if (password.length >= 8) score++;
  if (lengthOk && varietyOk) score++;
  if (notCommon) score++;
  if (password.length >= 14 && varietyOk && notCommon) score++;

  const labels = ["Sangat lemah", "Lemah", "Cukup", "Kuat", "Sangat kuat"];
  return {
    score: Math.min(4, score) as PasswordStrength["score"],
    label: labels[Math.min(4, score)],
    lengthOk,
    varietyOk,
    notCommon,
  };
}

const SHA1_IN_JS = async (text: string): Promise<string> => {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-1", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
};

export interface BreachCheckResult {
  pwned: boolean;
  occurrences: number;
}

/**
 * Cek kebocoran sandi via Have I Been Pwned dengan model k-anonymity:
 * hanya 5 karakter pertama SHA-1 yang dikirim ke server HIBP.
 */
export async function checkPasswordBreached(password: string): Promise<BreachCheckResult> {
  try {
    const hash = await SHA1_IN_JS(password);
    const prefix = hash.slice(0, 5);
    const suffix = hash.slice(5);
    const res = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      headers: { "Add-Padding": "true" },
    });
    if (!res.ok) return { pwned: false, occurrences: 0 };
    const body = await res.text();
    for (const line of body.split("\n")) {
      const [sfx, count] = line.trim().split(":");
      if (sfx === suffix) return { pwned: true, occurrences: Number(count) || 1 };
    }
    return { pwned: false, occurrences: 0 };
  } catch {
    return { pwned: false, occurrences: 0 };
  }
}
