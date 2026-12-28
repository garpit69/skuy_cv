# Panduan Build & Submit Aplikasi (Google Play & App Store)

Aplikasi Skuy_CV = PWA (`apps/web`) dibungkus **Capacitor** (`apps/mobile`).

## 0. Prasyarat

- Node 20+, JDK 17, Android Studio (SDK 34+), Xcode 15+ (macOS saja untuk iOS)
- Akun Google Play Developer ($25 sekali) dan Apple Developer ($99/tahun)
- Domain produksi dengan HTTPS (mis. `https://skuycv.id`) — WebView memuat situs produksi atau bundel aset lokal

## 1. Persiapan Proyek

```powershell
cd apps/mobile
npm install
npm run build:web          # build PWA ke out/ lalu disalin ke www/
npx cap add android        # sekali saja
npx cap add ios            # sekali saja (hanya di macOS)
npx cap sync
```

`capacitor.config.ts` penting:
- `appId: "id.skuycv.app"` — tidak boleh berubah setelah rilis pertama
- `webDir: "www"` (hasil build Next.js standalone statis untuk halaman publik; editor tetap memuat dari server via `server.url` atau strategi remote URL)
- `deepLink`: skema `skuycv://` + universal links `https://skuycv.id`
- Plugin: `StatusBar`, `SplashScreen`, `Share`, `PushNotifications`, `Preferences` (token di Keystore/Keychain)

## 2. Native & Keamanan (MASVS)

- **Token**: jangan simpan access token di storage persisten — gunakan cookie refresh SameSite=Strict via server dan simpan flag kecil di `Preferences` (Keychain/Keystore) bila perlu.
- **Certificate pinning**: aktifkan `SslPinning` pada permintaan ke domain API produksi.
- **Biometrik**: plugin Fingerprint/BiometricAuth untuk membuka aplikasi (opsional, default off).
- **Proteksi screenshot**: `FLAG_SECURE` pada layar pembayaran/verifikasi OTP.
- **Obfuscation**: aktifkan R8/ProGuard (Android) — otomatis pada build release; iOS: bitcode off, strip symbols.
- **Rahasia**: tidak ada API key di dalam bundle — semua lewat API server.

## 3. Build Android (.aab) & Signing

```powershell
cd apps/mobile/android
# Buat keystore sekali, simpan di tempat sangat aman (jangan di repo!):
keytool -genkey -v -keystore skuycv-release.keystore -alias skuycv -keyalg RSA -keysize 4096 -validity 10000
# Build AAB release:
.\gradlew bundleRelease
```

- `android/key.properties` berisi path keystore & password — **jangan di-commit** (sudah di .gitignore).
- `build.gradle`: `versionCode` +1 tiap rilis, `minSdk 24`, `targetSdk 34`.
- Uji: `.\gradlew installRelease` pada perangkat fisik.

## 4. Build iOS (.ipa)

1. Buka `apps/mobile/ios/App/App.xcworkspace` di Xcode
2. Signing & Capabilities: pilih Team, aktifkan Push Notifications, Associated Domains
3. `Product > Archive` → Distribute App → App Store Connect

## 5. Submit Google Play

1. Play Console → **Create app** (nama: Skuy_CV — CV Maker Indonesia)
2. Upload `.aab` ke Internal testing → uji → promote ke Production
3. Isi wajib:
   - **Data Safety**: deklarasi jujur — akun, nama, email, no HP (opsional), dokumen CV; enkripsi in-transit & at-rest; tombol hapus data tersedia
   - Kebijakan privasi: URL `https://skuycv.id/privacy`
   - Content rating questionnaire, kategori target: Productivity
   - Screenshots 1080×1920 min. 2, ikon 512×512, feature graphic 1024×500
   - Deskripsi ID + EN, termasuk kata kunci "cv, ats, cpns, lamaran kerja"
4. **Wajib**: tautan "Hapus akun saya" di dalam aplikasi (Settings → Hapus akun) — Google menolak aplikasi tanpa ini

## 6. Submit App Store

1. App Store Connect → New App → bundle id `id.skuycv.app`
2. Screenshot 6.7"/6.5", deskripsi, kata kunci, URL dukungan & privasi
3. **App Privacy** (nutrition label): Data Linked to You = Contact Info, User Content; deklarasi tidak menjual data
4. Uji IAP bila berlangganan via Apple (fee 15–30%) — alternatif: baca pedoman 3.1.3 tentang pembayaran eksternal
5. Review notes: akun demo `qa@skuycv.id` (sandi di 1Password tim) untuk reviewer

## 7. Banner "Pasang Aplikasi" di Web

- `apps/web` menampilkan banner PWA `beforeinstallprompt` (install langsung) + tombol "Dapatkan di Google Play / App Store" (deep link `skuycv.id/get` yang redirect sesuai OS via deteksi UA di `/get`).
- Smart App Banner iOS: `<meta name="apple-itunes-app" content="app-id=XXXX">`.

## 8. Rilis Berulang

- Android: `versionCode` naik, changelog, upload, staged rollout 20% → 100%
- iOS: `CFBundleShortVersionString` naik, review biasanya 1–3 hari
- Selalu jalankan E2E pada bundle release (bukan dev server)
