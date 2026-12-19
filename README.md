# Baj TV (বাজ টিভি) — Online News Portal

Full-stack Bangla online news portal built with Next.js (App Router, TypeScript), Tailwind CSS, Prisma ORM, Tiptap, and Lucide icons.

## Language Split
- **Public Frontend (`/`):** Bangla (`Hind Siliguri`), Light default + Dark Mode toggle, Bangla + English date (`Asia/Dhaka`), Unicode Bangla URL slugs.
- **Admin Panel (`/admin`):** English (`Inter`), ultra-minimal Light Sidebar, collapsible mobile drawer, view-only reports.

## Local Setup
```bash
npm install
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

## Seeded Admin Credentials (Development)
- **URL:** `http://localhost:3000/admin/login`
- **Super Admin:** `admin@bajtv.com` / `Admin@12345`
- **Editor:** `editor@bajtv.com` / `Editor@12345`

## Switching to PostgreSQL / Neon (Production)
1. Copy `prisma/schema.postgresql.prisma` over `prisma/schema.prisma`.
2. Set `DATABASE_URL` in `.env` to your Neon / PostgreSQL connection string.
3. Run:
```bash
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
```

## Key Environment Variables
See `.env.example` for `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`, and Cloudflare Turnstile / Google reCAPTCHA keys.
