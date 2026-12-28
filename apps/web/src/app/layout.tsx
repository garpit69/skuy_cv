import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import { I18nProvider } from "@/lib/i18n";
import { PwaRegister } from "@/components/PwaRegister";
import { InstallBanner } from "@/components/InstallBanner";
import { SiteFrame } from "@/components/SiteFrame";
import { ScrollEffects } from "@/components/ScrollEffects";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://skuycv.id"),
  title: {
    default: "Skuy_CV — CV Maker Indonesia, ramah ATS, gratis",
    template: "%s | Skuy_CV",
  },
  description:
    "Buat CV profesional dalam 10 menit: pratinjau langsung, 13 template berkategori (ATS, Kreatif, Casual, CPNS/BUMN), pemeriksaan kesiapan ATS, ekspor PDF/DOCX, dan template wording lamaran.",
  applicationName: "Skuy_CV",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    title: "Skuy_CV — CV Maker Indonesia",
    description:
      "Buat CV profesional ramah ATS dalam 10 menit. Pratinjau CV, ekspor PDF & DOCX, dan sinkronisasi otomatis.",
    locale: "id_ID",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#496e52",
  width: "device-width",
  initialScale: 1,
};

// Inline script: inisialisasi tema gelap sebelum render (avoid FOUC)
const themeInitScript = `
try {
  var stored = localStorage.getItem("skuy-theme");
  var dark = stored ? stored === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  if (dark) document.documentElement.classList.add("dark");
} catch (e) {}
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        {/* Self-hosted Onest — no CDN, CSP-safe */}
        <link rel="preload" as="style" href="/fonts/onest.css" />
        <link rel="stylesheet" href="/fonts/onest.css" />

        {/* Theme init — eliminates dark-mode flash */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Langsung ke konten
        </a>
        <AuthProvider>
          <I18nProvider>
            <SiteFrame>
              {children}
            </SiteFrame>
          </I18nProvider>
        </AuthProvider>
        <InstallBanner />
        <PwaRegister />
        <ScrollEffects />
      </body>
    </html>
  );
}
