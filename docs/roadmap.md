# Roadmap Skuy_CV

## MVP (Fase 3 — telah diimplementasikan)

- Validasi interaktif pada register/login (ketersediaan email, kekuatan sandi + HIBP), OTP email, serta pemulihan sandi.
- Sesi perangkat + logout jarak jauh seketika (WS), daftar sesi aktif, event login.
- CRUD CV + autosave (debounce 800ms) + riwayat versi + pulihkan + duplikat + arsip.
- Editor lengkap: profil, ringkasan, pengalaman, pendidikan, skill, sertifikasi, proyek, organisasi, bahasa, referensi, bagian kustom.
- Live preview, 5 template (2 ATS, Harvard, Europass, CPNS/BUMN), kustomisasi tema (warna/font/skala/jarak), urutan bagian drag-and-drop + sembunyikan.
- Foto profil: crop tengah + kompresi klien, re-encode server, tampil/sembunyi.
- Indikator kelengkapan + estimasi jumlah halaman. Contoh isi (placeholder) di tiap kolom. `spellCheck` native ID/EN.
- Ekspor PDF (teks terseleksi) + TXT. Cetak. Bagikan tautan WhatsApp/LinkedIn.
- Mode tamu (localStorage) + migrasi saat daftar.
- PWA: manifest, service worker offline app-shell, banner pasang, antrean edit offline.
- Mobile-first responsif 360px→desktop, dark mode, WCAG dasar (fokus, kontras, label).

## V2 (Fase 4)

| Fitur | Status di repo ini | Catatan |
|---|---|---|
| Tautan publik + sandi + kedaluwarsa + matikan kapan saja | ✅ implementasi (`/p/:slug`) | slug acak 12 karakter |
| QR code | ✅ (klien, pustaka `qrcode`) | di dashboard tautan publik |
| Ekspor DOCX | ✅ (`docx`, editor-friendly) | |
| Optimasi ATS (skor kecocokan + kata kunci hilang) | ✅ | stemming sederhana + stopwords ID/EN; input teks atau URL (SSRF-safe fetch) |
| Impor CV (PDF/DOCX → teks → pemetaan terstruktur) | ✅ dasar | PDF/DOCX → teks terstruktur semi-otomatis; maping manual dibantu UI |
| AI writing assistant (jujur, menandai konten AI) | ⚠️ stub siap hubungkan | butuh `OPENAI_API_KEY`; prompt memaksa klaim terukur & menolak mengarang |
| Pemeriksa ejaan/tata bahasa tingkat lanjut | 🔜 | kandidat: LanguageTool self-host |
| Social login Google/Apple + Passkey + 2FA TOTP | 🔜 skema DB siap | prioritas berikutnya |
| Analitik funnel privasi-first | 🔜 | Plausible/PostHog self-host |

## V3 (Fase 5)

| Fitur | Status di repo ini | Catatan |
|---|---|---|
| Aplikasi Android/iOS (Capacitor) | ✅ scaffold + panduan | `apps/mobile`, `docs/store-guide.md` |
| Pelacak lamaran (kanban) | ✅ dasar | model `Application` + CRUD + UI ringkas |
| Panel admin | ✅ dasar | role ADMIN + endpoint metrik (wajib 2FA saat 2FA aktif) |
| Pembayaran lokal (Midtrans) | ⚠️ desain + stub | verifikasi signature; VA/QRIS/e-wallet via satu Snap |
| Notifikasi push | 🔜 | capacitor-push + web push |
| Terjemahan CV ID⇄EN bantuan AI | 🔜 | sama infrastruktur AI V2 |
| Simulasi wawancara, analisis celah skill | 🔜 | |

## Lepas-kode pasca-rilis (backlog)

- CRDT untuk konflik edit simultan.
- Sandbox parser file terpisah (container tanpa jaringan).
- ClamAV + WAF produksi + alerting Prometheus/Grafana.
- SBOM (syft) + signing image (cosign).
