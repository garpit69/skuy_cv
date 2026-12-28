"use client";

import Link from "next/link";
import { useState } from "react";
import { PageLoader } from "@/components/landing/PageLoader";
import { LiquidReveal } from "@/components/landing/LiquidReveal";
import { TemplateGallery } from "@/components/landing/TemplateGallery";
import { Faq } from "@/components/landing/Faq";
import { RequestModal } from "@/components/landing/RequestModal";
import { useI18n } from "@/lib/i18n";

type ShowcaseTab = "screening" | "wording" | "photo";
type WordingPreviewTab = "whatsapp" | "email" | "linkedin";

export default function LandingPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [showcaseTab, setShowcaseTab] = useState<ShowcaseTab>("screening");
  const [wordingPreview, setWordingPreview] = useState<WordingPreviewTab>("whatsapp");
  const { t, lang } = useI18n();
  const isEn = lang === "en";

  const exportFormats = [
    { name: "PDF", desc: isEn ? "Locked & ready to submit" : "Terkunci & siap kirim" },
    { name: "DOCX", desc: isEn ? "Editable Word format" : "Format Word yang dapat diedit" },
    { name: "TXT", desc: isEn ? "Plain text ATS format" : "Format teks murni ATS" },
    { name: isEn ? "Public Link" : "Tautan Publik", desc: isEn ? "Share via personal link" : "Bagikan via link pribadi" },
    { name: isEn ? "QR Code" : "Kode QR", desc: isEn ? "Instant scan on mobile" : "Pindai instan di ponsel" },
  ];

  const createSteps = [
    { number: "01", title: t("step1") },
    { number: "02", title: isEn ? "Pick Category (ATS / Creative)" : "Pilih Kategori (ATS / Kreatif)" },
    { number: "03", title: isEn ? "ATS Readiness Check" : "Pemeriksaan Kesiapan ATS" },
    { number: "04", title: t("step4") },
  ];

  const stats = [
    {
      value: "13",
      label: isEn ? "Curated Templates" : "Template Terkurasi",
      desc: isEn ? "ATS, creative, casual, and CPNS/BUMN formats" : "Kategori ATS, Kreatif, Casual, dan CPNS/BUMN",
    },
    {
      value: isEn ? "ATS" : "ATS",
      label: isEn ? "Readable Structure" : "Struktur Terbaca",
      desc: isEn ? "Selectable text with a clear reading order" : "Teks dapat dipilih dengan urutan baca yang jelas",
    },
    {
      value: "5",
      label: isEn ? "Wording Formats" : "Format Wording Lamar",
      desc: isEn ? "WhatsApp, Email, Cover Letter, LinkedIn DM & Follow-up" : "WhatsApp HRD, Email, Cover Letter, LinkedIn DM & Follow-up",
    },
    {
      value: "Rp 0",
      label: isEn ? "Hidden Cost" : "Biaya Tersembunyi",
      desc: isEn ? "Core CV tools and exports available at no cost" : "Fitur inti dan ekspor dokumen tersedia tanpa biaya",
    },
  ];

  const comparisonRows = [
    {
      feature: isEn ? "ATS & Creative Categorized Templates" : "Kategori Template Jelas (ATS · Kreatif · CPNS)",
      skuy: isEn ? "13 Templates (Categorized)" : "13 Template Berkategori",
      manual: isEn ? "Manual setup from scratch" : "Susun manual dari nol",
      paid: isEn ? "Limited to paid tier" : "Banyak yang terkunci pro",
    },
    {
      feature: isEn ? "ATS Readiness Score & Keyword Check" : "Skor Kesiapan ATS & Kecocokan Kata Kunci",
      skuy: isEn ? "Instant Score + Tips" : "Skor Instan + Tips",
      manual: isEn ? "No screening check" : "Tidak tersedia",
      paid: isEn ? "Requires paid upgrade" : "Harus langganan berbayar",
    },
    {
      feature: isEn ? "Creative Templates with ATS-Friendly Structure" : "Template Kreatif dengan Struktur Ramah ATS",
      skuy: isEn ? "Yes (Linear DOM Engine)" : "Ya (Struktur Teks Linier)",
      manual: isEn ? "Often fails parser (graphics)" : "Sering gagal terbaca mesin",
      paid: isEn ? "Partial support" : "Sebagian saja",
    },
    {
      feature: isEn ? "Application Wording Templates" : "Template Wording Lamaran (WA, Email, LinkedIn)",
      skuy: isEn ? "Built-in & Auto-Synced" : "Otomatis Sinkron Data CV",
      manual: isEn ? "Copy-paste manually" : "Ketik ulang manual",
      paid: isEn ? "Separate add-on" : "Biasanya fitur terpisah",
    },
    {
      feature: isEn ? "PDF / DOCX / TXT Export Without Watermark" : "Unduh PDF / DOCX / TXT Bebas Watermark",
      skuy: isEn ? "Free Core Features" : "Fitur Inti Gratis",
      manual: isEn ? "Manual formatting issues" : "Sering berantakan saat cetak",
      paid: isEn ? "Watermark on free export" : "Ada watermark / berbayar",
    },
  ];

  const wordingSamples: Record<WordingPreviewTab, string> = isEn
    ? {
        whatsapp: `Hello Hiring Team at PT Maju Digital.\n\nMy name is *Rizky Pratama*. I noticed the *Product Designer* opening on *LinkedIn* and would love to apply.\n\nPreviously as a UI/UX Designer at Studio Karsa, I improved checkout conversion by 28% across 400k+ monthly active users.\n\nI have attached my ATS-ready CV and portfolio link. Thank you for your consideration!`,
        email: `Subject: Application for Product Designer — Rizky Pratama\n\nDear Hiring Team,\nPT Maju Digital\n\nI am writing to submit my application for the Product Designer role advertised on LinkedIn. With hands-on expertise in Figma, Design Systems, and User Research, I look forward to contributing measurable product outcomes.\n\nAttached please find my Curriculum Vitae (CV) for your review.\n\nSincerely,\nRizky Pratama`,
        linkedin: `Hi Hiring Team, hope your week is going well!\n\nI just applied for the Product Designer role at PT Maju Digital via LinkedIn. Over the last 3 years, I have led end-to-end product design in Figma and usability testing.\n\nWould love to connect and discuss how my background aligns with your team. Thank you!`,
      }
    : {
        whatsapp: `Selamat pagi/siang, Bapak/Ibu Tim Rekrutmen PT Maju Digital.\n\nPerkenalkan, saya *Rizky Pratama*. Sehubungan dengan informasi lowongan kerja pada *LinkedIn* untuk posisi *Product Designer*, saya bermaksud mengajukan lamaran.\n\nSaya memiliki pengalaman sebagai UI/UX Designer di Studio Karsa dengan peningkatan konversi produk sebesar 28% dan penguasaan Figma serta Design System.\n\nBersama pesan ini saya lampirkan berkas CV PDF bebas watermark. Terima kasih atas waktu Bapak/Ibu.`,
        email: `Subjek: Lamaran Pekerjaan — Product Designer — Rizky Pratama\n\nYth. Bapak/Ibu Tim Rekrutmen\nPT Maju Digital\nDi tempat\n\nDengan hormat,\nSehubungan dengan informasi lowongan kerja untuk posisi Product Designer melalui LinkedIn, bersama surat elektronik ini saya bermaksud mengajukan permohonan kerja.\n\nSebagai bahan pertimbangan, turut saya lampirkan CV terbaru serta tautan portofolio.\n\nHormat saya,\nRizky Pratama`,
        linkedin: `Halo Bapak/Ibu Tim Rekrutmen, semoga dalam keadaan sehat.\n\nPerkenalkan, saya Rizky Pratama. Saya baru saja mengirimkan lamaran untuk posisi Product Designer di PT Maju Digital melalui LinkedIn.\n\nSaya berpengalaman merancang sistem antarmuka dan riset pengguna selama 3 tahun terakhir. Senang sekali apabila dapat berdiskusi lebih lanjut. Terima kasih!`,
      };

  return (
    <div className="flex flex-col">
      {/* 1. Intro Page Loader (1x per session) */}
      <PageLoader />

      {/* 2. Hero Section — Warm Cream Canvas + High Contrast Slate + Modern Red CTA */}
      <section id="top" className="relative min-h-[88vh] flex flex-col justify-center py-12 md:py-20">
        <div className="editorial-container">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 flex flex-col space-y-6">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)] animate-pulse" />
                <span className="eyebrow text-xs">{t("heroBadge")}</span>
              </div>

              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[var(--ink)] leading-[1.04]">
                {t("heroTitle1")}
                <br />
                {t("heroTitle2")}
                <span className="text-[var(--accent)] italic">{t("heroTitleHighlight")}</span>
              </h1>

              <p className="text-base sm:text-lg text-[var(--muted)] max-w-xl leading-relaxed">
                {t("heroDesc")}
              </p>

              {/* Modern Red Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link href="/buat" className="cta-btn cta-red">
                  <span>{t("heroCtaStart")}</span>
                  <span>→</span>
                </Link>
                <Link href="#template" className="cta-btn cta-ghost-dark">
                  <span>{t("heroCtaTemplates")}</span>
                  <span>↓</span>
                </Link>
              </div>

              {/* Trust Badges Row */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-[var(--muted)]">
                <span className="font-semibold text-[var(--ink)]">
                  {t("heroRating")}
                </span>
                <span className="hidden sm:inline text-[var(--line)]">|</span>
                <span className="font-medium text-emerald-700 dark:text-emerald-300">
                  {isEn ? "ATS & Creative Screening Validated" : "Teruji Screening ATS & Kreatif"}
                </span>
              </div>

              {/* Export Formats Row */}
              <div className="border-t border-[var(--line)] pt-6 mt-2">
                <span className="text-[11px] font-mono uppercase tracking-widest text-[var(--muted)] block mb-3">
                  {t("heroExportTitle")}
                </span>
                <div className="flex flex-wrap gap-2 sm:gap-2.5">
                  {exportFormats.map((fmt) => (
                    <div
                      key={fmt.name}
                      className="rounded-full border border-[var(--line)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] flex items-center gap-2 shadow-xs transition-transform hover:-translate-y-0.5 dark:bg-[var(--surface)]"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                      <span>{fmt.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Visual: LiquidReveal Interactive Canvas */}
            <div className="lg:col-span-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono text-[var(--muted)]">
                  <span>{t("heroTransformTitle")}</span>
                  <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-[var(--accent)] border border-red-200 dark:bg-red-950/40 dark:border-red-900">
                    LIVE
                  </span>
                </div>
                <LiquidReveal />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Statement Section */}
      <section className="py-16 sm:py-24 border-t border-dashed border-[var(--line)] bg-[var(--surface)]">
        <div className="editorial-narrow text-center space-y-5">
          <p className="eyebrow mx-auto justify-center">{t("statementTitle")}</p>
          <h2 className="text-2xl sm:text-4xl lg:text-[2.65rem] font-bold text-[var(--ink)] leading-snug max-w-3xl mx-auto">
            {t("statementQuote")}
          </h2>
          <p className="text-xs font-semibold tracking-widest uppercase text-[var(--accent)] font-mono">
            {t("statementAuthor")}
          </p>
        </div>
      </section>

      {/* 4. Quick Flow Band (4 Process Pills) */}
      <section className="py-12 border-t border-[var(--line)] bg-[var(--background)]">
        <div className="editorial-container">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[var(--muted)]">
              {t("quickFlowTitle")}
            </span>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 w-full sm:w-auto flex-1">
              {createSteps.map((step, idx) => (
                <div
                  key={step.number}
                  className="flex items-center gap-2.5 rounded-2xl border border-[var(--line)] bg-white px-4 py-2.5 text-xs font-semibold text-[var(--ink)] shadow-xs transition-all hover:border-[var(--accent)] dark:bg-[var(--surface)]"
                >
                  <span className="font-mono font-bold text-[var(--accent)]">{step.number}</span>
                  <span className="truncate">{step.title}</span>
                  {idx < 3 && <span className="text-[var(--muted)] hidden lg:inline ml-auto">→</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Modern Bento Box Feature Section (.modern-bento-section) */}
      <section id="bento-features" className="modern-bento-section py-20 sm:py-28 border-t border-[var(--line)] bg-[var(--background)]">
        <div className="editorial-container space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="eyebrow mb-2">{t("featuresEyebrow")}</p>
              <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[var(--ink)]">
                {t("featuresTitle")}
              </h2>
            </div>
            <p className="text-sm text-[var(--muted)] max-w-md">
              {isEn
                ? "Modular architecture combining pure ATS readability, expressive creative templates, and instant application wording tools."
                : "Dirancang modular agar CV Anda unggul secara visual di mata rekruter maupun akurat terbaca oleh mesin screening."}
            </p>
          </div>

          {/* Bento Grid Layout: Varied card sizes with Flexbox + Grid */}
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Bento 1 (Large): ATS readiness and creative ATS-safe templates */}
            <div className="bento-card p-7 sm:p-8 lg:col-span-7 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 border border-red-200 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--accent)] dark:bg-red-950/40 dark:border-red-900">
                    {isEn ? "ATS Readiness Check" : "Pemeriksaan Kesiapan ATS"}
                  </span>
                  <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    {isEn ? "ATS-FRIENDLY STRUCTURE" : "STRUKTUR RAMAH ATS"}
                  </span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold text-[var(--ink)]">
                  {isEn ? "Creative Templates with ATS-Friendly Structure" : "CV Kreatif dengan Struktur Ramah ATS"}
                </h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  {isEn
                    ? "5 distinct Creative & Casual templates use a linear DOM order and selectable text, paired with an ATS readiness score and practical improvement tips."
                    : "Lima template Kreatif & Casual memiliki susunan teks DOM linier yang terbaca ATS, dilengkapi skor kesiapan dan saran perbaikan."}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2.5 rounded-2xl bg-[var(--background)] p-4 border border-[var(--line)]">
                <div>
                  <span className="text-[11px] text-[var(--muted)] block">{isEn ? "Structure" : "Struktur DOM"}</span>
                  <span className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                    {isEn ? "Selectable text" : "Teks terbaca"}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-[var(--muted)] block">{isEn ? "Keyword Fit" : "Kata Kunci"}</span>
                  <span className="text-sm font-bold text-[var(--ink)]">{isEn ? "Live Match" : "Cek Instan"}</span>
                </div>
                <div>
                  <span className="text-[11px] text-[var(--muted)] block">{isEn ? "Creative Set" : "Seri Kreatif"}</span>
                  <span className="text-sm font-bold text-[var(--accent)]">5 Template</span>
                </div>
              </div>
            </div>

            {/* Bento 2 (Medium): Flexible Photo Placement */}
            <div className="bento-card p-7 sm:p-8 lg:col-span-5 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <span className="inline-flex items-center rounded-full bg-[var(--surface)] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--ink)]">
                  {isEn ? "Visual Control" : "Tata Letak Bebas"}
                </span>
                <h3 className="text-2xl font-bold text-[var(--ink)]">
                  {isEn ? "Move CV Photo Anywhere on A4" : "Geser Posisi Foto Kemana Saja"}
                </h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  {isEn
                    ? "Pick top-left, top-center, top-right, or drag the photo freely on the A4 preview canvas with circle, rounded, or square framing."
                    : "Atur posisi foto di kiri, tengah, kanan, atau seret bebas di atas kertas A4 dengan pilihan bingkai bulat, melengkung, atau kotak."}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(isEn ? ["Drag on Canvas", "Circle / Rounded", "50–150px Resize"] : ["Seret di Kanvas", "Bulat / Kotak", "Ukuran Fleksibel"]).map((pill) => (
                  <span key={pill} className="rounded-full border border-[var(--line)] bg-[var(--background)] px-3 py-1 text-xs font-semibold text-[var(--ink)]">
                    {pill}
                  </span>
                ))}
              </div>
            </div>

            {/* Bento 3: Wording Generator */}
            <div className="bento-card p-6 sm:p-7 lg:col-span-4 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <span className="text-xs font-mono font-bold text-[var(--accent)] uppercase tracking-wider">03 / WORDING</span>
                <h3 className="text-xl font-bold text-[var(--ink)]">
                  {isEn ? "5 Application Wording Templates" : "Template Wording Lamar Kerja"}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                  {isEn
                    ? "Generate WhatsApp messages, Emails, Cover Letters, LinkedIn DMs, and Follow-ups synced live with your CV."
                    : "Hasilkan pesan WhatsApp HRD, Email, Surat Lamaran, Pesan LinkedIn, dan Follow-up sesuai KBBI secara otomatis."}
                </p>
              </div>
              <Link href="/buat" className="text-xs font-bold text-[var(--accent)] hover:underline w-fit">
                {isEn ? "Try Wording Generator →" : "Coba Template Wording →"}
              </Link>
            </div>

            {/* Bento 4: Categorized Formats */}
            <div className="bento-card p-6 sm:p-7 lg:col-span-4 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <span className="text-xs font-mono font-bold text-[var(--accent)] uppercase tracking-wider">04 / KATEGORI</span>
                <h3 className="text-xl font-bold text-[var(--ink)]">
                  {isEn ? "Clear Template Categories" : "Pilihan CV Berdasarkan Kategori"}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                  {isEn
                    ? "Organized cleanly into ATS & Professional, Creative & Casual, and CPNS/BUMN & Global categories."
                    : "Tidak perlu bingung memilih. Format dikelompokkan ke kategori ATS, Kreatif & Casual, serta CPNS/BUMN & Global."}
                </p>
              </div>
              <a href="#template" className="text-xs font-bold text-[var(--accent)] hover:underline w-fit">
                {isEn ? "Browse Categories →" : "Jelajahi Kategori →"}
              </a>
            </div>

            {/* Bento 5: Tracker & Cloud Sync */}
            <div className="bento-card p-6 sm:p-7 lg:col-span-4 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <span className="text-xs font-mono font-bold text-[var(--accent)] uppercase tracking-wider">
                  {isEn ? "05 / TRACKER" : "05 / PELACAK LAMARAN"}
                </span>
                <h3 className="text-xl font-bold text-[var(--ink)]">
                  {isEn ? "Kanban Tracker & Bilingual UI" : "Pelacak Lamaran & Dwibahasa"}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                  {isEn
                    ? "Track every application stage from Saved to Offer and switch the entire interface & CV headings between ID and EN."
                    : "Pantau status lamaran dari Tersimpan hingga Tawaran Kerja serta ubah bahasa seluruh antarmuka dan CV (ID / EN)."}
                </p>
              </div>
              <Link href="/tracker" className="text-xs font-bold text-[var(--accent)] hover:underline w-fit">
                {isEn ? "Open Job Tracker →" : "Buka Pelacak Lamaran →"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Categorized Template Gallery */}
      <section id="template" className="py-20 sm:py-28 border-t border-dashed border-[var(--line)] bg-[var(--surface)]">
        <div className="editorial-container space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="eyebrow mb-2">{t("templatesEyebrow")}</p>
              <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[var(--ink)]">
                {t("templatesTitle")}
              </h2>
            </div>
            <Link
              href="/buat"
              className="text-xs uppercase font-bold tracking-widest text-[var(--accent)] hover:underline"
            >
              {t("templatesTryAll")}
            </Link>
          </div>

          <TemplateGallery />
        </div>
      </section>

      {/* 7. Interactive UI showcase: screening and application wording */}
      <section id="showcase" className="py-20 sm:py-28 border-t border-[var(--line)] bg-[var(--background)]">
        <div className="editorial-container space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <p className="eyebrow mx-auto justify-center">
              {isEn ? "Interactive Showcase" : "Pameran Fitur Langsung"}
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[var(--ink)]">
              {isEn ? "Built for every stage of applying." : "Semua alat siap pakai dalam satu layar."}
            </h2>
            <p className="text-sm text-[var(--muted)]">
              {isEn
                ? "Explore ATS readiness checks, application wording templates, and photo placement inside the editor."
                : "Lihat cara kerja pemeriksaan kesiapan ATS, template wording lamaran, dan pengaturan foto di editor."}
            </p>
          </div>

          {/* Showcase Switcher */}
          <div className="flex justify-center">
            <div className="inline-flex flex-wrap justify-center gap-1.5 rounded-full border border-[var(--line)] bg-white p-1.5 shadow-xs dark:bg-[var(--surface)]">
              {(
                [
                  { id: "screening", label: isEn ? "ATS Readiness" : "Kesiapan ATS" },
                  { id: "wording", label: isEn ? "Wording Templates" : "Template Wording Lamar" },
                  { id: "photo", label: isEn ? "Flexible Photo & Print" : "Foto Bebas & Cetak Bersih" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setShowcaseTab(tab.id)}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                    showcaseTab === tab.id
                      ? "bg-[var(--accent)] text-white shadow-xs"
                      : "text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Showcase Panel */}
          <div className="rounded-3xl border border-[var(--line)] bg-white p-6 sm:p-10 shadow-sm dark:bg-[var(--surface)]">
            {showcaseTab === "screening" && (
              <div className="grid gap-8 lg:grid-cols-2 items-center">
                <div className="space-y-4">
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300">
                    {isEn ? "Instant Client-Side Analysis" : "Analisis Seketika Tanpa Jeda"}
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-bold text-[var(--ink)]">
                    {isEn ? "Review ATS Readiness Before Sending" : "Periksa Kesiapan ATS Sebelum Mengirim"}
                  </h3>
                  <p className="text-sm text-[var(--muted)] leading-relaxed">
                    {isEn
                      ? "Creative layouts are easier to process when headings, DOM reading order, and quantified metrics are reviewed in the editor."
                      : "Template kreatif dirancang agar tetap mudah dibaca sistem seleksi otomatis melalui urutan DOM, hierarki judul, dan pencapaian terukur."}
                  </p>
                  <Link href="/buat" className="cta-btn cta-red inline-flex">
                    <span>{isEn ? "Test Your CV Score" : "Cek Skor CV Sekarang"}</span>
                    <span>→</span>
                  </Link>
                </div>
                <div className="rounded-2xl border border-[var(--line)] bg-[var(--background)] p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                      {isEn ? "ATS Readiness Score" : "Skor Kesiapan ATS"}
                    </span>
                    <span className="text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
                      {isEn ? "Example score: 92/100" : "Contoh skor: 92/100"}
                    </span>
                  </div>
                  {[
                    { label: isEn ? "Linear DOM Text Structure (Creative Studio)" : "Struktur Teks DOM Linier (Kreatif Studio)", score: "20/20" },
                    { label: isEn ? "Quantified Metrics & Action Verbs" : "Angka Pencapaian & Kata Kerja Aktif", score: "18/20" },
                    { label: isEn ? "Job Keyword Match Coverage" : "Kecocokan Kata Kunci Lowongan", score: "88%" },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between rounded-xl bg-white px-4 py-2.5 text-xs border border-[var(--line)] dark:bg-[var(--surface)]">
                      <span className="font-semibold text-[var(--ink)]">{item.label}</span>
                      <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">{item.score}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {showcaseTab === "wording" && (
              <div className="grid gap-8 lg:grid-cols-2 items-center">
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {(["whatsapp", "email", "linkedin"] as const).map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setWordingPreview(w)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                          wordingPreview === w
                            ? "bg-[#111827] text-white"
                            : "border border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)]"
                        }`}
                      >
                        {w === "whatsapp" ? "WhatsApp HRD" : w === "email" ? "Email Lamaran" : "LinkedIn DM"}
                      </button>
                    ))}
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-[var(--ink)]">
                    {isEn ? "Professional Application Wording, Zero Writer's Block" : "Template Wording Lamaran Baku & Siap Kirim"}
                  </h3>
                  <p className="text-sm text-[var(--muted)] leading-relaxed">
                    {isEn
                      ? "Switch between Corporate Formal, Creative/Startup, and Fresh Graduate tones. Copy, download .txt, or open directly in WhatsApp."
                      : "Pilih gaya bahasa Formal KBBI, Kreatif/Startup, atau Fresh Graduate. Salin teks, unduh berkas .txt, atau kirim langsung ke WhatsApp HRD."}
                  </p>
                  <Link href="/buat" className="cta-btn cta-red inline-flex">
                    <span>{isEn ? "Generate Your Wording" : "Buat Wording Sekarang"}</span>
                    <span>→</span>
                  </Link>
                </div>
                <pre className="whitespace-pre-wrap rounded-2xl border border-[var(--line)] bg-[var(--background)] p-5 font-mono text-xs leading-relaxed text-[var(--ink)]">
                  {wordingSamples[wordingPreview]}
                </pre>
              </div>
            )}

            {showcaseTab === "photo" && (
              <div className="grid gap-8 lg:grid-cols-2 items-center">
                <div className="space-y-4">
                  <span className="rounded-full bg-red-50 border border-red-200 px-3 py-1 text-[11px] font-bold text-[var(--accent)] dark:bg-red-950/40 dark:border-red-900">
                    {isEn ? "Clean A4 Print Isolation" : "Cetak Bersih Tanpa UI Web"}
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-bold text-[var(--ink)]">
                    {isEn ? "Precision Photo Dragging & Pure A4 PDF Print" : "Atur Posisi Foto Bebas & Hasil Cetak Hanya Kertas CV"}
                  </h3>
                  <p className="text-sm text-[var(--muted)] leading-relaxed">
                    {isEn
                      ? "Drag your photo anywhere on the preview sheet or snap to preset corners. When printing or saving PDF, only your A4 resume exports cleanly."
                      : "Foto dapat digeser bebas di kanvas atau ditempel ke posisi standar. Saat mencetak PDF, seluruh elemen navigasi situs otomatis disembunyikan sehingga hanya CV A4 yang tersimpan."}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[var(--line)] bg-[var(--background)] p-5 text-xs">
                  <div className="rounded-xl bg-white p-4 border border-[var(--line)] dark:bg-[var(--surface)]">
                    <p className="font-bold text-[var(--ink)]">{isEn ? "Photo Coordinates" : "Koordinat Foto"}</p>
                    <p className="mt-1 text-[var(--muted)]">X: 0%–90% · Y: 0%–90%</p>
                  </div>
                  <div className="rounded-xl bg-white p-4 border border-[var(--line)] dark:bg-[var(--surface)]">
                    <p className="font-bold text-[var(--ink)]">{isEn ? "Frame Shapes" : "Bentuk Bingkai"}</p>
                    <p className="mt-1 text-[var(--muted)]">{isEn ? "Circle, Rounded, Square" : "Bulat, Melengkung, Kotak"}</p>
                  </div>
                  <div className="rounded-xl bg-white p-4 border border-[var(--line)] dark:bg-[var(--surface)]">
                    <p className="font-bold text-[var(--ink)]">{isEn ? "Print Margin" : "Kertas Cetak"}</p>
                    <p className="mt-1 text-[var(--muted)]">A4 (210 × 297 mm)</p>
                  </div>
                  <div className="rounded-xl bg-white p-4 border border-[var(--line)] dark:bg-[var(--surface)]">
                    <p className="font-bold text-[var(--ink)]">{isEn ? "Privacy Toggle" : "Mode Privasi"}</p>
                    <p className="mt-1 text-[var(--muted)]">{isEn ? "Mask contacts on public link" : "Sembunyikan kontak di link"}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 8. ROI & Career Metrics Panel */}
      <section className="py-20 bg-[#111827] text-white">
        <div className="editorial-container space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <p className="eyebrow eyebrow-dark mb-2">{isEn ? "Career ROI" : "Dampak Nyata"}</p>
              <h2 className="text-2xl sm:text-4xl font-bold text-white">
                {isEn ? "Save hours preparing every job application." : "Hemat waktu menyiapkan setiap berkas lamaran."}
              </h2>
            </div>
            <Link href="/buat" className="cta-btn cta-red w-fit">
              <span>{t("heroCtaStart")}</span>
              <span>→</span>
            </Link>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="border-l-2 border-[var(--accent)] pl-6 space-y-2">
                <span className="text-4xl sm:text-5xl font-bold text-white">
                  {s.value}
                </span>
                <h4 className="text-sm font-semibold tracking-wide uppercase text-red-400">
                  {s.label}
                </h4>
                <p className="text-xs text-white/65 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Comparison Table Section */}
      <section className="py-20 sm:py-24 border-t border-[var(--line)] bg-[var(--background)]">
        <div className="editorial-container space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="eyebrow">{isEn ? "Comparison" : "Perbandingan"}</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[var(--ink)]">
              {isEn ? "Why applicants switch to Skuy_CV." : "Mengapa pelamar memilih Skuy_CV."}
            </h2>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-[var(--line)] bg-white shadow-xs dark:bg-[var(--surface)]">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--line)] bg-[var(--surface)]/70">
                  <th className="p-4 sm:p-5 font-bold text-[var(--ink)]">
                    {isEn ? "Capability" : "Kemampuan Fitur"}
                  </th>
                  <th className="p-4 sm:p-5 font-bold text-[var(--accent)]">
                    Skuy_CV
                  </th>
                  <th className="p-4 sm:p-5 font-semibold text-[var(--muted)]">
                    {isEn ? "Manual Word / Canva" : "Edit Manual Word / Canva"}
                  </th>
                  <th className="p-4 sm:p-5 font-semibold text-[var(--muted)]">
                    {isEn ? "Paid CV Builders" : "Platform CV Berbayar"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {comparisonRows.map((row) => (
                  <tr key={row.feature} className="hover:bg-[var(--background)]/50 transition-colors">
                    <td className="p-4 sm:p-5 font-semibold text-[var(--ink)]">{row.feature}</td>
                    <td className="p-4 sm:p-5 font-bold text-emerald-700 dark:text-emerald-300">{row.skuy}</td>
                    <td className="p-4 sm:p-5 text-[var(--muted)]">{row.manual}</td>
                    <td className="p-4 sm:p-5 text-[var(--muted)]">{row.paid}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 10. Download & Export Hub Section (.download-hub-section) */}
      <section id="download-hub" className="download-hub-section py-20 sm:py-24 border-t border-[var(--line)] bg-[var(--surface)]">
        <div className="editorial-container space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="eyebrow mb-2">{isEn ? "Export & App Hub" : "Pusat Unduhan & Aplikasi"}</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-[var(--ink)]">
                {isEn ? "One CV draft. Ready in every format." : "Satu profil CV. Siap diunduh dalam segala format."}
              </h2>
            </div>
            <Link href="/buat" className="cta-btn cta-red w-fit">
              <span>{isEn ? "Open Export Workspace" : "Buka Ruang Ekspor"}</span>
              <span>→</span>
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: isEn ? "Instant Print / Browser PDF" : "Cetak / Simpan PDF Instan",
                tag: isEn ? "Free & Instant" : "Akun Gratis · Instan",
                desc: isEn
                  ? "Clean A4 isolation hides website chrome automatically so only your crisp CV prints."
                  : "Isolasi cetak A4 otomatis menyembunyikan antarmuka web sehingga hanya berkas CV yang terunduh.",
              },
              {
                title: isEn ? "Server ATS PDF & Word DOCX" : "PDF Server ATS & Microsoft Word DOCX",
                tag: isEn ? "Free Account" : "Akun Gratis",
                desc: isEn
                  ? "Pure vector text PDF and editable .docx files generated seamlessly without watermarks."
                  : "Berkas PDF teks murni dan file Word (.docx) siap sunting tanpa watermark sedikit pun.",
              },
              {
                title: isEn ? "Desktop & Mobile PWA App" : "Aplikasi Desktop & Ponsel (PWA)",
                tag: "Windows · macOS · iOS · Android",
                desc: isEn
                  ? "Install Skuy_CV to your home screen or desktop taskbar for fast offline drafting and auto cloud sync."
                  : "Pasang Skuy_CV langsung di layar utama HP atau desktop untuk akses cepat dan sinkronisasi otomatis.",
              },
            ].map((hub) => (
              <div key={hub.title} className="bento-card p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <span className="inline-block rounded-full bg-[var(--surface)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
                    {hub.tag}
                  </span>
                  <h3 className="text-lg font-bold text-[var(--ink)]">{hub.title}</h3>
                  <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">{hub.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Trust, Security & Anti-Friction Verification Section */}
      <section className="py-16 border-t border-[var(--line)] bg-[var(--background)]">
        <div className="editorial-container">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                title: isEn ? "Argon2id & AES-256-GCM Privacy" : "Keamanan Argon2id & Enkripsi Data",
                desc: isEn
                  ? "Account credentials use Argon2id hashing with peppering and private fields encrypted at rest."
                  : "Kredensial dilindungi hashing Argon2id serta enkripsi data sensitif dan kontrol sesi perangkat.",
              },
              {
                title: isEn ? "Zero Annoying CAPTCHA Gates" : "Akses Lancar Tanpa Hambatan CAPTCHA",
                desc: isEn
                  ? "Protected behind rate limiting, origin validation, and password breach checks so legitimate applicants work uninterrupted."
                  : "Perlindungan bot dan rate-limit berjalan halus di latar belakang tanpa mengganggu proses penyusunan CV.",
              },
              {
                title: isEn ? "Separated Admin Console" : "Portal Pengunjung & Admin Terpisah",
                desc: isEn
                  ? "Dedicated workspace for job applicants, completely isolated from platform telemetry and administrator controls."
                  : "Ruang kerja pelamar dipisahkan tegas dari portal monitoring administrator demi keamanan dan kenyamanan.",
              },
            ].map((sec) => (
              <div key={sec.title} className="rounded-2xl border border-[var(--line)] bg-white p-6 dark:bg-[var(--surface)]">
                <h3 className="text-base font-bold text-[var(--ink)]">{sec.title}</h3>
                <p className="mt-2 text-xs sm:text-sm text-[var(--muted)] leading-relaxed">{sec.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. FAQ Section */}
      <section id="faq" className="py-20 sm:py-28 border-t border-[var(--line)] bg-[var(--surface)]">
        <div className="editorial-container">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4">
              <p className="eyebrow">{t("faqEyebrow")}</p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--ink)]">
                {t("faqTitle")}
              </h2>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                {t("faqDesc")}
              </p>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="cta-btn cta-ghost-dark mt-4"
              >
                <span>{t("faqCta")}</span>
                <span>→</span>
              </button>
            </div>

            <div className="lg:col-span-7">
              <Faq />
            </div>
          </div>
        </div>
      </section>

      {/* 13. Final CTA */}
      <section className="py-20 sm:py-28 bg-[#111827] text-white text-center relative overflow-hidden">
        <div className="editorial-narrow relative z-10 space-y-6">
          <p className="eyebrow eyebrow-dark mx-auto justify-center">{t("finalCtaEyebrow")}</p>
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-tight">
            {t("finalCtaTitle")}
          </h2>
          <p className="text-sm sm:text-base text-white/75 max-w-xl mx-auto leading-relaxed">
            {t("finalCtaDesc")}
          </p>
          <div className="pt-4 flex justify-center gap-3">
            <Link href="/buat" className="cta-btn cta-red shadow-xl">
              <span>{t("finalCtaBtn")}</span>
              <span>→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Feedback Modal */}
      <RequestModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
