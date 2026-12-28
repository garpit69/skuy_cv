import { config, isProd } from "../config.js";
import { logger } from "./logger.js";

export interface MailPayload {
  to: string;
  subject: string;
  html: string;
}

/**
 * Pengirim email. Produksi: Resend (https://resend.com).
 * Development tanpa kunci: konten dicetak ke log — jangan aktifkan di produksi.
 */
export async function sendEmail(payload: MailPayload): Promise<void> {
  if (!config.RESEND_API_KEY) {
    if (isProd) {
      logger.error("RESEND_API_KEY tidak diatur — email tidak terkirim di mode produksi");
      throw new Error("Email tidak dapat dikirim karena RESEND_API_KEY belum dikonfigurasi");
    }
    logger.warn(
      { to: payload.to, subject: payload.subject },
      "[DEV EMAIL] kirim email asli membutuhkan RESEND_API_KEY",
    );
    logger.info({ html: payload.html }, "[DEV EMAIL] isi");
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: config.MAIL_FROM,
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    logger.error({ status: res.status }, "Gagal mengirim email via Resend");
    throw new Error("Gagal mengirim email");
  }
}

export function otpEmailHtml(code: string, purposeLabel: string): string {
  return `<div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto">
  <h2 style="color:#0f766e">Skuy_CV</h2>
  <p>${purposeLabel}</p>
  <p style="font-size:32px;letter-spacing:8px;font-weight:bold">${code}</p>
  <p style="color:#6b7280">Kode berlaku 10 menit. Jangan bagikan kode ini kepada siapa pun,
  termasuk pihak yang mengaku dari Skuy_CV.</p>
</div>`;
}

export function resetPasswordEmailHtml(resetUrl: string): string {
  return `<div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto">
  <h2 style="color:#0f766e">Skuy_CV</h2>
  <p>Seseorang (mungkin Anda) meminta reset kata sandi.</p>
  <p><a href="${resetUrl}" style="background:#0f766e;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none">Reset kata sandi</a></p>
  <p style="color:#6b7280">Tautan berlaku 30 menit dan hanya bisa dipakai sekali.
  Abaikan email ini bila bukan permintaan Anda.</p>
</div>`;
}
