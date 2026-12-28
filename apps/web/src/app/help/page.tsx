"use client";

import { useEffect } from "react";
import { useI18n } from "@/lib/i18n";

const faqsId = [
  {
    q: "Bagaimana cara mulai membuat CV?",
    a: "Klik 'Buat CV Gratis' di halaman utama, lalu masuk atau daftar akun gratis. Seluruh data CV Anda tersimpan di cloud dan tersinkron otomatis lintas perangkat.",
  },
  {
    q: "CV saya tidak masuk ke tahap berikutnya, kenapa?",
    a: "Umumnya karena CV tidak ramah ATS atau poin pencapaian masih terlalu umum. Gunakan template kategori ATS atau Kreatif ATS-Safe, lengkapi angka terukur, dan gunakan Pemeriksaan Kesiapan ATS di editor.",
  },
  {
    q: "Format apa yang sebaiknya saya kirim ke rekruter?",
    a: "PDF — tampilan terkunci di semua perangkat dan teksnya tetap bisa dibaca software screening. Hindari mengirim foto hasil scan atau file gambar.",
  },
  {
    q: "Apakah data saya aman?",
    a: "Kami memakai enkripsi saat transit (HTTPS) dan enkripsi kolom sensitif di basis data. Anda bisa menghapus seluruh data kapan saja. Detail lengkap ada di halaman Privasi.",
  },
  {
    q: "Berapa panjang CV ideal?",
    a: "1 halaman untuk pengalaman di bawah 5 tahun, maksimal 2 halaman untuk level senior. Editor menampilkan perkiraan jumlah halaman secara langsung.",
  },
  {
    q: "Bisa dipakai untuk lamaran CPNS atau BUMN?",
    a: "Ya, tersedia kategori khusus CPNS/BUMN dengan tabel data pribadi lengkap (jenis kelamin, agama, tempat lahir, dan riwayat organisasi) sesuai kebutuhan instansi Indonesia.",
  },
];

const faqsEn = [
  {
    q: "How do I start creating a CV?",
    a: "Click 'Create Free Resume' on the home page, then sign in or register for free. Your resumes are saved to the cloud and synced across devices.",
  },
  {
    q: "Why did my resume get filtered out before an interview?",
    a: "Most often due to non-ATS layouts or generic bullet points. Choose our ATS or Creative ATS-Safe templates, quantify outcomes, and use the ATS Readiness Check in the editor.",
  },
  {
    q: "Which file format should I submit to recruiters?",
    a: "PDF — preserves typography across all devices while keeping pure selectable text for automated screening systems. Avoid scanned images.",
  },
  {
    q: "Is my personal data secure?",
    a: "Yes. We enforce HTTPS transport encryption and AES-256-GCM encryption for sensitive database fields, with Argon2id credential hashing. You can permanently delete your account anytime.",
  },
  {
    q: "How long should a resume be?",
    a: "1 page for under 5 years of experience, up to 2 pages for senior roles. The editor tracks your estimated page count live.",
  },
  {
    q: "Can I use it for Indonesian CPNS or BUMN applications?",
    a: "Yes — select the CPNS/BUMN category template to include standardized personal biodata tables, training records, and organizational history.",
  },
];

export default function HelpPage() {
  const { lang } = useI18n();
  const isEn = lang === "en";
  const faqs = isEn ? faqsEn : faqsId;

  useEffect(() => {
    document.title = isEn ? "Help Center | Skuy_CV" : "Bantuan | Skuy_CV";
  }, [isEn]);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-10 px-4 py-8 sm:px-6">
      <div className="border-b border-[var(--line)] pb-6">
        <p className="eyebrow mb-2">{isEn ? "Help Center" : "Pusat Bantuan"}</p>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)]">
          {isEn ? "Questions & Guides" : "Pertanyaan & Panduan"}
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          {isEn
            ? "Everything you need to know about Skuy_CV and crafting screening-ready resumes."
            : "Pertanyaan seputar Skuy_CV dan cara menyusun CV yang mudah dibaca sistem rekrutmen."}
        </p>
      </div>
      <section aria-labelledby="faq-help">
        <h2 id="faq-help" className="mb-4 text-xl font-bold text-[var(--ink)]">
          {isEn ? "Frequently asked questions" : "Pertanyaan umum"}
        </h2>
        <div className="grid gap-3">
          {faqs.map((f) => (
            <details
              key={f.q}
              className="rounded-2xl border border-[var(--line)] bg-white p-4 dark:bg-[var(--surface)] transition-colors"
            >
              <summary className="cursor-pointer font-bold text-[var(--ink)]">{f.q}</summary>
              <p className="mt-2.5 text-sm text-[var(--muted)] leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      <section aria-labelledby="tips">
        <h2 id="tips" className="mb-4 text-xl font-bold text-[var(--ink)]">
          {isEn ? "5 quick tips for recruiter-ready resumes" : "5 tips cepat CV yang dilirik HRD"}
        </h2>
        <ol className="list-decimal space-y-2.5 pl-5 text-sm text-[var(--muted)] leading-relaxed">
          {isEn ? (
            <>
              <li>Turn duties into measurable achievements using percentages, user counts, or revenue impact.</li>
              <li>Tailor your summary and keywords to each job post using the ATS keyword matcher.</li>
              <li>Put your strongest sections first; recent graduates can place education above experience.</li>
              <li>Use professional contact links (clean email, updated LinkedIn/portfolio URL).</li>
              <li>Proofread carefully — clean formatting and zero typos build immediate trust.</li>
            </>
          ) : (
            <>
              <li>Ubah poin tugas menjadi pencapaian: sertakan angka (persen, jumlah pengguna, rupiah).</li>
              <li>Sesuaikan ringkasan dan kata kunci dengan setiap lowongan lewat fitur Pemeriksaan Kesiapan ATS.</li>
              <li>Urutkan bagian dari yang paling kuat; lulusan baru boleh menaruh pendidikan di atas.</li>
              <li>Simpan kontak profesional (email nama.anda, foto formal bila diminta).</li>
              <li>Periksa ejaan sesuai KBBI — kerapian penulisan menentukan kesan pertama.</li>
            </>
          )}
        </ol>
      </section>
      <section aria-labelledby="kontak" className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6">
        <h2 id="kontak" className="mb-2 text-lg font-bold text-[var(--ink)]">
          {isEn ? "Still need help?" : "Masih butuh bantuan?"}
        </h2>
        <p className="text-sm text-[var(--muted)]">
          {isEn ? "Contact us at " : "Hubungi kami di "}
          <a href="mailto:support@skuycv.id" className="font-bold text-[var(--accent-ink)] hover:underline">
            support@skuycv.id
          </a>{" "}
          {isEn ? "— typically answered within 24 business hours." : "— biasanya dibalas dalam 1×24 jam kerja."}
        </p>
      </section>
    </div>
  );
}
