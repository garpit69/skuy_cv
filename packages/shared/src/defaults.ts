import {
  type CvData,
  type CvTheme,
  type SectionId,
  SECTION_IDS,
  newId,
} from "./schema.js";

export function emptyCv(): CvData {
  return {
    profile: {
      fullName: "",
      title: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      province: "",
      website: "",
      linkedin: "",
      github: "",
      photoId: null,
      gender: "",
      birthPlace: "",
      birthDate: "",
      religion: "",
      maritalStatus: "",
      nationality: "",
    },
    summary: "",
    experiences: [],
    education: [],
    skills: [],
    certifications: [],
    projects: [],
    organizations: [],
    languages: [],
    references: [],
    customSections: [],
  };
}

export function defaultTheme(overrides: Partial<CvTheme> = {}): CvTheme {
  return {
    templateId: "ats-klasik",
    color: "#0f766e",
    fontFamily: "sans",
    fontScale: 1,
    spacing: 1,
    showPhoto: false,
    privacyMode: false,
    photoPosition: "top-right",
    photoX: 82,
    photoY: 3,
    photoShape: "rounded",
    photoSize: 90,
    ...overrides,
  };
}

export function defaultSectionOrder(): string[] {
  return [
    "summary",
    "experiences",
    "education",
    "skills",
    "projects",
    "certifications",
    "organizations",
    "languages",
    "references",
  ];
}

export function sanitizeSectionOrder(order: string[], data: CvData): string[] {
  const base = [...SECTION_IDS];
  const customIds = data.customSections.map((s) => s.id);
  const valid = new Set<string>([...base, ...customIds]);
  const seen = new Set<string>();
  const result: string[] = [];
  for (const id of order) {
    if (valid.has(id) && !seen.has(id)) {
      seen.add(id);
      result.push(id);
    }
  }
  for (const id of [...base, ...customIds]) {
    if (!seen.has(id)) {
      seen.add(id);
      result.push(id);
    }
  }
  return result.slice(0, 40);
}

export function sampleCv(): CvData {
  const b = (...items: string[]) => items;
  return {
    profile: {
      fullName: "Rizky Pratama",
      title: "Frontend Developer",
      email: "rizky.pratama@email.com",
      phone: "+62 812-3456-7890",
      address: "Jl. Merdeka No. 45",
      city: "Bandung",
      province: "Jawa Barat",
      website: "rizkypratama.dev",
      linkedin: "linkedin.com/in/rizkypratama",
      github: "github.com/rizkypratama",
      photoId: null,
      gender: "Laki-laki",
      birthPlace: "Bandung",
      birthDate: "1998-04-12",
      religion: "Islam",
      maritalStatus: "Belum menikah",
      nationality: "Indonesia",
    },
    summary:
      "Frontend Developer dengan 3 tahun pengalaman membangun aplikasi web yang dipakai ribuan pengguna. Terbiasa bekerja lintas fungsi dengan desainer dan backend, fokus pada performa dan aksesibilitas. Sedang mencari kesempatan berkontribusi di tim produk yang berorientasi data.",
    experiences: [
      {
        id: newId(),
        role: "Frontend Developer",
        company: "PT Teknologi Nusantara",
        employmentType: "full-time",
        location: "Bandung (Hybrid)",
        start: "2022-07",
        end: "",
        current: true,
        bullets: b(
          "Membangun ulang dashboard internal yang dipakai 1.200+ karyawan, memangkas waktu muat dari 8 detik menjadi 1,9 detik",
          "Memimpin migrasi 40+ komponen ke design system baru bersama tim desain",
          "Menurunkan bug produksi UI sebesar 35% lewat penerapan tes komponen otomatis",
        ),
      },
      {
        id: newId(),
        role: "Web Developer Intern",
        company: "Startup Mahasiswa",
        employmentType: "internship",
        location: "Remote",
        start: "2021-06",
        end: "2021-12",
        current: false,
        bullets: b(
          "Mengembangkan landing page UMKM untuk 15 klien dengan skor Lighthouse 95+",
        ),
      },
    ],
    education: [
      {
        id: newId(),
        institution: "Universitas Padjadjaran",
        degree: "S1",
        field: "Teknik Informatika",
        gpa: "3.72/4.00",
        start: "2017",
        end: "2021",
        highlights: b("Skripsi: aplikasi rekomendasi beasiswa berbasis profil mahasiswa"),
      },
    ],
    skills: [
      { id: newId(), name: "React & Next.js", level: 5 },
      { id: newId(), name: "TypeScript", level: 4 },
      { id: newId(), name: "Tailwind CSS", level: 4 },
      { id: newId(), name: "Node.js", level: 3 },
      { id: newId(), name: "SQL (PostgreSQL)", level: 3 },
      { id: newId(), name: "Figma", level: 3 },
    ],
    certifications: [
      {
        id: newId(),
        name: "Meta Front-End Developer Professional Certificate",
        issuer: "Coursera",
        issueDate: "2022",
        credentialId: "MFE-2022-8891",
        url: "",
      },
    ],
    projects: [
      {
        id: newId(),
        name: "SahamKu",
        role: "Developer utama",
        url: "github.com/rizkypratama/sahamku",
        description: "Aplikasi pelacak portofolio saham dengan notifikasi harga.",
        bullets: b("Digunakan 500+ pengguna pada bulan pertama peluncuran"),
      },
    ],
    organizations: [
      {
        id: newId(),
        name: "Himpunan Mahasiswa Informatika",
        role: "Kepala Divisi Multimedia",
        start: "2018",
        end: "2019",
        description: "Mengelola 30+ konten publikasi dan webinar teknologi bulanan.",
      },
    ],
    languages: [
      { id: newId(), name: "Bahasa Indonesia", level: "native" },
      { id: newId(), name: "Bahasa Inggris", level: "advanced" },
    ],
    references: [],
    customSections: [],
  };
}

export function isSectionId(value: string): value is SectionId {
  return (SECTION_IDS as readonly string[]).includes(value);
}
