# Arsitektur Skuy_CV

> Dokumen ini adalah acuan teknis. Bahasa dokumen: Bahasa Indonesia. Kode: TypeScript.

## 1. Ringkasan Keputusan Teknis

| Area | Pilihan | Alasan |
|---|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript + Tailwind | SSR untuk SEO (halaman template & contoh CV), RSC, ekosistem matang |
| PWA | manifest + service worker manual (tanpa next-pwa) | Kontrol penuh strategi cache, tanpa dependensi ekstra yang sering bentrok dengan App Router |
| Backend | Express + TypeScript (modular) | Ringan, mudah diaudit, jalur migrasi ke NestJS jelas (struktur folder sudah per-modul) |
| WebSocket | Socket.IO (`/ws`) | Sinkronisasi CV lintas perangkat, pencabutan sesi, dan status koneksi |
| DB | PostgreSQL (produksi) / SQLite (dev tanpa Docker) | Prisma ORM sama untuk keduanya; dev instan di mesin tanpa Docker |
| Cache/Rate limit | Redis (produksi) / memori proses (dev) | Abstraksi `RateLimiter` menyembunyikan perbedaan |
| Mobile | Capacitor membungkus PWA | Satu basis kode, akses native (biometrik, push, share) |
| PDF | Playwright headless Chromium, HTML→PDF | Teks dapat diseleksi, layout = persis pratinjau (satu kode template untuk keduanya) |
| Auth | Argon2id + pepper, access token JWT 10m + refresh token rotasi (opaque, hash di DB), cookie HttpOnly | OWASP ASVS L2; deteksi reuse refresh token |

## SEO publik dan privasi

Web menghasilkan `/robots.txt` dan `/sitemap.xml` berdasarkan `NEXT_PUBLIC_SITE_URL`. Sitemap hanya memuat halaman informasi publik. Halaman akun, editor, administrasi, pelacak lamaran, dan tautan CV publik diberi kebijakan `noindex`; konten CV tidak dimasukkan ke sitemap.

**Kunci konsistensi:** template CV adalah komponen React di `packages/templates`. Pratinjau web dan PDF server memakai komponen yang sama → *what you see is what you print*.

## 2. Diagram Konteks Sistem

```mermaid
flowchart LR
    subgraph Klien
        W[Browser / PWA - apps/web]
        M[Aplikasi Android & iOS - apps/mobile Capacitor]
    end
    subgraph Edge
        N[Nginx / TLS, HSTS, WAF, rate limit]
    end
    subgraph Skuy_CV Core
        API[API Express - apps/api]
        WS[Socket.IO /ws]
        PDF[Renderer PDF Playwright]
    end
    PG[(PostgreSQL)]
    RD[(Redis)]
    S3[(Object Storage foto)]
    EXT[Layanan eksternal: HIBP, Resend email, OTP WA/SMS, AI opsional]

    W --> N
    M --> N
    N --> API
    N --> WS
    API --> PG
    API --> RD
    API --> S3
    API --> PDF
    WS --> PG
    API <--> EXT
```

## 3. Diagram Alur Autentikasi dan Sesi

```mermaid
sequenceDiagram
    participant C as Klien (web/mobile)
    participant A as API
    participant D as Database
    participant R as Redis
    participant IO as Socket.IO

    C->>A: POST /auth/login {email, password}
    A->>R: cek rate limit (per-IP + per-akun)
    A->>A: Argon2id verify (dummy hash bila user tak ada → waktu konstan)
    A->>D: buat Session {refreshTokenHash, device, ip}
    A->>R: SET sess:{sid} EX ttl
    A-->>C: Set-Cookie skuy_rt (HttpOnly, Secure, SameSite=Strict) + accessToken JWT (10 mnt)
    C->>IO: connect /ws (auth: accessToken)
    IO->>D: validasi JWT + sesi aktif
    IO-->>C: join room user:{userId}, presence

    Note over C,IO: Rotasi refresh token
    C->>A: POST /auth/refresh (cookie)
    A->>D: cocokkan hash; token lama dipakai ulang? → revoke sesi + audit
    A->>D: rotasi hash baru, perpanjang 30 hari
    A-->>C: accessToken baru

    Note over IO: Logout jarak jauh
    A->>D: revoke Session(id)
    A->>R: DEL sess:{sid}
    A->>IO: emit session:revoked → room user:{userId}
    IO-->>C: client target menutup sesi & logout seketika
```

## 4. Alur Sinkronisasi CV (WebSocket)

```mermaid
sequenceDiagram
    participant HP as HP (offline lalu online)
    participant LT as Laptop
    participant IO as Socket.IO
    participant D as Database

    HP->>HP: edit → debounce 800ms → antrean lokal (localStorage)
    LT->>IO: cv:update {cvId, data, theme, sectionOrder, rev}
    IO->>D: validasi Zod + kepemilikan + cek revision (optimistic concurrency)
    IO-->>LT: ack {ok, revision}
    IO-->>HP: broadcast cv:updated (ketika HP online kembali + flush antrean)
    HP->>IO: flush antrean → rev terbaru
    IO->>IO: konflik rev → client refresh state dari server
```

Kebijakan konflik MVP: **last-write-wins dengan nomor revisi**. Bila `rev` klien < server, server menolak dan mengirim state terbaru (klien merge manual sederhana). CRDT/OT adalah item roadmap V3.

## 5. Skema Database (ringkas — sumber kebenaran: `apps/api/prisma/schema.prisma`)

```mermaid
erDiagram
    User ||--o{ Session : memiliki
    User ||--o{ Cv : memiliki
    User ||--o{ OtpCode : memiliki
    User ||--o{ BackupCode : memiliki
    User ||--o{ LoginEvent : memiliki
    User ||--o{ AuditLog : memiliki
    User ||--o{ Photo : unggah
    Cv ||--o{ CvVersion : riwayat
    Cv ||--o{ Application : "V3 pelacak lamaran (opsional)"

    User {
        string id PK
        string email UK
        string username UK "opsional"
        string passwordHash "Argon2id+pepper"
        string phoneEnc "AES-256-GCM"
        string role "USER|ADMIN (divalidasi Zod)"
        datetime emailVerifiedAt
        boolean twoFactorEnabled
        int failedLogins
        datetime lockedUntil
        datetime deleteAfter "hard delete terjadwal"
    }
    Session {
        string id PK
        string refreshTokenHash UK "sha256"
        string deviceInfo
        datetime expiresAt
        datetime revokedAt "nullable"
    }
    Cv {
        string id PK "UUID"
        json data "data CV tervalidasi Zod"
        json theme "warna, font, skala"
        string sectionOrder "JSON array"
        int revision
        string publicSlug UK "V2"
        boolean publicEnabled "V2"
    }
    CvVersion {
        json data
        json theme
        int revision
    }
    OtpCode {
        string codeHash "sha256+pepper"
        string purpose "EMAIL_VERIFY|PASSWORD_RESET|..."
        datetime expiresAt
        int attempts
    }
    LoginEvent {
        boolean success
        string reason
        string ip
    }
    AuditLog {
        string action "LOGIN, PASSWORD_CHANGE, EXPORT, ..."
        json meta
    }
    Photo {
        string id PK
        string path "di luar web root"
        int size
    }
```

Catatan desain:
- Semua ID adalah UUID (anti enumeration / IDOR).
- Helper enkripsi tingkat kolom AES-256-GCM dengan kunci terpisah (`DATA_KEYS`) tersedia untuk data sensitif akun (mis. nomor HP akun / rahasia 2FA). Nomor HP yang diisi sebagai isi CV disimpan di dalam data CV milik pengguna (JSON), bukan kolom `phoneEnc`.
- Tanpa enum di DB agar schema identik antara SQLite dev dan PostgreSQL produksi; nilai divalidasi Zod di lapisan aplikasi.
- `LoginEvent` + `AuditLog` untuk deteksi anomali login & audit kepatuhan UU PDP.

## 6. Alur Ekspor PDF

```mermaid
flowchart LR
    C[Klien klik Unduh PDF] -->|POST /cvs/:id/export| A[API]
    A --> V[validasi Zod + kepemilikan]
    V --> T[renderCvHtml: template React → renderToStaticMarkup + CSS inline]
    T --> P[Playwright: setContent → page.pdf A4]
    P --> Q[semaphore: maks 2 render paralel, timeout 30s]
    Q --> B[Buffer PDF → respons stream]
    B --> AU[AuditLog EXPORT]
```

Di produksi, renderer berjalan dalam container image Playwright (non-root, tanpa jaringan eksternal yang tidak dibutuhkan, filesystem read-only kecuali tmp). HTML tidak memuat font/as eksternal → tidak ada SSRF/leak lewat render.

## 7. Topologi Deployment

```mermaid
flowchart TB
    subgraph Internet
        U[Pengguna]
    end
    subgraph VPS/Kubernetes
        NG[Nginx :443 TLS 1.3, HSTS] --> WEB[container web standalone]
        NG --> API[container api image Playwright]
        API --> PG[(PostgreSQL volume terenkripsi)]
        API --> RD[(Redis)]
        API --> ST[(volume uploads privat)]
    end
    CI[GitHub Actions] -->|build & scan & deploy| NG
```

Lingkungan: `dev` (lokal, SQLite+memori), `staging` (docker-compose, domain terpisah), `prod` (rahasia dari secret manager, DB tidak terekspos publik, backup terenkripsi harian).
