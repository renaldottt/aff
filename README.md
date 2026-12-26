# Affilliate (Video + Safelink + Admin)

Aplikasi Next.js (App Router, TypeScript, Tailwind) untuk pemutar video YouTube via embed, safelink dengan pencatatan klik, generator link, dan dashboard admin.

## Fitur
- `/` — halaman depan
- `/admin/links` — daftar video + form generate safelink dari URL/ID YouTube (di `#generate`)
- `/safelink?id=ID_YOUTUBE` — tunggu sebentar lalu lanjut ke video, mencatat klik + device
- `/watch?id=ID_YOUTUBE` — pemutar video penuh (YouTube iframe)
- `/admin/login` — login admin (berbasis env + session cookie)
- `/admin/dashboard` — statistik & chart dari database
- `/admin/links/[id]` — detail video + statistik per link
- `/admin/ads` — kelola iklan (HTML/script atau link affiliate seperti Shopee) yang tampil di halaman safelink

## Stack
- Next.js 16, React 19, TypeScript, Tailwind CSS
- Prisma + PostgreSQL
- Recharts (chart dashboard)
- Docker + Docker Compose

## Jalankan lokal (Docker — paling mudah)
```bash
cp .env.example .env
docker compose up -d --build
```
Buka `http://localhost:3000` (atau set `APP_PORT=3010 docker compose up -d --build` jika port 3000 terpakai).

Migrasi DB dan generate Prisma client dijalankan otomatis saat container app start.

## Jalankan lokal (tanpa Docker untuk app)
Siapkan PostgreSQL, lalu:
```bash
cp .env.example .env
# set DATABASE_URL ke Postgres Anda
npm install
npx prisma migrate deploy
npm run dev
```

## Environment
Lihat `.env.example`.

Penting untuk production:
- Ganti `AUTH_SECRET` dengan string acak panjang
- Ganti `ADMIN_USERNAME` dan `ADMIN_PASSWORD`
- Set `AUTH_COOKIE_SECURE=true` jika sudah pakai HTTPS
- Ganti `POSTGRES_PASSWORD`

Default credential hanya untuk pengembangan lokal: `admin / admin123`.

## Folder `contoh/`
Berisi prototype statis HTML/CSS/JS sebelum migrasi ke Next.js (arsip referensi, tidak dipakai aplikasi utama).

## Script
- `npm run dev` — development server
- `npm run build` — production build
- `npm start` — jalankan hasil build
- `npm run lint` — ESLint
- `npm run db:migrate` — `prisma migrate deploy`
- `npm run db:generate` — `prisma generate`
