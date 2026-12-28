"use client";

import { useMemo, useState } from "react";
import type { CvData } from "@skuy-cv/shared";
import { Button, Select, TextInput } from "@skuy-cv/ui";
import { useI18n } from "@/lib/i18n";

type WordingType = "whatsapp" | "email" | "cover_letter" | "follow_up" | "linkedin";
type WordingTone = "formal" | "kreatif" | "freshgrad";

export function WordingGeneratorModal({
  data,
  isOpen,
  onClose,
}: {
  data: CvData;
  isOpen: boolean;
  onClose: () => void;
  lang?: string;
}) {
  const { t, lang } = useI18n();
  const isEn = lang === "en";
  const p = data.profile;

  const [company, setCompany] = useState("");
  const [targetRole, setTargetRole] = useState(p.title || "");
  const [hrdName, setHrdName] = useState(isEn ? "Hiring Team" : "Bapak/Ibu Tim Rekrutmen");
  const [jobSource, setJobSource] = useState("LinkedIn");
  const [hrdPhone, setHrdPhone] = useState("");
  const [wordingType, setWordingType] = useState<WordingType>("whatsapp");
  const [tone, setTone] = useState<WordingTone>("formal");
  const [copied, setCopied] = useState(false);

  const generatedText = useMemo(() => {
    const applicantName = p.fullName.trim() || (isEn ? "Applicant Name" : "Nama Pelamar");
    const role = targetRole.trim() || p.title.trim() || (isEn ? "Target Role" : "Posisi yang Dilamar");
    const comp = company.trim() || (isEn ? "[Company Name]" : "[Nama Perusahaan]");
    const hrd = hrdName.trim() || (isEn ? "Hiring Team" : "Bapak/Ibu Tim HRD");
    const phone = p.phone.trim() || (isEn ? "[Phone Number]" : "[Nomor Telepon/WA]");
    const email = p.email.trim() || (isEn ? "[Email Address]" : "[Alamat Email]");
    const portfolio = p.website.trim() || p.linkedin.trim() || p.github.trim();

    const topSkills = data.skills
      .map((s) => s.name.trim())
      .filter(Boolean)
      .slice(0, 4)
      .join(", ");

    const lastExp = data.experiences[0];
    const latestEdu = data.education[0];

    if (isEn) {
      const introTone =
        tone === "kreatif"
          ? `Hi ${hrd}! I noticed the *${role}* opening at *${comp}* via *${jobSource}* and got really excited about the team's mission.`
          : tone === "freshgrad"
          ? `Dear ${hrd}, I am ${applicantName}, a ${latestEdu ? `${latestEdu.degree || "graduate"} in ${latestEdu.field || "relevant field"} from ${latestEdu.institution}` : "motivated fresh graduate"} applying for the ${role} role at ${comp} via ${jobSource}.`
          : `Dear ${hrd} at ${comp}, my name is ${applicantName}. I am writing to apply for the ${role} position advertised on ${jobSource}.`;

      const expSentenceEn = lastExp
        ? `Previously as a ${lastExp.role} at ${lastExp.company}, I developed hands-on impact${topSkills ? ` in ${topSkills}` : ""}.`
        : topSkills
        ? `I bring strong foundational competency in ${topSkills}.`
        : "I am ready to contribute quickly with strong ownership and attention to quality.";

      if (wordingType === "whatsapp") {
        return `${introTone}

${expSentenceEn}

I have attached my latest Curriculum Vitae (CV)${portfolio ? ` along with my portfolio (${portfolio})` : ""} for your review.

I would greatly appreciate the opportunity for an interview to share how I can add value to ${comp}. Thank you for your time.

Best regards,
*${applicantName}*
WhatsApp: ${phone}
Email   : ${email}`;
      }

      if (wordingType === "linkedin") {
        return `Hi ${hrd}, hope your week is going well!

I just submitted my application for the ${role} opening at ${comp} (via ${jobSource}). ${expSentenceEn}

${portfolio ? `You can also check my portfolio here: ${portfolio}. ` : ""}Would love to connect and discuss how my background aligns with what your team is building. Thank you!

Best,
${applicantName}`;
      }

      if (wordingType === "email") {
        return `Subject: Application for ${role} — ${applicantName}

Dear ${hrd},
${comp}

${introTone}

${expSentenceEn}

Please find attached my Curriculum Vitae (CV)${portfolio ? ` and portfolio (${portfolio})` : ""} for your evaluation.

Thank you very much for your time and consideration. I look forward to the opportunity to speak further.

Sincerely,
${applicantName}
Phone : ${phone}
Email : ${email}`;
      }

      if (wordingType === "cover_letter") {
        return `[Date]

${hrd}
${comp}

RE: Application for the ${role} Position

Dear ${hrd},

I am writing to express my strong interest in the ${role} opportunity at ${comp} as listed on ${jobSource}.

${expSentenceEn}

Across my projects and responsibilities, I focus on clear communication, measurable outcomes, and continuous improvement. I admire the work ${comp} delivers and would welcome the chance to contribute directly to your goals.

Attached is my CV detailing my background and qualifications. Thank you for your time and consideration.

Sincerely,
${applicantName}
${phone} | ${email}`;
      }

      return `Subject: Follow-up on Job Application: ${role} — ${applicantName}

Dear ${hrd},

I hope you are having a productive week. I am writing to respectfully follow up on my application for the ${role} role at ${comp}, submitted via ${jobSource}.

I remain very enthusiastic about joining ${comp} and would gladly provide any additional details needed for your review.

Warm regards,
${applicantName}
Phone : ${phone}
Email : ${email}`;
    }

    // Bahasa Indonesia Sesuai PUEBI / KBBI
    const eduInfo = latestEdu
      ? `lulusan ${latestEdu.institution}${latestEdu.field ? ` bidang ${latestEdu.field}` : ""}`
      : "lulusan baru yang berdedikasi";

    const expSentenceId =
      tone === "freshgrad"
        ? `Sebagai ${eduInfo}, saya terbiasa aktif dalam proyek maupun organisasi${topSkills ? ` dengan penguasaan pada ${topSkills}` : ""}.`
        : lastExp
        ? `Saya memiliki pengalaman sebagai ${lastExp.role} di ${lastExp.company}${topSkills ? ` dengan kompetensi utama pada ${topSkills}` : ""}.`
        : topSkills
        ? `Saya menguasai keahlian utama dalam bidang ${topSkills}.`
        : "Saya siap berkontribusi secara optimal dengan etos kerja yang disiplin dan adaptif.";

    if (wordingType === "whatsapp") {
      if (tone === "kreatif") {
        return `Halo ${hrd} ${comp}, selamat pagi/siang.

Perkenalkan, saya *${applicantName}*. Saya sangat tertarik melamar posisi *${role}* yang saya lihat melalui *${jobSource}*.

${expSentenceId}

Berikut saya lampirkan berkas CV terbaru${portfolio ? ` beserta tautan portofolio (${portfolio})` : ""} sebagai bahan pertimbangan. Besar harapan saya dapat berdiskusi lebih lanjut pada tahap wawancara. Terima kasih atas waktunya!

Salam hangat,
*${applicantName}*
WhatsApp : ${phone}
Email    : ${email}`;
      }

      return `Selamat pagi/siang, ${hrd} ${comp}.

Perkenalkan, saya *${applicantName}*. Sehubungan dengan informasi lowongan kerja yang dimuat melalui *${jobSource}* untuk posisi *${role}*, saya bermaksud mengajukan lamaran guna bergabung di ${comp}.

${expSentenceId}

Bersama pesan ini, saya melampirkan berkas Curriculum Vitae (CV)${portfolio ? ` serta tautan portofolio (${portfolio})` : ""} untuk bahan pertimbangan Bapak/Ibu.

Besar harapan saya untuk memperoleh kesempatan wawancara. Terima kasih atas perhatian dan waktu Bapak/Ibu.

Hormat saya,
*${applicantName}*
No. WhatsApp : ${phone}
Email        : ${email}`;
    }

    if (wordingType === "linkedin") {
      return `Halo ${hrd}, semoga dalam keadaan sehat dan baik.

Perkenalkan, saya ${applicantName}. Saya baru saja mengirimkan lamaran untuk posisi ${role} di ${comp} melalui ${jobSource}.

${expSentenceId}${portfolio ? `\nPortofolio/karya saya dapat dilihat di: ${portfolio}.` : ""}

Apabila ada waktu luang, saya sangat senang dapat berdiskusi lebih lanjut mengenai bagaimana latar belakang saya dapat mendukung target tim di ${comp}. Terima kasih!

Salam hormat,
${applicantName}`;
    }

    if (wordingType === "email") {
      return `Subjek: Lamaran Pekerjaan — ${role} — ${applicantName}

Yth. ${hrd}
${comp}
Di tempat

Dengan hormat,

Sehubungan dengan informasi lowongan pekerjaan untuk posisi ${role} di ${comp} yang saya peroleh melalui ${jobSource}, bersama surat elektronik ini saya bermaksud mengajukan permohonan kerja.

${expSentenceId}

Sebagai bahan pertimbangan Bapak/Ibu, turut saya lampirkan:
1. Curriculum Vitae (CV) terbaru
${portfolio ? `2. Portofolio hasil karya (${portfolio})\n` : ""}
Besar harapan saya untuk diberikan kesempatan menghadiri sesi wawancara guna memaparkan kualifikasi saya secara lebih rinci. Atas perhatian dan kesempatan yang Bapak/Ibu berikan, saya ucapkan terima kasih.

Hormat saya,
${applicantName}
No. HP/WA : ${phone}
Email     : ${email}`;
    }

    if (wordingType === "cover_letter") {
      return `Hal: Surat Lamaran Kerja — ${role}

Kepada Yth.
${hrd}
${comp}

Dengan hormat,

Berdasarkan informasi lowongan kerja yang dimuat pada ${jobSource}, saya bermaksud mengajukan lamaran pekerjaan untuk posisi ${role} di perusahaan yang Bapak/Ibu pimpin.

${expSentenceId}

Saya meyakini bahwa latar belakang, ketelitian, serta komitmen saya terhadap mutu kerja akan memberikan kontribusi positif bagi pencapaian target ${comp}. Saya terbiasa bekerja secara terstruktur, komunikatif, dan berorientasi pada solusi nyata.

Terlampir berkas Curriculum Vitae (CV) sebagai rangkuman riwayat pengalaman serta kompetensi saya. Saya menyambut baik kesempatan untuk menghadiri sesi wawancara. Atas perhatian Bapak/Ibu, saya mengucapkan terima kasih.

Hormat saya,

${applicantName}
Kontak: ${phone} | ${email}`;
    }

    return `Subjek: Tindak Lanjut Lamaran Kerja: ${role} — ${applicantName}

Yth. ${hrd}
${comp}

Dengan hormat,

Semoga Bapak/Ibu senantiasa dalam keadaan baik dan sehat.

Saya ingin menindaklanjuti permohonan lamaran kerja yang telah saya kirimkan sebelumnya untuk posisi ${role} melalui ${jobSource}.

Saya tetap memiliki antusiasme dan komitmen yang kuat untuk berkontribusi di ${comp}. Apabila terdapat dokumen tambahan atau informasi lain yang diperlukan, saya siap melengkapinya kapan saja.

Terima kasih atas waktu dan perhatian Bapak/Ibu dalam memproses berkas lamaran saya.

Hormat saya,
${applicantName}
No. HP/WA : ${phone}
Email     : ${email}`;
  }, [p, targetRole, company, hrdName, jobSource, wordingType, tone, data, isEn]);

  if (!isOpen) return null;

  const handleCopy = () => {
    void navigator.clipboard.writeText(generatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadTxt = () => {
    const filename = `Wording_Lamar_${targetRole || "Pekerjaan"}_${company || "Perusahaan"}.txt`;
    const blob = new Blob([generatedText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleOpenWhatsApp = () => {
    const cleanPhone = hrdPhone.replace(/\D/g, "");
    const encoded = encodeURIComponent(generatedText);
    const waUrl = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="cv-modal print:hidden fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col rounded-3xl border border-[var(--line)] bg-white shadow-2xl dark:bg-[var(--surface)] overflow-hidden">
        {/* Header Modal */}
        <div className="flex items-center justify-between border-b border-[var(--line)] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[var(--accent)] dark:bg-red-950/40">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--ink)]">
                {t("wordingModalTitle")}
              </h3>
              <p className="text-xs text-[var(--muted)]">
                {t("wordingModalDesc")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("closeBtn")}
            className="rounded-full p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Tab Jenis Template Wording */}
        <div className="flex flex-wrap border-b border-[var(--line)] bg-[var(--background)] px-6 pt-2">
          {(
            [
              { id: "whatsapp", label: t("tabWhatsApp") },
              { id: "email", label: t("tabEmail") },
              { id: "cover_letter", label: t("tabCoverLetter") },
              { id: "linkedin", label: isEn ? "LinkedIn DM" : "Pesan LinkedIn" },
              { id: "follow_up", label: t("tabFollowUp") },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setWordingType(tab.id)}
              className={`border-b-2 px-4 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                wordingType === tab.id
                  ? "border-[var(--accent)] text-[var(--accent)]"
                  : "border-transparent text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Isi Modal: Form Konfigurasi & Teks Hasil */}
        <div className="grid flex-1 overflow-y-auto p-6 gap-6 md:grid-cols-[290px_minmax(0,1fr)]">
          {/* Kolom Kiri: Input Target Lamaran & Gaya Bahasa */}
          <div className="flex flex-col gap-4 border-b border-[var(--line)] pb-4 md:border-b-0 md:border-r md:pr-6">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              {isEn ? "Wording Settings:" : "Pengaturan Template:"}
            </span>

            <div className="flex flex-col gap-3">
              <div>
                <label className="text-xs font-medium text-[var(--muted)] block mb-1">
                  {isEn ? "Writing Tone / Style" : "Gaya Bahasa Wording"}
                </label>
                <Select value={tone} onChange={(e) => setTone(e.target.value as WordingTone)}>
                  <option value="formal">{isEn ? "Formal Corporate (Standard)" : "Formal Korporat (Baku KBBI)"}</option>
                  <option value="kreatif">{isEn ? "Creative / Startup (Warm)" : "Kreatif / Startup (Luwes & Hangat)"}</option>
                  <option value="freshgrad">{isEn ? "Fresh Graduate / Internship" : "Fresh Graduate / Magang"}</option>
                </Select>
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--muted)] block mb-1">
                  {t("targetCompanyLabel")}
                </label>
                <TextInput
                  value={company}
                  placeholder={isEn ? "e.g., Tech Solutions Inc." : "cth: PT Solusi Teknologi Nusantara"}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--muted)] block mb-1">
                  {t("targetRoleLabel")}
                </label>
                <TextInput
                  value={targetRole}
                  placeholder={p.title || (isEn ? "e.g., Frontend Developer" : "cth: Frontend Developer")}
                  onChange={(e) => setTargetRole(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-[var(--muted)] block mb-1">
                    {t("hrdNameLabel")}
                  </label>
                  <TextInput
                    value={hrdName}
                    placeholder={isEn ? "Hiring Team" : "Bapak/Ibu Tim HRD"}
                    onChange={(e) => setHrdName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[var(--muted)] block mb-1">
                    {t("jobSourceLabel")}
                  </label>
                  <Select value={jobSource} onChange={(e) => setJobSource(e.target.value)}>
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="JobStreet">JobStreet</option>
                    <option value="Indeed">Indeed</option>
                    <option value="Glints">Glints</option>
                    <option value="Kalibrr">Kalibrr</option>
                    <option value={isEn ? "Careers Page" : "Situs Resmi Karier"}>{isEn ? "Careers Page" : "Situs Karier"}</option>
                    <option value="Instagram">Instagram</option>
                    <option value={isEn ? "Referral" : "Rekomendasi Rekan"}>{isEn ? "Referral" : "Rekomendasi"}</option>
                  </Select>
                </div>
              </div>

              {wordingType === "whatsapp" && (
                <div>
                  <label className="text-xs font-medium text-[var(--muted)] block mb-1">
                    {t("hrdPhoneLabel")}
                  </label>
                  <TextInput
                    value={hrdPhone}
                    placeholder="628123456789"
                    onChange={(e) => setHrdPhone(e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Kolom kanan: pratinjau wording dan tombol aksi */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                {isEn ? "Live Wording Preview:" : "Pratinjau Hasil Wording:"}
              </p>
              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                {t("syncStatusBadge")}
              </span>
            </div>

            <textarea
              readOnly
              rows={16}
              value={generatedText}
              className="w-full flex-1 rounded-2xl border border-[var(--line)] bg-[var(--background)] p-4 font-mono text-xs leading-relaxed text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] dark:bg-[var(--background)] resize-none"
            />

            {/* Tombol Aksi */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <Button
                variant={copied ? "secondary" : "primary"}
                onClick={handleCopy}
                className="flex-1 cursor-pointer"
              >
                {copied ? t("copiedBtn") : t("copyTextBtn")}
              </Button>

              <Button variant="secondary" onClick={handleDownloadTxt} className="cursor-pointer">
                {t("downloadTxtBtn")}
              </Button>

              {wordingType === "whatsapp" && (
                <button
                  type="button"
                  onClick={handleOpenWhatsApp}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#16a34a] px-4 py-2 text-xs font-bold text-white shadow-xs hover:opacity-90 transition active:scale-[0.98] cursor-pointer"
                >
                  <span>{t("sendWaBtn")}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer Modal */}
        <div className="flex items-center justify-between border-t border-[var(--line)] px-5 py-3 text-xs text-[var(--muted)]">
          <span>{isEn ? "Tip: Attach your downloaded PDF CV alongside this message." : "Tips: Sertakan berkas PDF CV yang telah diunduh dari Skuy_CV bersama pesan ini."}</span>
          <Button variant="ghost" onClick={onClose} className="cursor-pointer">
            {t("closeBtn")}
          </Button>
        </div>
      </div>
    </div>
  );
}
