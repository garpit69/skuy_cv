# Skuy_CV 🇮🇩

**CV Maker modern untuk pencari kerja Indonesia** — pratinjau langsung, template ramah ATS (termasuk format CPNS/BUMN), ekspor PDF/DOCX, sinkronisasi otomatis lintas perangkat, dan PWA yang bisa dipasang di HP.

> Status: MVP (Fase 1) selesai — detail roadmap ada di [`docs/roadmap.md`](docs/roadmap.md).

## Fitur utama

| Fitur | Status |
|---|---|
| Editor CV terstruktur + pratinjau langsung | ✅ MVP |
| 13 template CV untuk kategori ATS, Kreatif, CPNS/BUMN, dan Global | ✅ MVP |
| Mode tamu (tanpa daftar, data pindah otomatis saat daftar) | ✅ MVP |
| Ekspor PDF (Playwright), TXT, DOCX | ✅ MVP |
| Akun: register + OTP email, login, refresh-token rotasi + deteksi reuse | ✅ MVP |
| Autosave + riwayat versi + restore | ✅ MVP |
| Sinkronisasi multi-perangkat (Socket.IO, optimistic concurrency) | ✅ MVP |
| Foto profil (crop persegi otomatis, EXIF dibuang, private access) | ✅ MVP |
| Tautan berbagi publik + proteksi sandi + QR | ✅ MVP |
| Pelacak lamaran (job tracker) | ✅ MVP |
| Keamanan: Argon2id, HIBP, rate limit, audit log, enkripsi kolom | ✅ MVP |
| PWA: offline shell, install prompt, manifest | ✅ MVP |
| Analisis skor ATS, impor PDF/DOCX, bantuan AI (opt-in) | 🚧 V2 |
| Aplikasi mobile (Capacitor) | 🚧 V3 (scaffold siap) |

## Arsitektur singkat

```
Monorepo npm
├── apps/
│   ├── api      Express + TS + Prisma + Socket.IO (port 4000)
│   ├── web      Next.js 14 (App Router) + Tailwind, PWA (port 3000)
│   └── mobile   Capacitor 6 (membungkus apps/web)
├── packages/
│   ├── shared     Skema Zod CV + util (completion, HIBP, plain-text)
│   ├── templates  13 template CV (React, dipakai web & PDF server)
│   └── ui         Komponen dasar Tailwind
├── infra/        docker-compose produksi (Postgres, Redis, nginx)
└── docs/         Arsitektur, API, keamanan, roadmap, checklist rilis
```

Dokumen lengkap: [`docs/architecture.md`](docs/architecture.md) · [`docs/api.md`](docs/api.md) · [`docs/security.md`](docs/security.md)

## Menjalankan secara lokal (tanpa Docker)

Prasyarat: **Node 20+** dan npm. (Docker/pnpm tidak wajib — dev memakai SQLite + fallback rate-limit in-memory.)

```bash
# 1. Install dependency semua workspace
npm install

# 2. Siapkan database dev (SQLite file di apps/api)
npm run db:push

# 3. Browser untuk ekspor PDF Server (DOCX/TXT tidak memerlukannya)
# Windows PowerShell, dari root project:
Push-Location apps\api
npx playwright install chromium
Pop-Location
# Linux/macOS:
# cd apps/api && npx playwright install chromium && cd ../..

# 4. Salin env API (semua nilai opsional di dev — secret dev digenerate otomatis)
copy apps\api\.env.example apps\api\.env   # Windows
# cp apps/api/.env.example apps/api/.env   # Linux/macOS

# 5. Jalankan semua (shared, templates, api, web)
npm run dev
```

- **Web:** http://localhost:3000
- **API:** http://localhost:4000/api/v1 (WS di `/ws`)

Mode dev otomatis: SQLite (`file:./dev.db`), secret acak yang di-generate ulang tiap restart (sesi tidak survive restart — wajar di dev), OTP email dicetak ke log console.

### Perintah penting

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Semua service (concurrently) |
| `npm run dev:api` / `dev:web` | Satu service saja |
| `npm test` | Unit test (shared + api) |
| `npm run typecheck` | TypeScript semua workspace |
| `npm run build` | Build produksi semua workspace |
| `npm run db:push` | Sinkron skema SQLite dev |
| `npm run db:push:pg` | Skema PostgreSQL (staging/prod) |
| `npm run db:studio` | Prisma Studio |

## Deploy produksi (Docker)

```bash
cd infra
mkdir -p secrets
DB_PASSWORD="$(node -p "require('crypto').randomBytes(32).toString('hex')")"
AUTH_SECRET="$(node -p "require('crypto').randomBytes(48).toString('hex')")"
AUTH_PEPPER="$(node -p "require('crypto').randomBytes(32).toString('hex')")"
DATA_KEYS="v1:$(node -p "require('crypto').randomBytes(32).toString('hex')")"
RESEND_API_KEY="re_..." # Ganti dengan API key Resend aktif
printf '%s\n' "DB_PASSWORD=$DB_PASSWORD" "AUTH_SECRET=$AUTH_SECRET" "AUTH_PEPPER=$AUTH_PEPPER" "DATA_KEYS=$DATA_KEYS" "RESEND_API_KEY=$RESEND_API_KEY" > .env
printf '%s' "$DB_PASSWORD" > secrets/db_password.txt
```

PowerShell Windows (dijalankan dari folder `infra`):

```powershell
New-Item -ItemType Directory -Force secrets | Out-Null
$dbPassword = node -p "require('crypto').randomBytes(32).toString('hex')"
$authSecret = node -p "require('crypto').randomBytes(48).toString('hex')"
$authPepper = node -p "require('crypto').randomBytes(32).toString('hex')"
$dataKeys = node -p "'v1:' + require('crypto').randomBytes(32).toString('hex')"
$resendApiKey = "re_..." # Ganti dengan API key Resend aktif
@(
  "DB_PASSWORD=$dbPassword"
  "AUTH_SECRET=$authSecret"
  "AUTH_PEPPER=$authPepper"
  "DATA_KEYS=$dataKeys"
  "RESEND_API_KEY=$resendApiKey"
) | Set-Content -Path .env -Encoding ascii
[System.IO.File]::WriteAllText("$PWD\secrets\db_password.txt", $dbPassword)
```

Setelah secret dibuat satu kali, arahkan DNS `skuycv.id`, `www.skuycv.id`, dan `api.skuycv.id` ke server, lalu terbitkan sertifikat TLS sebelum menjalankan Compose. Contoh berikut dijalankan dari folder `infra` pada server Linux; ganti email contoh dengan alamat yang aktif:

```bash
mkdir -p certbot/conf certbot/www
docker run --rm -p 80:80 \
  -v "$PWD/certbot/conf:/etc/letsencrypt" \
  -v "$PWD/certbot/www:/var/www/certbot" \
  certbot/certbot certonly --standalone \
  -d skuycv.id -d www.skuycv.id -d api.skuycv.id \
  --email admin@skuycv.id --agree-tos --no-eff-email

docker compose build
docker compose run --rm api npm run db:push:pg
docker compose up -d
```

Certbot memperbarui sertifikat dengan webroot; jadwalkan perintah berikut di cron/systemd timer dan reload Nginx setelah pembaruan:

```bash
docker run --rm \
  -v "$PWD/certbot/conf:/etc/letsencrypt" \
  -v "$PWD/certbot/www:/var/www/certbot" \
  certbot/certbot renew --webroot -w /var/www/certbot
docker compose exec nginx nginx -s reload
```

`db:push:pg` menyiapkan/mencocokkan skema untuk deployment ini. Cadangkan database sebelum perubahan skema pada rilis berikutnya; perubahan produksi yang berisiko perlu ditinjau sebelum diterapkan.

Tanpa Docker: set `NODE_ENV=production`, `DATABASE_URL`, `REDIS_URL`, `AUTH_SECRET`, `AUTH_PEPPER`, `DATA_KEYS`, `WEB_ORIGIN`, `WEB_URL`, `COOKIE_SECURE=true`, dan `RESEND_API_KEY`, lalu jalankan `npm run start -w apps/api` di belakang nginx (contoh konfigurasi di `infra/nginx/nginx.conf`).

> ⚠️ Jalankan pembuatan secret hanya saat setup pertama. Pertahankan `infra/.env` dan `infra/secrets/db_password.txt` untuk deployment berikutnya; jangan commit atau membagikannya. `DB_PASSWORD`, `AUTH_SECRET`, `AUTH_PEPPER`, `DATA_KEYS`, dan `RESEND_API_KEY` **wajib** di produksi. Simpan backup `DATA_KEYS` (data terenkripsi tidak bisa dibaca tanpa kuncinya).

## Kandidat demo gratis: Railway + Neon

Konfigurasi Docker yang sudah ada dapat dipakai untuk menguji Railway Free tanpa kartu: buat dua service dari repository yang sama, arahkan keduanya ke root repository, lalu atur `RAILWAY_DOCKERFILE_PATH` masing-masing ke `/infra/web.Dockerfile` dan `/infra/api.Dockerfile`. Railway menyediakan subdomain `*.up.railway.app`; domain kustom sendiri tidak termasuk gratis. Gunakan subdomain Railway untuk kedua service, bukan Vercel untuk web dan Railway untuk API, agar origin frontend/API tetap satu site untuk cookie refresh yang `SameSite=Strict`.

Urutan setup:

1. Buat PostgreSQL di Neon Free. Buat service `Web` dan `API` di Railway yang terhubung ke branch repository Anda.
2. Pada service `API`, set `RAILWAY_DOCKERFILE_PATH=/infra/api.Dockerfile`, tambahkan volume dengan mount path `/data`, dan set variabel:
   - `NODE_ENV=production`
   - `DATABASE_URL` ke connection string Neon
   - `AUTH_SECRET`, `AUTH_PEPPER`, dan `DATA_KEYS` ke rahasia unik yang dibuat lokal
   - `WEB_ORIGIN` dan `WEB_URL` ke origin HTTPS subdomain service Web, tanpa path
   - `CORS_ORIGINS` ke origin Web yang sama
   - `COOKIE_SECURE=true`
   - `STORAGE_DIR=/data/storage`
   - `EXPORT_MAX_CONCURRENT=1`
   - `RESEND_API_KEY` dan `MAIL_FROM` dari pengirim email yang sudah diverifikasi
3. Jika Railway melaporkan permission error pada volume untuk image API yang berjalan sebagai `pwuser`, dokumentasi Railway menyarankan `RAILWAY_RUN_UID=0`. Ini menjalankan service sebagai root; gunakan hanya bila diperlukan dan pertimbangkan implikasi keamanannya.
4. Pada service `Web`, set `RAILWAY_DOCKERFILE_PATH=/infra/web.Dockerfile`. Setelah Railway memberi subdomain untuk Web dan API, set build/runtime variables `NEXT_PUBLIC_API_URL=https://<API-domain>/api/v1`, `NEXT_PUBLIC_WS_URL=https://<API-domain>`, serta `NEXT_PUBLIC_SITE_URL=https://<Web-domain>`, lalu redeploy Web.
5. Siapkan schema database **sekali** terhadap database Neon yang benar. Di PowerShell, set `$env:DATABASE_URL = '<Neon connection string>'` lalu jalankan `npm run db:push:pg --workspace=apps/api` dari root repository; hapus variabel setelah selesai dengan `Remove-Item Env:DATABASE_URL`. Jangan menaruh connection string di file atau menjalankan `db:push` otomatis pada setiap restart.
6. Tambahkan health check API `/health`. Uji registrasi dan penerimaan OTP, login/refresh, dashboard admin, edit CV dan Socket.IO, unggah foto, serta PDF Server/DOCX/TXT.

Ini hanya **kandidat uji demo**, bukan jaminan semua fitur akan stabil di paket gratis. Railway Free membatasi setiap service hingga 0,5 GB RAM, tidur saat idle, dan hanya menyediakan volume 0,5 GB; pembuatan PDF memakai Chromium dan berisiko kehabisan memori atau gagal pada batas ini. Pengunjung pertama juga dapat mengalami cold start. Neon Free memiliki batas pemakaian dan dapat scale-to-zero. Email OTP memerlukan kunci Resend serta alamat `MAIL_FROM` yang diverifikasi; tanpa pengirim email yang berfungsi, registrasi normal tidak lengkap. Jangan masukkan rahasia ke GitHub, Vercel, atau chat—isi hanya pada dashboard provider.

## Keamanan & privasi (ringkas)

- Kata sandi: Argon2id (64 MB) + pepper server; cek kebocoran HIBP (k-anonymity).
- Sesi: refresh token rotasi tiap permintaan + deteksi reuse (revoke otomatis), access JWT 10 menit di memori.
- Enkripsi AES-256-GCM untuk kolom sensitif akun (mis. nomor HP akun / 2FA), kunci berversi (rotasi tanpa downtime). Nomor HP pada isi CV tersimpan di dalam data CV milik pengguna.
- Upload foto: magic-byte validation, re-encode sharp (EXIF dibuang), akses privat per pengguna.
- Rate limit per IP & per user (Redis, fallback memori), audit log, security.txt.
- Kepatuhan UU PDP: halaman privasi/hak hapus data 7 hari.

Laporan kerentanan: lihat `/.well-known/security.txt` pada API produksi.

## Struktur panduan lainnya

- [`docs/api.md`](docs/api.md) — kontrak endpoint lengkap
- [`docs/security.md`](docs/security.md) — checklist OWASP ASVS L2
- [`docs/release-checklist.md`](docs/release-checklist.md) — langkah rilis
- [`docs/store-guide.md`](docs/store-guide.md) — rilis Play Store/App Store
- [`apps/mobile/README.md`](apps/mobile/README.md) — build aplikasi mobile

---

Dibuat dengan ❤️ untuk pencari kerja Indonesia. Kontribusi & issue dipersilakan.
