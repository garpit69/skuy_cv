export const metadata = { title: "Syarat layanan" };

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-8 sm:px-6 text-sm leading-relaxed text-[var(--muted)]">
      <div className="border-b border-[var(--line)] pb-6 mb-8">
        <p className="eyebrow mb-2">Legalitas & Ketentuan</p>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)]">Syarat Layanan</h1>
        <p className="mt-2 text-xs text-[var(--muted)]">Berlaku sejak 11 November 2026</p>
      </div>

      <div className="grid gap-8">
        <section>
          <h2 className="mb-2 text-base font-bold text-[var(--ink)]">1. Penerimaan</h2>
          <p>
            Dengan memakai Skuy_CV, Anda menyetujui syarat ini. Bila tidak setuju, mohon berhenti
            memakai layanan dan hapus akun Anda.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-base font-bold text-[var(--ink)]">2. Layanan</h2>
          <p>
            Skuy_CV menyediakan alat pembuatan, penyimpanan, dan pembagian CV. Kami berupaya
            menjaga ketersediaan layanan namun tidak menjamin layanan bebas gangguan tanpa
            jeda. Anda bertanggung jawab atas keakuratan data yang Anda isi.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-base font-bold text-[var(--ink)]">3. Akun & keamanan</h2>
          <p>
            Anda wajib menjaga kerahasiaan kredensial dan bertanggung jawab atas aktivitas di
            akun Anda. Segera laporkan akses tidak sah ke security@skuycv.id.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-base font-bold text-[var(--ink)]">4. Kepemilikan konten</h2>
          <p>
            Isi CV tetap milik Anda. Kami memprosesnya semata-mata untuk menyediakan layanan.
            Template desain adalah kekayaan intelektual Skuy_CV; Anda bebas memakai hasil CV
            Anda untuk keperluan apapun, termasuk komersial.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-base font-bold text-[var(--ink)]">5. Penggunaan yang dilarang</h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Memakai layanan untuk kegiatan melanggar hukum atau menyesatkan (data palsu, identitas orang lain).</li>
            <li>Mencoba menembus keamanan sistem, scraping massal, atau mengganggu layanan pengguna lain.</li>
            <li>Mengunggah konten berbahaya (malware, konten ilegal) lewat fitur foto atau teks.</li>
          </ul>
        </section>
        <section>
          <h2 className="mb-2 text-base font-bold text-[var(--ink)]">6. Fitur berbayar</h2>
          <p>
            Fitur berbayar (mis. analisis ATS lanjutan, bantuan AI) ditandai jelas sebelum
            dipakai dan memerlukan persetujuan eksplisit. Harga dan ketentuan pembayaran
            ditampilkan saat pembelian.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-base font-bold text-[var(--ink)]">7. Batas tanggung jawab</h2>
          <p>
            Layanan disediakan "sebagaimana adanya". Skuy_CV tidak menjamin hasil rekrutmen dan
            tidak bertanggung jawab atas kerugian tidak langsung akibat penggunaan layanan,
            sejauh diizinkan hukum yang berlaku.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-base font-bold text-[var(--ink)]">8. Penghentian</h2>
          <p>
            Kami dapat menangguhkan akun yang melanggar syarat ini. Anda dapat berhenti kapan
            saja dengan menghapus akun — lihat halaman Keamanan.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-base font-bold text-[var(--ink)]">9. Hukum yang berlaku</h2>
          <p>Syarat ini diatur oleh hukum Republik Indonesia.</p>
        </section>
        <section>
          <h2 className="mb-2 text-base font-bold text-[var(--ink)]">10. Kontak</h2>
          <p>
            legal@skuycv.id — Jl. Contoh No. 1, Bandung, Jawa Barat, Indonesia.
          </p>
        </section>
      </div>
    </article>
  );
}
