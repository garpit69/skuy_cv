export const metadata = {
  title: "Kebijakan privasi",
  description: "Bagaimana Skuy_CV mengumpulkan, memakai, dan melindungi data Anda (UU PDP).",
};

const lastUpdated = "11 November 2026";

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-8 sm:px-6 text-sm leading-relaxed text-[var(--muted)]">
      <div className="border-b border-[var(--line)] pb-6 mb-8">
        <p className="eyebrow mb-2">Legalitas & Privasi</p>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)]">Kebijakan Privasi</h1>
        <p className="mt-2 text-xs text-[var(--muted)]">Terakhir diperbarui: {lastUpdated}</p>
      </div>

      <div className="grid gap-8">
        <section>
          <h2 className="mb-2 text-base font-bold text-[var(--ink)]">1. Ringkasan singkat</h2>
          <p>
            Kami hanya mengumpulkan data yang diperlukan untuk layanan membuat dan membagikan CV:
            akun (nama, email, username opsional, hash kata sandi), isi CV yang Anda tulis, dan
            catatan teknis minimum (log keamanan). Kami tidak menjual data Anda. Anda dapat
            mengunduh atau menghapus seluruh data kapan saja.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-base font-bold text-[var(--ink)]">2. Data yang kami kumpulkan</h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Data akun: nama, email, username (opsional), hash kata sandi (Argon2id + pepper).</li>
            <li>Isi CV: seluruh data yang Anda isi di editor, termasuk data pribadi tambahan untuk format CPNS/BUMN bila Anda mengisinya. Kolom sensitif disimpan terenkripsi (AES-256-GCM).</li>
            <li>Foto profil (opsional): disimpan terenkripsi, dibuang metadata EXIF-nya, hanya bisa diakses oleh Anda.</li>
            <li>Log keamanan: alamat IP dianonimkan, user agent, dan peristiwa penting (login, ubah sandi) — untuk deteksi penyalahgunaan sesuai kepentingan sah kami.</li>
          </ul>
        </section>
        <section>
          <h2 className="mb-2 text-base font-bold text-[var(--ink)]">3. Dasar & tujuan pemrosesan</h2>
          <p>
            Pemrosesan didasarkan pada pelaksanaan perjanjian (menyediakan layanan), persetujuan
            (fitur opsional seperti tautan publik dan bantuan AI), kewajiban hukum, dan
            kepentingan sah (keamanan sistem) — selaras dengan UU No. 27 Tahun 2022 tentang
            Pelindungan Data Pribadi (UU PDP).
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-base font-bold text-[var(--ink)]">4. Berbagi data</h2>
          <p>
            Kami tidak menjual atau menyewakan data Anda. Data hanya diproses oleh penyedia
            infrastruktur yang diperlukan (hosting basis data, pengirim email) berdasarkan
            perjanjian pemroses data, dan hanya diungkap bila diwajibkan hukum. Saat Anda memakai
            bantuan AI (opsional), cuplikan teks yang Anda setujui dikirim ke penyedia model
            bahasa — selalu dengan persetujuan eksplisit per penggunaan.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-base font-bold text-[var(--ink)]">5. Retensi & hapus data</h2>
          <p>
            Akun aktif: data CV disimpan selama akun ada. Penghapusan akun (dari halaman
            Keamanan) menandai data untuk dihapus permanen maksimal 7 hari kemudian, termasuk
            seluruh CV, versi, dan foto. Backup terenkripsi diperbarui siklis maksimal 30 hari.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-base font-bold text-[var(--ink)]">6. Hak Anda</h2>
          <p>
            Sesuai UU PDP Anda berhak mengakses, memperbaiki, menghapus, membatasi, dan
            mem-portabilitaskan data pribadi Anda, serta menarik persetujuan. Sebagian besar bisa
            Anda lakukan sendiri langsung di aplikasi (unduh, hapus akun). Permintaan lain:
            privacy@skuycv.id — dibalas maksimal 30 hari.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-base font-bold text-[var(--ink)]">7. Keamanan</h2>
          <p>
            HTTPS/TLS wajib, kata sandi di-hash Argon2id, token sesi di-rotate dengan deteksi
            penyalahgunaan, pembatasan laju (rate limiting), audit log, dan praktik aman
            pengembangan mengikuti OWASP ASVS Level 2. Detail teknis tersedia di{" "}
            <code className="rounded bg-[var(--surface-2)] px-1.5 py-0.5 text-xs text-[var(--ink)]">/.well-known/security.txt</code> layanan API kami.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-base font-bold text-[var(--ink)]">8. Cookie</h2>
          <p>
            Kami hanya memakai cookie teknis untuk sesi masuk (HttpOnly, SameSite=Strict) — tanpa
            cookie pelacak pihak ketiga, tanpa iklan.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-base font-bold text-[var(--ink)]">9. Anak di bawah umur</h2>
          <p>Layanan ini tidak ditujukan bagi pengguna di bawah 13 tahun.</p>
        </section>
        <section>
          <h2 className="mb-2 text-base font-bold text-[var(--ink)]">10. Perubahan kebijakan</h2>
          <p>
            Perubahan material akan diberitahukan lewat email dan in-app notification minimal 7
            hari sebelum berlaku.
          </p>
        </section>
      </div>
    </article>
  );
}
