# API Skuy_CV — Daftar Endpoint

Base URL: `/api/v1`. Format respons: JSON `{ ok: true, data }` atau `{ ok: false, error: { code, message } }`.
Autentikasi: `Authorization: Bearer <accessToken>` (umur 10 menit) + cookie refresh `skuy_rt` (HttpOnly, SameSite=Strict, path `/api/v1/auth`).

## Auth & Sesi

| Metode | Path | Deskripsi | Proteksi |
|---|---|---|---|
| POST | `/auth/register` | Daftar; cek HIBP, kirim OTP email | rate limit ketat |
| POST | `/auth/login` | Login email/username + sandi; buat sesi | rate limit IP+akun, delay progresif, lockout |
| POST | `/auth/refresh` | Rotasi refresh token (deteksi reuse) | cookie + Origin check |
| POST | `/auth/logout` | Cabut sesi saat ini | cookie |
| POST | `/auth/logout-all` | Cabut semua sesi | Bearer |
| GET | `/auth/sessions` | Daftar sesi aktif (perangkat, IP, waktu) | Bearer |
| DELETE | `/auth/sessions/:id` | Cabut sesi lain → broadcast WS `session:revoked` | Bearer |
| GET | `/auth/check` | `?email=` / `?username=` pemeriksaan ketersediaan dengan jeda input di klien | rate limit |
| POST | `/auth/otp/request` | Kirim ulang OTP verifikasi email | cooldown 60 dtk |
| POST | `/auth/otp/confirm` | Konfirmasi OTP `{code}` | 5 percobaan |
| POST | `/auth/password/forgot` | Kirim tautan reset (respons selalu generik) | rate limit |
| POST | `/auth/password/reset` | `{token, newPassword}` → reset + revoke semua sesi | token sekali pakai 30 mnt |
| GET | `/me` | Profil pengguna saat ini | Bearer |
| DELETE | `/me` | Hapus akun (konfirmasi sandi, hard delete terjadwal 7 hari) | Bearer |

## CV

| Metode | Path | Deskripsi |
|---|---|---|
| GET | `/cvs` | Daftar CV milik pengguna (tanpa yang terarsip) |
| POST | `/cvs` | Buat CV (dukung migrasi data tamu via `guestData`) |
| GET | `/cvs/:id` | Detail satu CV |
| PATCH | `/cvs/:id` | Simpan perubahan (autosave/REST); `revision` untuk optimistic concurrency |
| DELETE | `/cvs/:id` | Hapus permanen |
| POST | `/cvs/:id/duplicate` | Duplikat CV |
| PATCH | `/cvs/:id/archive` | Arsipkan / pulihkan |
| GET | `/cvs/:id/versions` | Riwayat versi |
| POST | `/cvs/:id/versions` | Buat snapshot versi manual |
| POST | `/cvs/:id/versions/:versionId/restore` | Pulihkan versi |
| POST | `/cvs/:id/export` | `{format: "pdf" \| "txt" \| "docx"}` |
| PATCH | `/cvs/:id/share` | (V2) atur tautan publik: slug, sandi, kedaluwarsa, aktif/mati |

## Publik (V2, tanpa login)

| Metode | Path | Deskripsi |
|---|---|---|
| GET | `/public/cvs/:slug` | Tampilkan CV publik (hormati sandi & kedaluwarsa) |

## Analisis (V2)

| Metode | Path | Deskripsi |
|---|---|---|
| POST | `/ats/score` | `{cvId, jobDescription \| jobUrl}` → skor kecocokan, kata kunci hilang |
| POST | `/ai/improve-bullet` | Saran pencapaian terukur (butuh kunci AI; menandai konten AI) |
| POST | `/import/cv` | Unggah PDF/DOCX → ekstraksi teks → pemetaan ke data terstruktur |

## Lain-lain

| Metode | Path | Deskripsi |
|---|---|---|
| POST | `/uploads/photo` | multipart foto (validasi magic byte, sharp re-encode, EXIF dibuang) |
| GET | `/uploads/:id` | Ambil foto (hanya pemilik) |
| GET | `/health` | Health check (tanpa auth) |
| GET | `/.well-known/security.txt` | Kebijakan responsible disclosure |

## WebSocket `/ws` (Socket.IO)

Handshake: `auth: { token: <accessToken JWT> }`. Server bergabung ke room `user:{userId}`.

| Arah | Event | Payload / Tujuan |
|---|---|---|
| C→S | `cv:update` | `{cvId, data, theme, sectionOrder, revision}` → ack `{ok, revision}` |
| S→C | `cv:updated` | `{cvId, data, theme, sectionOrder, revision, by}` ke perangkat lain |
| S→C | `session:revoked` | `{sessionId}` → klien logout seketika |
| S→C | `presence:state` | `{devices}` jumlah perangkat online |
| S→C | `cv:sync-conflict` | `{cvId, revision, data}` bila revisi ketinggalan |
