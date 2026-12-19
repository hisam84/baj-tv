# Baj TV (বাজ টিভি) — Final Master Blueprint (Antigravity IDE)

## 1. Project Overview & Locked Decisions
- **Project Name:** বাজ টিভি (Baj TV) — Online News Portal
- **Language Split (Strict):**
  - **Public Frontend:** **Bangla (বাংলা)** — all UI labels, menus, buttons, dates, placeholders, and messages.
  - **Admin Panel UI:** **English** — all navigation, forms, tables, filters, alerts, and reports.
- **Tech Stack:**
  - **Framework:** Next.js (App Router, TypeScript)
  - **Database & ORM:** PostgreSQL (Neon-ready) + Prisma ORM
  - **Styling:** Tailwind CSS + `next-themes` (Light default + **Dark Mode toggle** on frontend)
  - **Icons:** `lucide-react` (single-color minimal SVG icons only; no emojis in UI)
  - **Rich Text Editor:** Tiptap (SSR-safe for Next.js, clean semantic HTML output)
  - **Validation:** Zod + React Hook Form
  - **Authentication:** Secure Credentials Auth (Auth.js / HTTP-only session cookie, `bcryptjs`, RBAC middleware)
  - **Media Storage:** Local `/public/uploads` (dev/VPS) or S3-compatible / Cloudinary / Vercel Blob via pluggable storage helper (`src/lib/storage.ts`), auto-converted to WebP using `sharp`
  - **Spam Protection:** **Cloudflare Turnstile** (default) with adapter support for **Google reCAPTCHA v2/v3**
- **URL Slug Strategy:** **Bangla Unicode Slugs** (e.g., `/news/রাজশাহীর-আবহাওয়া-আপডেট`) — always normalize safely preserving `\u0980-\u09FF` + ASCII hyphens, and call `decodeURIComponent(slug)` in Next.js App Router dynamic routes.
- **Header Date:** Displays both **Bangla Date & English Date** (`bn & en`, timezone `Asia/Dhaka`).
- **Reports Scope:** **View-only** on-screen admin reports (no PDF/CSV export required).
- **Admin UI Style:** **Ultra-minimal Light Sidebar** (crisp white/off-white surfaces, hairline borders, generous whitespace, collapsible drawer on mobile).

---

## 2. Design System & Typography
- **Fonts (`next/font/google`):**
  - **Bangla (Frontend):** `Hind Siliguri` (400, 500, 600, 700) — primary editorial & UI font.
  - **English / Admin / Numerals:** `Inter` (400, 500, 600, 700).
- **Color Tokens:**
  - **Light Mode:** Background `#FFFFFF`, Soft Surface `#F8FAFC`, Border `#E2E8F0`, Primary Text `#0F172A`, Muted Text `#64748B`.
  - **Dark Mode (Frontend Toggle):** Background `#0B1120`, Card Surface `#111827`, Border `#1E293B`, Primary Text `#F1F5F9`, Muted Text `#94A3B8`.
  - **Brand Accent:** Breaking/Highlight Crimson `#DC2626`, Dark Brand Slate `#0F172A`.
- **Responsive Breakpoints:**
  - **Mobile (`< 640px`):** Single-column news stack, sticky compact header with search/theme/menu drawer, horizontally scrollable category bar.
  - **Tablet (`640px – 1024px`):** 2-column balanced grids, collapsible sidebar in admin.
  - **Desktop (`> 1024px`):** 12-column editorial layout (8-col Lead + 4-col Latest/Popular tabs; 3/4-col category blocks).

---

## 3. Recommended Folder Structure
```text
src/
├── app/
│   ├── (public)/                 # Bangla Frontend (Public SSR/ISR)
│   │   ├── layout.tsx            # Header (bn/en date, Dark toggle), Sticky Nav, Breaking Ticker, Footer
│   │   ├── page.tsx              # Homepage
│   │   ├── news/[slug]/page.tsx  # News Details + Related + Print + Comments
│   │   ├── category/[slug]/page.tsx
│   │   ├── category/[slug]/[subslug]/page.tsx
│   │   ├── tag/[slug]/page.tsx
│   │   ├── reporter/[slug]/page.tsx
│   │   ├── author/[slug]/page.tsx
│   │   ├── photos/page.tsx       # Photo Gallery
│   │   ├── videos/page.tsx       # Video News
│   │   ├── search/page.tsx       # News Search
│   │   ├── archive/page.tsx      # Date-based Archive
│   │   └── page/[slug]/page.tsx  # Static & Custom Pages
│   ├── admin/                    # English Admin Panel (Ultra-minimal Light Sidebar)
│   │   ├── layout.tsx            # Auth Guard + Light Sidebar + Topbar
│   │   ├── login/page.tsx
│   │   ├── page.tsx              # Dashboard Overview
│   │   ├── news/                 # List, Create, Edit, Preview
│   │   ├── categories/
│   │   ├── reporters/
│   │   ├── users/                # Admins, Roles, Permissions
│   │   ├── media/                # Image Library & Video Links
│   │   ├── ads/
│   │   ├── menus/
│   │   ├── pages/
│   │   ├── seo/
│   │   ├── comments/
│   │   ├── reports/              # View-only Reports
│   │   ├── security/             # Login History, Activity Log, Backup/Restore
│   │   └── settings/
│   ├── api/                      # REST/Route Handlers (upload, comments, backup, views)
│   ├── sitemap.ts                # Dynamic sitemap.xml
│   └── robots.ts                 # Dynamic robots.txt
├── components/
│   ├── frontend/                 # Bangla UI components
│   ├── admin/                    # English Admin UI components (Light Sidebar, DataTable)
│   └── ui/                       # Shared minimal primitives
├── lib/
│   ├── prisma.ts                 # Prisma client singleton
│   ├── auth.ts                   # Session & RBAC helpers
│   ├── slug.ts                   # Bangla Unicode slug generator & decoder
│   ├── bangla-date.ts            # Bangla + English date formatter (Asia/Dhaka)
│   ├── captcha.ts                # Cloudflare Turnstile / Google reCAPTCHA verifier
│   ├── storage.ts                # Image upload + sharp WebP processor
│   └── activity-log.ts           # Audit logging helper
└── prisma/
    ├── schema.prisma
    └── seed.ts                   # Initial Super Admin, roles, default settings & static pages