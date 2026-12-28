# Checklist Pra-Rilis & Keamanan Pra-Produksi

Gunakan sebelum setiap rilis ke produksi.

## Fungsional

- [ ] `npm run typecheck` hijau di semua workspace
- [ ] `npm run test` hijau
- [ ] `npm audit --audit-level=high` tanpa temuan tinggi/kritis (atau dengan justifikasi tertulis)
- [ ] Gitleaks bersih (`gitleaks detect`)
- [ ] E2E happy-path: daftar → verifikasi OTP → buat CV → edit + autosave → unduh PDF (lokal & staging)
- [ ] Uji lintas browser: Chrome, Firefox, Safari (iOS + desktop), Samsung Internet
- [ ] Uji perangkat nyata 360px, 768px, 1440px
- [ ] Lighthouse (mobile) ≥ 90 untuk /, /dashboard, /editor

## SEO & privasi

- [ ] `robots.txt` dan `sitemap.xml` memakai domain produksi yang benar
- [ ] Sitemap hanya berisi halaman publik; halaman akun dan CV pribadi mengirim `noindex`
- [ ] Tautan berbagi CV tetap dapat dibuka langsung dan tidak terdaftar di sitemap

## Keamanan (harus di staging)

- [ ] TLS: hanya 1.2/1.3, HSTS aktif (preload submitted), sertifikat valid
- [ ] Skenario uji di `docs/security.md` §7 semuanya lulus
- [ ] Rate limit aktif: coba 50 req/dtk ke /auth/login dari 1 IP → 429
- [ ] Cookie: cek header `Set-Cookie` memiliki HttpOnly, Secure, SameSite=Strict
- [ ] Header: CSP API `default-src 'none'`; helmet lengkap; X-Frame-Options DENY
- [ ] Ganti semua rahasia dev (AUTH_SECRET, PEPPER, DATA_KEYS) dengan nilai produksi dari secret manager; rotasi kunci kolom jika perlu
- [ ] DB tidak terekspos publik (cek `nmap`/security group); user DB bukan superuser
- [ ] Backup terenkripsi terpasang + **uji pemulihan** sekali sebelum rilis (bukan hanya backup)
- [ ] `LoginEvent` & `AuditLog` mengalir ke log aggregator; alert anomali diaktifkan
- [ ] `/.well-known/security.txt` memuat kontak disclosure yang aktif
- [ ] Penetration test pihak ketiga minimal sekali sebelum rilis publik pertama (red team ringan: auth, IDOR, upload, XSS)
- [ ] Kebijakan privasi & syarat penggunaan final (UU PDP), alur hapus akun teruji end-to-end

## Infrastruktur

- [ ] DNS apex, `www`, dan `api` mengarah ke server; sertifikat TLS mencakup ketiga nama dan pembaruannya terjadwal
- [ ] Skema PostgreSQL sudah diterapkan setelah backup sebelum API menerima trafik
- [ ] Container berjalan non-root (`docker compose exec api id`)
- [ ] Image discan Trivy (HIGH/CRITICAL = 0)
- [ ] Skala uji beban: 200 pengguna virtual pada alur editor (autosave) — latensi p95 < 300 ms
- [ ] Monitoring up/down + alerting (UptimeRobot/Pingdom + Sentry/GlitchTip)
- [ ] Rencana respons insiden ditulis & disimulasikan (siapa menghubungi siapa)

## Store (lihat `docs/store-guide.md`)

- [ ] Aset ikon/screenshot/deskripsi siap (ID + EN)
- [ ] Data Safety (Google) & App Privacy (Apple) terisi jujur
- [ ] Penghapusan akun di dalam aplikasi teruji (wajib disetujui)
- [ ] Signing keystore/keychain dicadangkan (recovery aman)
- [ ] Uji build release pada perangkat nyata (bukan hanya emulator)
