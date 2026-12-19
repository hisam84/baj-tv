import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "fs/promises";
import path from "path";
import sharp from "sharp";

const prisma = new PrismaClient();

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function makeEditorialSvg(
  width: number,
  height: number,
  bg1: string,
  bg2: string,
  accent: string,
  label: string,
  sublabel: string
) {
  const safeLabel = escapeXml(label);
  const safeSublabel = escapeXml(sublabel);
  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#g)"/>
    <circle cx="${width * 0.82}" cy="${height * 0.22}" r="${Math.min(width, height) * 0.34}" fill="${accent}" fill-opacity="0.16"/>
    <circle cx="${width * 0.14}" cy="${height * 0.85}" r="${Math.min(width, height) * 0.28}" fill="#ffffff" fill-opacity="0.06"/>
    <rect x="${width * 0.06}" y="${height * 0.1}" width="${Math.max(48, width * 0.08)}" height="4" rx="2" fill="${accent}"/>
    <text x="${width * 0.06}" y="${height * 0.52}" fill="#ffffff" font-family="Arial, sans-serif" font-weight="700" font-size="${Math.round(height * 0.085)}" letter-spacing="1">${safeLabel}</text>
    <text x="${width * 0.06}" y="${height * 0.62}" fill="#e2e8f0" font-family="Arial, sans-serif" font-weight="400" font-size="${Math.round(height * 0.042)}">${safeSublabel}</text>
    <text x="${width * 0.06}" y="${height * 0.9}" fill="#94a3b8" font-family="Arial, sans-serif" font-weight="600" font-size="${Math.round(height * 0.03)}">BAJ TV EDITORIAL DESK</text>
  </svg>`;
}

async function generateSeedImages() {
  const dir = path.join(process.cwd(), "public", "uploads", "seed");
  await fs.mkdir(dir, { recursive: true });

  const specs = [
    { file: "lead-1.webp", w: 1200, h: 675, b1: "#0f172a", b2: "#1e293b", a: "#dc2626", t: "NATIONAL DESK", s: "Infrastructure & Economy Update" },
    { file: "news-politics.webp", w: 960, h: 540, b1: "#1e1b4b", b2: "#312e81", a: "#ef4444", t: "POLITICS", s: "Parliament & Policy Briefing" },
    { file: "news-world.webp", w: 960, h: 540, b1: "#0c4a6e", b2: "#0369a1", a: "#38bdf8", t: "WORLD NEWS", s: "Global Summit Highlights" },
    { file: "news-economy.webp", w: 960, h: 540, b1: "#064e3b", b2: "#047857", a: "#34d399", t: "ECONOMY", s: "Market, Banking & Remittance" },
    { file: "news-sports.webp", w: 960, h: 540, b1: "#14532d", b2: "#15803d", a: "#facc15", t: "SPORTS", s: "Cricket & Football Coverage" },
    { file: "news-entertainment.webp", w: 960, h: 540, b1: "#4c1d95", b2: "#6d28d9", a: "#f472b6", t: "ENTERTAINMENT", s: "Cinema, Music & Culture" },
    { file: "news-tech.webp", w: 960, h: 540, b1: "#111827", b2: "#334155", a: "#60a5fa", t: "TECHNOLOGY", s: "AI, Startups & Digital BD" },
    { file: "news-country.webp", w: 960, h: 540, b1: "#7c2d12", b2: "#9a3412", a: "#fb923c", t: "BANGLADESH", s: "District & Regional Reports" },
    { file: "photo-1.webp", w: 1000, h: 667, b1: "#0f172a", b2: "#0e7490", a: "#22d3ee", t: "PADMA BRIDGE", s: "Evening View Gallery" },
    { file: "photo-2.webp", w: 1000, h: 667, b1: "#1e293b", b2: "#3f6212", a: "#a3e635", t: "TEA GARDENS", s: "Sylhet Morning Mist" },
    { file: "photo-3.webp", w: 1000, h: 667, b1: "#3b0764", b2: "#831843", a: "#fb7185", t: "BOOK FAIR", s: "Ekushey Boi Mela" },
    { file: "photo-4.webp", w: 1000, h: 667, b1: "#172554", b2: "#1d4ed8", a: "#93c5fd", t: "COX'S BAZAR", s: "Coastal Sunset" },
    { file: "ad-banner.webp", w: 1200, h: 160, b1: "#0f172a", b2: "#dc2626", a: "#ffffff", t: "BAJ TV DIGITAL", s: "Advertise With Bangladesh's Fastest Growing News Portal" },
    { file: "ad-sidebar.webp", w: 600, h: 500, b1: "#1e293b", b2: "#0f172a", a: "#dc2626", t: "SPECIAL OFFER", s: "Baj TV Brand Partnership" },
    { file: "avatar-1.webp", w: 300, h: 300, b1: "#0f172a", b2: "#334155", a: "#dc2626", t: "RA", s: "Reporter" },
    { file: "avatar-2.webp", w: 300, h: 300, b1: "#1e3a8a", b2: "#1d4ed8", a: "#60a5fa", t: "NS", s: "Reporter" },
    { file: "avatar-3.webp", w: 300, h: 300, b1: "#065f46", b2: "#059669", a: "#34d399", t: "MK", s: "Reporter" },
    { file: "avatar-4.webp", w: 300, h: 300, b1: "#581c87", b2: "#7e22ce", a: "#e879f9", t: "FS", s: "Reporter" },
  ];

  for (const s of specs) {
    const out = path.join(dir, s.file);
    try {
      await fs.access(out);
      continue;
    } catch {
      const svg = makeEditorialSvg(s.w, s.h, s.b1, s.b2, s.a, s.t, s.s);
      await sharp(Buffer.from(svg)).webp({ quality: 82 }).toFile(out);
    }
  }
}

async function main() {
  console.log("Generating editorial WebP seed assets...");
  await generateSeedImages();

  console.log("Seeding roles...");
  const roleDefs = [
    {
      name: "SUPER_ADMIN",
      label: "Super Admin",
      permissions: JSON.stringify({ "*": true }),
    },
    {
      name: "EDITOR",
      label: "Editor",
      permissions: JSON.stringify({
        news: true,
        categories: true,
        reporters: true,
        media: true,
        comments: true,
        pages: true,
        ads: true,
        menus: true,
        seo: true,
        reports: true,
      }),
    },
    {
      name: "REPORTER",
      label: "Reporter",
      permissions: JSON.stringify({ news: true, media: true }),
    },
    {
      name: "MODERATOR",
      label: "Moderator",
      permissions: JSON.stringify({ comments: true, reports: true }),
    },
  ];

  const roles: Record<string, string> = {};
  for (const r of roleDefs) {
    const up = await prisma.role.upsert({
      where: { name: r.name },
      update: { label: r.label, permissions: r.permissions },
      create: r,
    });
    roles[r.name] = up.id;
  }

  console.log("Seeding users...");
  const adminPasswordHash = await bcrypt.hash("Admin@12345", 10);
  const editorPasswordHash = await bcrypt.hash("Editor@12345", 10);

  const superAdmin = await prisma.user.upsert({
    where: { email: "admin@bajtv.com" },
    update: {},
    create: {
      name: "তানভীর আহমেদ",
      slug: "তানভীর-আহমেদ",
      email: "admin@bajtv.com",
      passwordHash: adminPasswordHash,
      roleId: roles.SUPER_ADMIN,
      bio: "প্রধান সম্পাদক, বাজ টিভি। দীর্ঘ ১৫ বছর ধরে সাংবাদিকতা ও ডিজিটাল মিডিয়া নিয়ে কাজ করছেন।",
      avatarUrl: "/uploads/seed/avatar-1.webp",
      isActive: true,
    },
  });

  const editorUser = await prisma.user.upsert({
    where: { email: "editor@bajtv.com" },
    update: {},
    create: {
      name: "সাদিয়া ইসলাম",
      slug: "সাদিয়া-ইসলাম",
      email: "editor@bajtv.com",
      passwordHash: editorPasswordHash,
      roleId: roles.EDITOR,
      bio: "বার্তা সম্পাদক, বাজ টিভি।",
      avatarUrl: "/uploads/seed/avatar-2.webp",
      isActive: true,
    },
  });

  console.log("Seeding categories & subcategories...");
  const catDefs = [
    { name: "জাতীয়", slug: "জাতীয়", order: 1, showInNav: true, showOnHome: true, description: "বাংলাদেশের সর্বশেষ জাতীয় ও গুরুত্বপূর্ণ সংবাদ" },
    { name: "রাজনীতি", slug: "রাজনীতি", order: 2, showInNav: true, showOnHome: true, description: "রাজনৈতিক বিশ্লেষণ, সংসদ ও দলীয় কার্যক্রম" },
    { name: "আন্তর্জাতিক", slug: "আন্তর্জাতিক", order: 3, showInNav: true, showOnHome: true, description: "বিশ্বজুড়ে ঘটে যাওয়া গুরুত্বপূর্ণ খবর" },
    { name: "অর্থনীতি", slug: "অর্থনীতি", order: 4, showInNav: true, showOnHome: true, description: "ব্যবসা, বাণিজ্য, শেয়ারবাজার ও ব্যাংকিং সংবাদ" },
    { name: "খেলাধুলা", slug: "খেলাধুলা", order: 5, showInNav: true, showOnHome: true, description: "ক্রিকেট, ফুটবল ও বিশ্ব ক্রীড়াঙ্গনের খবর" },
    { name: "বিনোদন", slug: "বিনোদন", order: 6, showInNav: true, showOnHome: true, description: "সিনেমা, নাটক, সংগীত ও সংস্কৃতি" },
    { name: "তথ্যপ্রযুক্তি", slug: "তথ্যপ্রযুক্তি", order: 7, showInNav: true, showOnHome: true, description: "গ্যাজেট, সফটওয়্যার, এআই ও স্টার্টআপ" },
    { name: "সারাদেশ", slug: "সারাদেশ", order: 8, showInNav: true, showOnHome: true, description: "জেলা ও উপজেলা পর্যায়ের তাজা সংবাদ" },
  ];

  const categories: Record<string, string> = {};
  for (const c of catDefs) {
    const up = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, order: c.order, description: c.description },
      create: c,
    });
    categories[c.slug] = up.id;
  }

  const subCatDefs = [
    { name: "ক্রিকেট", slug: "ক্রিকেট", parent: "খেলাধুলা", order: 1 },
    { name: "ফুটবল", slug: "ফুটবল", parent: "খেলাধুলা", order: 2 },
    { name: "রাজশাহী", slug: "রাজশাহী", parent: "সারাদেশ", order: 1 },
    { name: "চট্টগ্রাম", slug: "চট্টগ্রাম", parent: "সারাদেশ", order: 2 },
    { name: "ব্যাংকিং", slug: "ব্যাংকিং", parent: "অর্থনীতি", order: 1 },
  ];

  const subCategories: Record<string, string> = {};
  for (const sc of subCatDefs) {
    const up = await prisma.category.upsert({
      where: { slug: sc.slug },
      update: { name: sc.name, parentId: categories[sc.parent], order: sc.order },
      create: {
        name: sc.name,
        slug: sc.slug,
        parentId: categories[sc.parent],
        order: sc.order,
        showInNav: false,
        showOnHome: false,
      },
    });
    subCategories[sc.slug] = up.id;
  }

  console.log("Seeding reporters...");
  const reporterDefs = [
    {
      name: "রাশেদুল আলম",
      slug: "রাশেদুল-আলম",
      designation: "প্রধান প্রতিবেদক",
      bio: "জাতীয় ও অর্থনৈতিক বিষয়ের ওপর নিয়মিত প্রতিবেদন করেন।",
      avatarUrl: "/uploads/seed/avatar-1.webp",
      email: "rashed@bajtv.com",
    },
    {
      name: "নুসরাত সুলতানা",
      slug: "নুসরাত-সুলতানা",
      designation: "জ্যেষ্ঠ প্রতিবেদক",
      bio: "রাজনীতি ও আন্তর্জাতিক সম্পর্ক বিষয়ক সংবাদদাতা।",
      avatarUrl: "/uploads/seed/avatar-2.webp",
      email: "nusrat@bajtv.com",
    },
    {
      name: "মাহমুদুল করিম",
      slug: "মাহমুদুল-করিম",
      designation: "ক্রীড়া প্রতিবেদক",
      bio: "ক্রিকেট ও ফুটবল বিশ্লেষণ এবং মাঠের সরাসরি প্রতিবেদন।",
      avatarUrl: "/uploads/seed/avatar-3.webp",
      email: "mahmud@bajtv.com",
    },
    {
      name: "ফারহানা শারমিন",
      slug: "ফারহানা-শারমিন",
      designation: "প্রযুক্তি ও বিনোদন প্রতিবেদক",
      bio: "ডিজিটাল রূপান্তর, স্টার্টআপ ও সংস্কৃতি অঙ্গনের খবর সংগ্রহ করেন।",
      avatarUrl: "/uploads/seed/avatar-4.webp",
      email: "farhana@bajtv.com",
    },
  ];

  const reporters: Record<string, string> = {};
  for (const r of reporterDefs) {
    const up = await prisma.reporter.upsert({
      where: { slug: r.slug },
      update: { name: r.name, designation: r.designation, avatarUrl: r.avatarUrl },
      create: r,
    });
    reporters[r.slug] = up.id;
  }

  console.log("Seeding tags...");
  const tagDefs = [
    "ঢাকা",
    "বাংলাদেশ",
    "রাজশাহী",
    "ক্রিকেট",
    "অর্থনীতি",
    "প্রযুক্তি",
    "নির্বাচন",
    "বাজেট",
  ];
  const tags: Record<string, string> = {};
  for (const t of tagDefs) {
    const up = await prisma.tag.upsert({
      where: { slug: t },
      update: {},
      create: { name: t, slug: t },
    });
    tags[t] = up.id;
  }

  console.log("Seeding Bangla news articles...");
  const now = Date.now();
  const hoursAgo = (h: number) => new Date(now - h * 3600 * 1000);

  const newsDefs = [
    {
      title: "দেশের অর্থনীতিতে নতুন গতি: রপ্তানি ও রেমিট্যান্সে উল্লেখযোগ্য প্রবৃদ্ধি",
      subTitle: "কেন্দ্রীয় ব্যাংকের সর্বশেষ প্রতিবেদনে ইতিবাচক ইঙ্গিত",
      slug: "দেশের-অর্থনীতিতে-নতুন-গতি-রপ্তানি-ও-রেমিট্যান্সে-প্রবৃদ্ধি",
      excerpt: "চলতি অর্থবছরের প্রথমার্ধে রপ্তানি আয় ও প্রবাসী আয়ে শক্তিশালী প্রবৃদ্ধি অর্জিত হয়েছে, যা বৈদেশিক মুদ্রার রিজার্ভকে আরও স্থিতিশীল করছে।",
      category: "জাতীয়",
      reporter: "রাশেদুল-আলম",
      image: "/uploads/seed/lead-1.webp",
      caption: "ঢাকার বাণিজ্যিক এলাকার দৃশ্য — ফাইল ছবি",
      isLead: true,
      isBreaking: true,
      isFeatured: true,
      viewCount: 1842,
      publishedAt: hoursAgo(1),
      tags: ["বাংলাদেশ", "অর্থনীতি", "বাজেট"],
    },
    {
      title: "রাজশাহীর আবহাওয়া আপডেট: শীতের তীব্রতা বাড়তে পারে আগামী ৪৮ ঘণ্টায়",
      slug: "রাজশাহীর-আবহাওয়া-আপডেট",
      excerpt: "উত্তরাঞ্চলে কুয়াশার ঘনত্ব বাড়ছে; ভোরের দিকে তাপমাত্রা ১০ ডিগ্রি সেলসিয়াসের নিচে নামার সম্ভাবনা রয়েছে।",
      category: "সারাদেশ",
      subCategory: "রাজশাহী",
      reporter: "নুসরাত-সুলতানা",
      image: "/uploads/seed/news-country.webp",
      caption: "রাজশাহীর সকালের কুয়াশাচ্ছন্ন রাস্তা",
      isBreaking: true,
      isFeatured: true,
      viewCount: 1320,
      publishedAt: hoursAgo(2),
      tags: ["রাজশাহী", "বাংলাদেশ"],
    },
    {
      title: "সংসদ অধিবেশনে নতুন ডিজিটাল অবকাঠামো বিল উত্থাপন",
      slug: "সংসদ-অধিবেশনে-নতুন-ডিজিটাল-অবকাঠামো-বিল-উত্থাপন",
      excerpt: "সাইবার নিরাপত্তা, ডেটা সুরক্ষা ও গ্রামীণ ব্রডব্যান্ড সম্প্রসারণে নতুন নীতিমালা প্রস্তাব করা হয়েছে।",
      category: "রাজনীতি",
      reporter: "নুসরাত-সুলতানা",
      image: "/uploads/seed/news-politics.webp",
      isBreaking: true,
      isFeatured: true,
      viewCount: 980,
      publishedAt: hoursAgo(3),
      tags: ["ঢাকা", "নির্বাচন"],
    },
    {
      title: "বৈশ্বিক জলবায়ু সম্মেলনে উন্নয়নশীল দেশগুলোর জন্য নতুন তহবিলের ঘোষণা",
      slug: "বৈশ্বিক-জলবায়ু-সম্মেলনে-নতুন-তহবিলের-ঘোষণা",
      excerpt: "জলবায়ু পরিবর্তনের ঝুঁকি মোকাবিলায় বাংলাদেশসহ উপকূলীয় দেশগুলো অগ্রাধিকার পাবে বলে জানানো হয়েছে।",
      category: "আন্তর্জাতিক",
      reporter: "নুসরাত-সুলতানা",
      image: "/uploads/seed/news-world.webp",
      isFeatured: true,
      viewCount: 745,
      publishedAt: hoursAgo(5),
      tags: ["বাংলাদেশ"],
    },
    {
      title: "টাইগারদের দুর্দান্ত জয়: সিরিজে এগিয়ে গেল বাংলাদেশ",
      slug: "টাইগারদের-দুর্দান্ত-জয়-সিরিজে-এগিয়ে-গেল-বাংলাদেশ",
      excerpt: "শেষ ওভারে নাটকীয় বোলিং নৈপুণ্যে রোমাঞ্চকর জয় তুলে নিয়েছে বাংলাদেশ ক্রিকেট দল।",
      category: "খেলাধুলা",
      subCategory: "ক্রিকেট",
      reporter: "মাহমুদুল-করিম",
      image: "/uploads/seed/news-sports.webp",
      isBreaking: true,
      isFeatured: true,
      viewCount: 2410,
      publishedAt: hoursAgo(4),
      tags: ["ক্রিকেট", "বাংলাদেশ"],
    },
    {
      title: "ব্যাংকিং খাতে ডিজিটাল লেনদেনের নতুন রেকর্ড গড়েছে গ্রাহকরা",
      slug: "ব্যাংকিং-খাতে-ডিজিটাল-লেনদেনের-নতুন-রেকর্ড",
      excerpt: "মোবাইল অ্যাপ ও কিউআর কোডভিত্তিক লেনদেন গত বছরের তুলনায় প্রায় ৪৫ শতাংশ বৃদ্ধি পেয়েছে।",
      category: "অর্থনীতি",
      subCategory: "ব্যাংকিং",
      reporter: "রাশেদুল-আলম",
      image: "/uploads/seed/news-economy.webp",
      viewCount: 650,
      publishedAt: hoursAgo(6),
      tags: ["অর্থনীতি", "প্রযুক্তি"],
    },
    {
      title: "দেশের তরুণদের তৈরি এআই স্টার্টআপ পাচ্ছে আন্তর্জাতিক বিনিয়োগ",
      slug: "তরুণদের-তৈরি-এআই-স্টার্টআপ-পাচ্ছে-আন্তর্জাতিক-বিনিয়োগ",
      excerpt: "বাংলা ভাষাভিত্তিক এআই টুলস ও অটোমেশন সেবা নিয়ে কাজ করা তিনটি স্টার্টআপ বড় অঙ্কের ফান্ডিং পেয়েছে।",
      category: "তথ্যপ্রযুক্তি",
      reporter: "ফারহানা-শারমিন",
      image: "/uploads/seed/news-tech.webp",
      isFeatured: true,
      viewCount: 1120,
      publishedAt: hoursAgo(7),
      tags: ["প্রযুক্তি", "ঢাকা"],
    },
    {
      title: "নতুন বাংলা চলচ্চিত্র মুক্তি পাচ্ছে চলতি মাসে: দর্শকদের ব্যাপক আগ্রহ",
      slug: "নতুন-বাংলা-চলচ্চিত্র-মুক্তি-পাচ্ছে-চলতি-মাসে",
      excerpt: "সপরিবারে দেখার মতো গল্প ও আধুনিক নির্মাণশৈলীর কারণে মুক্তির আগেই আলোচনায় রয়েছে ছবিটি।",
      category: "বিনোদন",
      reporter: "ফারহানা-শারমিন",
      image: "/uploads/seed/news-entertainment.webp",
      viewCount: 830,
      publishedAt: hoursAgo(9),
      tags: ["ঢাকা"],
    },
    {
      title: "ঢাকা মেট্রোরেলের যাত্রীসেবায় নতুন সময়সূচি ও অতিরিক্ত ট্রেন চালু",
      slug: "ঢাকা-মেট্রোরেলের-যাত্রীসেবায়-নতুন-সময়সূচি",
      excerpt: "অফিস সময়ের চাপ কমাতে প্রতি ৬ মিনিট অন্তর ট্রেন চলাচলের সিদ্ধান্ত নিয়েছে কর্তৃপক্ষ।",
      category: "জাতীয়",
      reporter: "রাশেদুল-আলম",
      image: "/uploads/seed/lead-1.webp",
      viewCount: 1590,
      publishedAt: hoursAgo(11),
      tags: ["ঢাকা", "বাংলাদেশ"],
    },
    {
      title: "চট্টগ্রাম বন্দরে কনটেইনার হ্যান্ডলিংয়ে নতুন দক্ষতা অর্জন",
      slug: "চট্টগ্রাম-বন্দরে-কনটেইনার-হ্যান্ডলিংয়ে-নতুন-দক্ষতা",
      excerpt: "স্বয়ংক্রিয় স্ক্যানিং ও আধুনিক ক্রেন যুক্ত হওয়ায় পণ্য খালাসের সময় উল্লেখযোগ্যভাবে কমেছে।",
      category: "সারাদেশ",
      subCategory: "চট্টগ্রাম",
      reporter: "রাশেদুল-আলম",
      image: "/uploads/seed/news-country.webp",
      viewCount: 540,
      publishedAt: hoursAgo(13),
      tags: ["অর্থনীতি", "বাংলাদেশ"],
    },
    {
      title: "ইউরোপীয় ফুটবল লিগে জমজমাট লড়াই, শীর্ষে ওঠার দৌড়ে তিন ক্লাব",
      slug: "ইউরোপীয়-ফুটবল-লিগে-জমজমাট-লড়াই",
      excerpt: "সপ্তাহান্তের গুরুত্বপূর্ণ ম্যাচগুলোতে গোলবর্ষণের পর পয়েন্ট তালিকায় নাটকীয় পরিবর্তন এসেছে।",
      category: "খেলাধুলা",
      subCategory: "ফুটবল",
      reporter: "মাহমুদুল-করিম",
      image: "/uploads/seed/news-sports.webp",
      viewCount: 790,
      publishedAt: hoursAgo(15),
      tags: ["বাংলাদেশ"],
    },
    {
      title: "আঞ্চলিক বাণিজ্য সম্প্রসারণে দক্ষিণ এশিয়ার নতুন উদ্যোগ",
      slug: "আঞ্চলিক-বাণিজ্য-সম্প্রসারণে-দক্ষিণ-এশিয়ার-নতুন-উদ্যোগ",
      excerpt: "সীমান্ত বাণিজ্য সহজীকরণ ও রেল যোগাযোগ উন্নয়নে একাধিক সমঝোতা স্মারক সই হয়েছে।",
      category: "আন্তর্জাতিক",
      reporter: "নুসরাত-সুলতানা",
      image: "/uploads/seed/news-world.webp",
      viewCount: 410,
      publishedAt: hoursAgo(18),
      tags: ["অর্থনীতি"],
    },
    {
      title: "রাজনৈতিক সংলাপ: গণতান্ত্রিক প্রক্রিয়া শক্তিশালী করার আহ্বান",
      slug: "রাজনৈতিক-সংলাপ-গণতান্ত্রিক-প্রক্রিয়া-শক্তিশালী-করার-আহ্বান",
      excerpt: "বিভিন্ন দলের প্রতিনিধিরা পারস্পরিক সমঝোতা ও স্থিতিশীলতার ওপর গুরুত্বারোপ করেছেন।",
      category: "রাজনীতি",
      reporter: "নুসরাত-সুলতানা",
      image: "/uploads/seed/news-politics.webp",
      viewCount: 620,
      publishedAt: hoursAgo(22),
      tags: ["নির্বাচন", "ঢাকা"],
    },
    {
      title: "পুঁজিবাজারে সূচকের ঊর্ধ্বগতি: লেনদেনে বেড়েছে বিনিয়োগকারীদের অংশগ্রহণ",
      slug: "পুঁজিবাজারে-সূচকের-ঊর্ধ্বগতি-লেনদেন-বৃদ্ধি",
      excerpt: "সপ্তাহের শুরুতেই বেশিরভাগ কোম্পানির শেয়ারের দর বাড়ায় বাজারে আশাবাদ ফিরে এসেছে।",
      category: "অর্থনীতি",
      reporter: "রাশেদুল-আলম",
      image: "/uploads/seed/news-economy.webp",
      viewCount: 515,
      publishedAt: hoursAgo(25),
      tags: ["অর্থনীতি", "বাজেট"],
    },
    {
      title: "স্মার্টফোন ফটোগ্রাফিতে নতুন যুগের সূচনা: এআই লেন্সের ব্যবহার",
      slug: "স্মার্টফোন-ফটোগ্রাফিতে-এআই-লেন্সের-ব্যবহার",
      excerpt: "কম আলোতে স্পষ্ট ছবি ও রিয়েল-টাইম এডিটিং সুবিধায় ব্যবহারকারীদের অভিজ্ঞতা বদলে যাচ্ছে।",
      category: "তথ্যপ্রযুক্তি",
      reporter: "ফারহানা-শারমিন",
      image: "/uploads/seed/news-tech.webp",
      viewCount: 480,
      publishedAt: hoursAgo(28),
      tags: ["প্রযুক্তি"],
    },
    {
      title: "শীতকালীন সাংস্কৃতিক উৎসব ও বইমেলার প্রস্তুতি সম্পন্ন",
      slug: "শীতকালীন-সাংস্কৃতিক-উৎসব-ও-বইমেলার-প্রস্তুতি",
      excerpt: "সারা দেশের লেখক, শিল্পী ও পাঠকদের মিলনমেলায় পরিণত হতে যাচ্ছে এবারের আয়োজন।",
      category: "বিনোদন",
      reporter: "ফারহানা-শারমিন",
      image: "/uploads/seed/news-entertainment.webp",
      viewCount: 390,
      publishedAt: hoursAgo(32),
      tags: ["ঢাকা", "বাংলাদেশ"],
    },
    {
      title: "কৃষিতে আধুনিক প্রযুক্তির ছোঁয়া: উৎপাদন বৃদ্ধিতে নতুন আশার আলো",
      slug: "কৃষিতে-আধুনিক-প্রযুক্তির-ছোঁয়া-উৎপাদন-বৃদ্ধি",
      excerpt: "ড্রোন ও স্মার্ট সেচ ব্যবস্থা ব্যবহারে কৃষকদের খরচ কমেছে এবং ফলন বেড়েছে উল্লেখযোগ্যভাবে।",
      category: "জাতীয়",
      reporter: "রাশেদুল-আলম",
      image: "/uploads/seed/lead-1.webp",
      viewCount: 705,
      publishedAt: hoursAgo(36),
      tags: ["বাংলাদেশ", "প্রযুক্তি"],
    },
    {
      title: "এশিয়ান গেমসের প্রস্তুতিতে অনুশীলন শুরু করেছে জাতীয় অ্যাথলেটিক্স দল",
      slug: "এশিয়ান-গেমসের-প্রস্তুতিতে-জাতীয়-অ্যাথলেটিক্স-দল",
      excerpt: "অভিজ্ঞ কোচদের তত্ত্বাবধানে বিশেষ ফিটনেস ক্যাম্পে অংশ নিচ্ছেন তরুণ অ্যাথলেটরা।",
      category: "খেলাধুলা",
      reporter: "মাহমুদুল-করিম",
      image: "/uploads/seed/news-sports.webp",
      viewCount: 280,
      publishedAt: hoursAgo(40),
      tags: ["বাংলাদেশ"],
    },
  ];

  let firstNewsId = "";
  for (const n of newsDefs) {
    const contentHtml = `
      <p>${n.excerpt}</p>
      <p>সংশ্লিষ্ট কর্মকর্তারা জানিয়েছেন, এই উদ্যোগের ফলে সাধারণ মানুষ সরাসরি উপকৃত হবেন এবং দীর্ঘমেয়াদি ইতিবাচক পরিবর্তন আসবে। বিশেষজ্ঞরা বিষয়টিকে সময়োপযোগী বলে অভিহিত করেছেন।</p>
      <blockquote>“সঠিক পরিকল্পনা ও সমন্বিত বাস্তবায়ন নিশ্চিত করতে পারলে সামনে আরও বড় সাফল্য অর্জন করা সম্ভব।”</blockquote>
      <p>এ বিষয়ে বিস্তারিত পর্যালোচনা চলমান রয়েছে। আগামী সপ্তাহের মধ্যে নতুন ঘোষণা আসতে পারে বলে বাজ টিভিকে নিশ্চিত করেছে দায়িত্বশীল সূত্র।</p>
    `.trim();

    const existing = await prisma.news.findUnique({ where: { slug: n.slug } });
    if (existing) {
      if (!firstNewsId) firstNewsId = existing.id;
      continue;
    }

    const created = await prisma.news.create({
      data: {
        title: n.title,
        subTitle: n.subTitle ?? null,
        slug: n.slug,
        excerpt: n.excerpt,
        contentHtml,
        featuredImage: n.image,
        imageCaption: n.caption ?? "প্রতীকী ছবি — বাজ টিভি",
        status: "PUBLISHED",
        isBreaking: Boolean(n.isBreaking),
        isLead: Boolean(n.isLead),
        isFeatured: Boolean(n.isFeatured),
        viewCount: n.viewCount,
        publishedAt: n.publishedAt,
        metaTitle: n.title,
        metaDescription: n.excerpt,
        categoryId: categories[n.category],
        subCategoryId: n.subCategory ? subCategories[n.subCategory] : null,
        reporterId: reporters[n.reporter],
        authorId: n.isLead ? superAdmin.id : editorUser.id,
        tags: {
          create: n.tags.map((t) => ({ tagId: tags[t] })),
        },
      },
    });
    if (!firstNewsId) firstNewsId = created.id;
  }

  console.log("Seeding media items (photos & videos)...");
  const mediaCount = await prisma.mediaItem.count();
  if (mediaCount === 0) {
    await prisma.mediaItem.createMany({
      data: [
        {
          title: "পদ্মা সেতুর সন্ধ্যার মনোরম দৃশ্য",
          type: "IMAGE",
          url: "/uploads/seed/photo-1.webp",
          mimeType: "image/webp",
          width: 1000,
          height: 667,
          altText: "পদ্মা সেতুর সন্ধ্যা",
          description: "সন্ধ্যার আলোয় পদ্মা সেতুর অপরূপ সৌন্দর্য।",
          showInGallery: true,
          uploadedById: superAdmin.id,
        },
        {
          title: "সিলেটের চা বাগানে সকালের কুয়াশা",
          type: "IMAGE",
          url: "/uploads/seed/photo-2.webp",
          mimeType: "image/webp",
          width: 1000,
          height: 667,
          altText: "সিলেটের চা বাগান",
          description: "শীতের সকালে সবুজ চা বাগানের দৃশ্য।",
          showInGallery: true,
          uploadedById: editorUser.id,
        },
        {
          title: "একুশে বইমেলায় পাঠকদের ভিড়",
          type: "IMAGE",
          url: "/uploads/seed/photo-3.webp",
          mimeType: "image/webp",
          width: 1000,
          height: 667,
          altText: "বইমেলা",
          description: "নতুন বইয়ের খোঁজে মেলায় পাঠকদের উপচে পড়া ভিড়।",
          showInGallery: true,
          uploadedById: editorUser.id,
        },
        {
          title: "কক্সবাজার সমুদ্রসৈকতে সূর্যাস্ত",
          type: "IMAGE",
          url: "/uploads/seed/photo-4.webp",
          mimeType: "image/webp",
          width: 1000,
          height: 667,
          altText: "কক্সবাজার সূর্যাস্ত",
          description: "বিশ্বের দীর্ঘতম সমুদ্রসৈকতে গোধূলির রঙ।",
          showInGallery: true,
          uploadedById: superAdmin.id,
        },
        {
          title: "বাজ টিভি বিশেষ প্রতিবেদন: বাংলাদেশের অর্থনৈতিক সম্ভাবনা",
          type: "VIDEO",
          url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
          videoPlatform: "YOUTUBE",
          videoUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
          thumbnailUrl: "/uploads/seed/lead-1.webp",
          description: "চলতি বছরের অর্থনৈতিক সূচক নিয়ে বিশেষ ভিডিও বিশ্লেষণ।",
          showInGallery: true,
          uploadedById: superAdmin.id,
        },
        {
          title: "মাঠের সরাসরি: টাইগারদের অনুশীলন ও ম্যাচ প্রিভিউ",
          type: "VIDEO",
          url: "https://www.youtube.com/watch?v=ysz5S6PUM-U",
          videoPlatform: "YOUTUBE",
          videoUrl: "https://www.youtube.com/watch?v=ysz5S6PUM-U",
          thumbnailUrl: "/uploads/seed/news-sports.webp",
          description: "আগামী ম্যাচের আগে দলের কৌশল ও প্রস্তুতির খবর।",
          showInGallery: true,
          uploadedById: editorUser.id,
        },
        {
          title: "প্রযুক্তি বার্তা: বাংলা এআই টুলসের নতুন দিগন্ত",
          type: "VIDEO",
          url: "https://www.youtube.com/watch?v=ScMzIvxBSi4",
          videoPlatform: "YOUTUBE",
          videoUrl: "https://www.youtube.com/watch?v=ScMzIvxBSi4",
          thumbnailUrl: "/uploads/seed/news-tech.webp",
          description: "দেশীয় স্টার্টআপগুলোর উদ্ভাবন ও ভবিষ্যৎ পরিকল্পনা।",
          showInGallery: true,
          uploadedById: editorUser.id,
        },
      ],
    });
  }

  console.log("Seeding sample comments...");
  const commentCount = await prisma.comment.count();
  if (commentCount === 0 && firstNewsId) {
    await prisma.comment.createMany({
      data: [
        {
          newsId: firstNewsId,
          authorName: "কামরুল হাসান",
          authorEmail: "kamrul@example.com",
          content: "খুবই তথ্যবহুল প্রতিবেদন। এমন ইতিবাচক খবর আরও চাই।",
          status: "APPROVED",
          ipAddress: "127.0.0.1",
        },
        {
          newsId: firstNewsId,
          authorName: "আরিফা আক্তার",
          authorEmail: "arifa@example.com",
          content: "বাজ টিভির এই বিশ্লেষণটি সত্যিই সহজবোধ্য ও চমৎকার হয়েছে।",
          status: "APPROVED",
          ipAddress: "127.0.0.1",
        },
        {
          newsId: firstNewsId,
          authorName: "সাকিব রহমান",
          authorEmail: "sakib@example.com",
          content: "পরবর্তী আপডেট জানার অপেক্ষায় রইলাম। ধন্যবাদ।",
          status: "PENDING",
          ipAddress: "127.0.0.1",
        },
      ],
    });
  }

  console.log("Seeding ad slots...");
  const adCount = await prisma.adSlot.count();
  if (adCount === 0) {
    await prisma.adSlot.createMany({
      data: [
        {
          name: "Header Leaderboard Banner",
          position: "HEADER_BANNER",
          type: "IMAGE",
          imageUrl: "/uploads/seed/ad-banner.webp",
          linkUrl: "/page/যোগাযোগ",
          isActive: true,
          order: 1,
        },
        {
          name: "Sidebar Top Square",
          position: "SIDEBAR_TOP",
          type: "IMAGE",
          imageUrl: "/uploads/seed/ad-sidebar.webp",
          linkUrl: "/page/যোগাযোগ",
          isActive: true,
          order: 1,
        },
        {
          name: "Homepage Mid Banner",
          position: "HOME_MID",
          type: "IMAGE",
          imageUrl: "/uploads/seed/ad-banner.webp",
          linkUrl: "/page/আমাদের-সম্পর্কে",
          isActive: true,
          order: 1,
        },
      ],
    });
  }

  console.log("Seeding menu items...");
  const menuCount = await prisma.menuItem.count();
  if (menuCount === 0) {
    await prisma.menuItem.createMany({
      data: [
        { location: "HEADER", label: "হোম", href: "/", order: 0 },
        { location: "HEADER", label: "জাতীয়", href: "/category/জাতীয়", order: 1 },
        { location: "HEADER", label: "রাজনীতি", href: "/category/রাজনীতি", order: 2 },
        { location: "HEADER", label: "আন্তর্জাতিক", href: "/category/আন্তর্জাতিক", order: 3 },
        { location: "HEADER", label: "অর্থনীতি", href: "/category/অর্থনীতি", order: 4 },
        { location: "HEADER", label: "খেলাধুলা", href: "/category/খেলাধুলা", order: 5 },
        { location: "HEADER", label: "বিনোদন", href: "/category/বিনোদন", order: 6 },
        { location: "HEADER", label: "তথ্যপ্রযুক্তি", href: "/category/তথ্যপ্রযুক্তি", order: 7 },
        { location: "HEADER", label: "সারাদেশ", href: "/category/সারাদেশ", order: 8 },
        { location: "HEADER", label: "ছবি", href: "/photos", order: 9 },
        { location: "HEADER", label: "ভিডিও", href: "/videos", order: 10 },
        { location: "FOOTER", label: "আমাদের সম্পর্কে", href: "/page/আমাদের-সম্পর্কে", order: 1 },
        { location: "FOOTER", label: "যোগাযোগ", href: "/page/যোগাযোগ", order: 2 },
        { location: "FOOTER", label: "গোপনীয়তা নীতি", href: "/page/গোপনীয়তা-নীতি", order: 3 },
        { location: "FOOTER", label: "শর্তাবলী", href: "/page/শর্তাবলী", order: 4 },
        { location: "FOOTER", label: "আর্কাইভ", href: "/archive", order: 5 },
      ],
    });
  }

  console.log("Seeding static pages...");
  const staticPages = [
    {
      title: "আমাদের সম্পর্কে",
      slug: "আমাদের-সম্পর্কে",
      contentHtml:
        "<p><strong>বাজ টিভি (Baj TV)</strong> — সত্যকে ধারণ করে, সাহসকে সঙ্গী করে আমাদের পথচলা। প্রতিটি সংবাদে থাকবে তথ্যের দায়বদ্ধতা, প্রতিটি প্রতিবেদনে থাকবে সত্য অনুসন্ধানের প্রত্যয়। বাজ টিভি সত্যের সন্ধানে, নির্ভীক সংবাদে। সত্য প্রকাশের অঙ্গীকারে, আপনাদের আস্থার পথে।</p><p>জাতীয়, রাজনীতি, আন্তর্জাতিক, অর্থনীতি, খেলাধুলা, বিনোদন, তথ্যপ্রযুক্তি ও সারাদেশের প্রতিটি প্রান্তের খবর আমরা দায়িত্বশীলতার সঙ্গে প্রকাশ করি।</p>",
    },
    {
      title: "যোগাযোগ",
      slug: "যোগাযোগ",
      contentHtml:
        "<p><strong>বার্তা ও সম্পাদকীয় অফিস:</strong> ১২৩ কাজী নজরুল ইসলাম এভিনিউ, কারওয়ান বাজার, ঢাকা-১২১৫।</p><p><strong>ইমেইল:</strong> info@bajtv.com</p><p><strong>ফোন:</strong> +880 1700-000000</p><p>বিজ্ঞাপন ও ব্যবসায়িক সহযোগিতার জন্য আমাদের সঙ্গে সরাসরি ইমেইলে যোগাযোগ করুন।</p>",
    },
    {
      title: "গোপনীয়তা নীতি",
      slug: "গোপনীয়তা-নীতি",
      contentHtml:
        "<p>পাঠকদের ব্যক্তিগত তথ্যের গোপনীয়তা রক্ষা করা বাজ টিভির অন্যতম অগ্রাধিকার। মন্তব্য বা যোগাযোগের সময় সংগৃহীত তথ্য কেবল সেবার মান উন্নয়নে ব্যবহৃত হয় এবং কোনো তৃতীয় পক্ষের কাছে বিক্রি করা হয় না।</p>",
    },
    {
      title: "শর্তাবলী",
      slug: "শর্তাবলী",
      contentHtml:
        "<p>বাজ টিভিতে প্রকাশিত সকল সংবাদ, ছবি ও ভিডিও বাজ মিডিয়া লিমিটেডের কপিরাইটযুক্ত। পূর্বানুমতি ব্যতীত কোনো কনটেন্ট বাণিজ্যিকভাবে পুনঃপ্রকাশ করা যাবে না।</p>",
    },
  ];

  for (const p of staticPages) {
    await prisma.staticPage.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        title: p.title,
        slug: p.slug,
        contentHtml: p.contentHtml,
        metaTitle: p.title,
        metaDescription: p.title,
        isPublished: true,
      },
    });
  }

  console.log("Seeding default site settings...");
  const defaultSettings = [
    {
      key: "general",
      value: JSON.stringify({
        siteName: "বাজ টিভি",
        siteNameEn: "Baj TV",
        tagline: "সত্যের সন্ধানে, নির্ভীক সংবাদে",
        bio: "সত্যকে ধারণ করে, সাহসকে সঙ্গী করে আমাদের পথচলা। প্রতিটি সংবাদে থাকবে তথ্যের দায়বদ্ধতা, প্রতিটি প্রতিবেদনে থাকবে সত্য অনুসন্ধানের প্রত্যয়। বাজ টিভি সত্যের সন্ধানে, নির্ভীক সংবাদে। সত্য প্রকাশের অঙ্গীকারে, আপনাদের আস্থার পথে।",
        email: "info@bajtv.com",
        phone: "+880 1700-000000",
        address: "১২৩ কাজী নজরুল ইসলাম এভিনিউ, কারওয়ান বাজার, ঢাকা-১২১৫",
        editorName: "তানভীর আহমেদ",
        publisherName: "বাজ মিডিয়া লিমিটেড",
        copyrightText: "সর্বস্বত্ব সংরক্ষিত © বাজ টিভি",
        timezone: "Asia/Dhaka",
        breakingEnabled: true,
        breakingLabel: "সর্বশেষ",
        socialFacebook: "https://facebook.com",
        socialYoutube: "https://youtube.com",
        socialTwitter: "https://x.com",
        socialInstagram: "https://instagram.com",
      }),
    },
    {
      key: "seo",
      value: JSON.stringify({
        metaTitle: "বাজ টিভি (Baj TV) — বাংলাদেশের বিশ্বস্ত অনলাইন সংবাদ মাধ্যম",
        metaDescription:
          "সত্যকে ধারণ করে, সাহসকে সঙ্গী করে আমাদের পথচলা। প্রতিটি সংবাদে থাকবে তথ্যের দায়বদ্ধতা, প্রতিটি প্রতিবেদনে থাকবে সত্য অনুসন্ধানের প্রত্যয়। বাজ টিভি সত্যের সন্ধানে, নির্ভীক সংবাদে। সত্য প্রকাশের অঙ্গীকারে, আপনাদের আস্থার পথে।",
        metaKeywords: "বাজ টিভি, Baj TV, বাংলা সংবাদ, Bangladesh news, সর্বশেষ খবর",
        ogImage: "/uploads/seed/lead-1.webp",
        twitterHandle: "@bajtvbd",
        googleAnalyticsId: "",
        googleSiteVerification: "",
      }),
    },
    {
      key: "captcha",
      value: JSON.stringify({
        provider: "TURNSTILE",
        siteKey: "1x00000000000000000000AA",
        secretKey: "1x0000000000000000000000000000000AA",
        enabled: true,
      }),
    },
  ];

  for (const s of defaultSettings) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }

  console.log("Seed completed successfully!");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
