# Kebijakan & Checklist Keamanan Skuy_CV

Acuan: OWASP Top 10 (2021), OWASP ASVS Level 2, OWASP MASVS (mobile), UU PDP No. 27/2022.
Status: ✅ = telah diimplementasikan di kode · 🔜 = dijadwalkan (lihat `roadmap.md`).

## 1. Autentikasi & Sesi

- ✅ Hash sandi **Argon2id** (memory 64 MB, iterations 3, parallelism 1) + **pepper** dari environment (`AUTH_PEPPER`), disimpan hanya di secret manager/env, tidak pernah di repo.
- ✅ Cek kata sandi bocor via **HIBP k-anonymity** (klien saat mengetik + server saat register/reset).
- ✅ Access token JWT **10 menit** (HS256, `sub`, `sid`, `role`) dikirim via header — tidak disimpan di localStorage.
- ✅ Refresh token **opaque 48 byte acak**, hanya disimpan sebagai **sha256 hash** di DB, dikirim via cookie `HttpOnly; Secure; SameSite=Strict; Path=/api/v1/auth`.
- ✅ **Rotasi refresh token** dengan deteksi reuse: token lama dipakai ulang → sesi dicabut + audit.
- ✅ Rate limit login per IP dan per akun (Redis), **penundaan progresif** (2^n, maks 8 dtk), **lockout sementara** setelah 10 gagal (15 mnt).
- ✅ **Anti user enumeration**: pesan error seragam; verifikasi terhadap dummy hash bila akun tidak ada (waktu respons konstan); forgot-password selalu 200.
- ✅ Sesi terikat perangkat (device, UA, IP ter-hash); **revoke sesi** per-id dan semua sesi; invalidasi semua sesi saat sandi berubah; revoke seketika via WS `session:revoked`.
- ✅ OTP 6 digit: hash sha256+pepper, kedaluwarsa 10 mnt, maks 5 percobaan, cooldown kirim ulang 60 dtk.
- ✅ Reset sandi: token sekali pakai, kedaluwarsa 30 mnt, dipilih dari 32 byte CSPRNG.
- 🔜 CAPTCHA adaptif (Turnstile) saat indikasi serangan — dipicu setelah N kegagalan (V2).
- 🔜 OAuth Google/Apple, Passkey/WebAuthn, 2FA TOTP + kode cadangan (V2; skema & endpoint sudah disiapkan).
- ✅ 2FA **wajib untuk akun ADMIN** (V3, middleware cek `twoFactorEnabled`).

## 2. Perlindungan Aplikasi (API Node.js)

- ✅ Validasi & sanitasi **semua** input via Zod di server (middleware `validate`); allowlist; body limit 2 MB (`100KB` untuk auth).
- ✅ **ORM Prisma** dengan query terparameter — tanpa konkatenasi SQL.
- ✅ Anti XSS: React escaping; API tidak pernah merender HTML dari input pengguna; template CV hanya render teks yang di-escape React.
- ✅ Anti CSRF: cookie SameSite=Strict + **verifikasi Origin/Referer** untuk rute berbasis cookie (refresh/logout); rute lain memakai Bearer token.
- ✅ Header keamanan (helmet): HSTS, X-Content-Type-Options, X-Frame-Options=deny, Referrer-Policy=no-referrer, Permissions-Policy minimal, CSP ketat pada API (`default-src 'none'`).
- ✅ CORS allowlist ketat dari env `WEB_ORIGIN` (tanpa wildcard, credentials diizinkan hanya untuk origin tsb).
- ✅ Rate limiting global + per-endpoint (Redis; fallback memori di dev).
- ✅ **IDOR**: setiap endpoint CV/unggah memeriksa kepemilikan (`userId`); ID UUID non-berurutan.
- ✅ Anti mass assignment: Zod memilih field secara eksplisit (`.strict()` di rute auth).
- ✅ Unggah foto: batas 5 MB, **validasi magic byte** (JPEG/PNG/WebP) bukan hanya MIME, nama file acak UUID, disimpan **di luar web root** di folder privat, **re-encode via sharp** (EXIF/metadata dibuang, resize maks 600px), disajikan hanya via endpoint ber-autentikasi dengan cek kepemilikan.
- ✅ Rendering PDF: HTML hanya dari template internal (tanpa input HTML mentah dari pengguna); timeout & semaphore.
- ✅ Error handler tidak membocorkan stack trace/detail internal di produksi (pino log lengkap di server).
- ✅ Logging terstruktur (pino) + **audit log** (login, gagal login, ubah sandi, ekspor, hapus data, revoke sesi) tanpa data sensitif.
- 🔜 ClamAV untuk unggahan (V2, dijalankan sebagai service samping di compose).
- 🔜 PDF/DOCX parsing import di sandbox terisolasi tanpa jaringan (V2 — implementasi V2 memakai parser murni JS dengan timeout, tetap dijadwalkan ke container terpisah).
- 🔜 SSRF guard untuk `jobUrl` (V2): allowlist skema, blokir IP privat/metadata, batas ukuran & timeout. *(implementasi `safeFetch` sudah di `apps/api/src/lib/safeFetch.ts`)*.

## 3. Data & Kriptografi

- ✅ TLS 1.2+ wajib (HSTS di nginx; HSTS preload saat rilis publik).
- ✅ **Enkripsi tingkat kolom** AES-256-GCM untuk data sensitif (no. HP) dengan kunci terpisah `DATA_KEYS` (versi kunci, mendukung rotasi).
- ✅ Rahasia hanya via environment/secret manager; `.env.example` tanpa nilai asli; Gitleaks di CI.
- ✅ Minimisasi data: tidak menyimpan tanggal lahir/alamat penuh kecuali diisi pengguna; mode privasi menyembunyikannya di versi publik.
- ✅ Hapus akun mandiri (hard delete terjadwal ≤ 7 hari; cleanup periodik).
- 🔜 Enkripsi backup at rest + uji pemulihan berkala (opsional infra, lihat release-checklist).

## 4. Infrastruktur & DevSecOps

- ✅ Container non-root, image dasar resmi; docker-compose tersegmentasi; DB tidak terekspos publik (bind 127.0.0.1 di dev).
- ✅ CI (GitHub Actions): typecheck, unit test, `npm audit`, Gitleaks, CodeQL, build & scan image Trivy.
- 🔜 SAST/DAST penuh (Semgrep rules kustom, OWASP ZAP baseline) — workflow stub disediakan.
- 🔜 WAF produksi (Cloudflare/ModSecurity) di depan nginx.
- 🔜 Monitoring & alerting anomali login (siap: tabel `LoginEvent`).

## 5. Mobile (MASVS)

- ✅ Desain: token hanya di memori; refresh cookie via WebView dengan SameSite=Strict; tidak ada rahasia di bundle.
- 🔜 Certificate pinning, biometrik (Keychain/Keystore), proteksi screenshot layar sensitif, obfuscation rilis — scaffold di `apps/mobile` + panduan `docs/store-guide.md`.

## 6. Kepatuhan & Kepercayaan (UU PDP)

- ✅ Kebijakan privasi & syarat penggunaan (draft di `apps/web/src/app/privacy` & `terms`).
- ✅ Persetujuan eksplisit untuk fitur AI (opt-in per permintaan; data yang dikirim: hanya teks bagian terkait, tanpa identitas).
- ✅ Export & hapus data mandiri; audit log akses data.
- 🔜 DPO & proses permintaan subjek data formal (organisasi, di luar kode).

## 7. Uji Keamanan Otomatis

Skenario yang harus selalu hijau di CI/lokal (`apps/api/src/__tests__`, `apps/web/e2e`):
1. Login dengan sandi salah 5× → delay progresif terpicu; 10× → lockout.
2. Akses CV milik pengguna lain → 404 (bukan 403, anti enumeration).
3. Refresh token bekas (rotasi kedua) → 401 + sesi dicabut.
4. Unggah file dengan ekstensi .jpg tapi konten PHP/ELF → 415.
5. Body > limit → 413. Rate limit → 429 dengan header Retry-After.
6. XSS: nama berisi `<script>` dirender escaped di template & PDF.
7. Origin asing pada /auth/refresh → 403.
