import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "id.skuycv.app",
  appName: "Skuy_CV",
  // Web app produksi; untuk dev lokal ganti ke http://localhost:3000
  webDir: "www",
  android: {
    allowMixedContent: false,
  },
  ios: {
    contentInset: "always",
  },
  server: {
    // Deep link dari email (verifikasi OTP, reset sandi)
    androidScheme: "https",
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 800,
      backgroundColor: "#0f766e",
      showSpinner: false,
    },
    PushNotifications: {
      presentationOptions: ["badge", "sound", "alert"],
    },
  },
};

export default config;
