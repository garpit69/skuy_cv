# Skuy_CV — apps/mobile

Aplikasi Android/iOS Skuy_CV berbasis **Capacitor 6** yang membungkus web app (Next.js PWA).

## Alur build

Semua perintah dijalankan **dari root monorepo**.

```bash
# 1. Build web + salin ke www/
npm run sync -w apps/mobile

# 2. Tambah platform (sekali saja)
cd apps/mobile && npx cap add android && npx cap add ios

# 3. Buka IDE native
npm run android -w apps/mobile   # Android Studio
npm run ios -w apps/mobile      # Xcode (hanya macOS)
```

## Catatan penting

- **APP_LINK_PREFIX** — aplikasi mobile menerima deep link untuk verifikasi email/reset sandi. Set di `apps/api/.env` dan daftarkan intent filter / associated domain.
- **Server live-reload saat dev:** ganti `webDir` ke URL dev atau jalankan `npx cap run android --external` dengan `server.url` di `capacitor.config.ts` menunjuk `http://<IP-LAPTOP>:3000` (pastikan sama jaringan).
- **Push notification** disiapkan lewat plugin `PushNotifications`; implementasi backend ada di roadmap V3.
- Id bundle: `id.skuycv.app` (Android) — sesuaikan dengan akun Play Console.

Lihat `docs/store-guide.md` untuk checklist rilis ke Play Store/App Store.
