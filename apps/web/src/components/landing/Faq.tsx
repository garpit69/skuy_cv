"use client";

import { useI18n } from "@/lib/i18n";

const faqsId = [
  {
    q: "Apakah Skuy_CV benar-benar gratis?",
    a: "Ya. Membuat CV, semua template inti, dan ekspor PDF/TXT/DOCX gratis tanpa biaya tersembunyi.",
  },
  {
    q: "Apakah CV saya ramah ATS?",
    a: "Template berlabel 'Ramah ATS' memakai satu kolom, tanpa tabel dan grafis rumit, teks asli (bukan gambar) sehingga software screening bisa membacanya.",
  },
  {
    q: "Bagaimana data saya disimpan?",
    a: "Data CV disimpan di server dengan transmisi terenkripsi (HTTPS) dan akses privat per akun. Kredensial akun di-hash Argon2id.",
  },
  {
    q: "Bisa dipakai di HP / Ponsel?",
    a: "Bisa — situs ini mobile-first dan dapat dipasang sebagai aplikasi (PWA) di layar utama Android dan iOS.",
  },
  {
    q: "Apakah harus mendaftar dulu untuk membuat CV?",
    a: "Ya, daftar atau masuk gratis hanya dalam beberapa detik. Dengan akun aktif, seluruh CV Anda tersimpan aman di cloud, tersinkron otomatis lintas perangkat, dan siap diekspor ke PDF maupun DOCX.",
  },
];

const faqsEn = [
  {
    q: "Is Skuy_CV truly free to use?",
    a: "Yes. Building resumes, all core templates, and PDF/TXT/DOCX exports are completely free without hidden fees.",
  },
  {
    q: "Are the resumes ATS-friendly?",
    a: "Templates labeled 'ATS Friendly' use standard single-column typography, pure text parsing, and table-free layouts that automated recruiter systems can parse reliably.",
  },
  {
    q: "How is my private data stored?",
    a: "Resume data is stored with encrypted transmission (HTTPS) and private access control. Passwords are securely hashed with Argon2id.",
  },
  {
    q: "Can I use Skuy_CV on mobile devices?",
    a: "Yes — the site is mobile-first and installable as a Progressive Web App (PWA) on both iOS and Android home screens.",
  },
  {
    q: "Do I need an account before creating a resume?",
    a: "Yes — registering or signing in takes seconds and keeps all your CVs synced across devices, with PDF and DOCX exports available.",
  },
];

export function Faq() {
  const { lang } = useI18n();
  const list = lang === "en" ? faqsEn : faqsId;

  return (
    <div className="flex flex-col gap-3">
      {list.map((f) => (
        <details
          key={f.q}
          className="rounded-2xl border border-[var(--line)] bg-[var(--background)] p-4 dark:bg-[var(--surface)] transition-colors group"
        >
          <summary className="cursor-pointer font-bold text-sm text-[var(--ink)] list-none flex items-center justify-between">
            <span>{f.q}</span>
            <span className="text-[var(--muted)] text-lg transition-transform group-open:rotate-45">+</span>
          </summary>
          <p className="mt-3 text-sm text-[var(--muted)] leading-relaxed border-t border-[var(--line)] pt-3">
            {f.a}
          </p>
        </details>
      ))}
    </div>
  );
}
