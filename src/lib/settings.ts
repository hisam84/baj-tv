import { prisma } from "./prisma";

export interface GeneralSettings {
  siteName: string;
  siteNameEn: string;
  tagline: string;
  bio: string;
  logoUrl: string;
  faviconUrl: string;
  email: string;
  phone: string;
  address: string;
  editorName: string;
  publisherName: string;
  copyrightText: string;
  timezone: string;
  breakingEnabled: boolean;
  breakingLabel: string;
  socialFacebook: string;
  socialYoutube: string;
  socialTwitter: string;
  socialInstagram: string;
}

export interface SeoSettings {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  ogImage: string;
  twitterHandle: string;
  googleAnalyticsId: string;
  googleSiteVerification: string;
}

export const DEFAULT_GENERAL_SETTINGS: GeneralSettings = {
  siteName: "বাজ টিভি",
  siteNameEn: "Baj TV",
  tagline: "সত্যের সন্ধানে, নির্ভীক সংবাদে",
  bio: "সত্যকে ধারণ করে, সাহসকে সঙ্গী করে আমাদের পথচলা। প্রতিটি সংবাদে থাকবে তথ্যের দায়বদ্ধতা, প্রতিটি প্রতিবেদনে থাকবে সত্য অনুসন্ধানের প্রত্যয়। বাজ টিভি সত্যের সন্ধানে, নির্ভীক সংবাদে। সত্য প্রকাশের অঙ্গীকারে, আপনাদের আস্থার পথে।",
  logoUrl: "",
  faviconUrl: "",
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
};

export const DEFAULT_SEO_SETTINGS: SeoSettings = {
  metaTitle: "বাজ টিভি (Baj TV) — বাংলাদেশের বিশ্বস্ত অনলাইন সংবাদ মাধ্যম",
  metaDescription:
    "সত্যকে ধারণ করে, সাহসকে সঙ্গী করে আমাদের পথচলা। প্রতিটি সংবাদে থাকবে তথ্যের দায়বদ্ধতা, প্রতিটি প্রতিবেদনে থাকবে সত্য অনুসন্ধানের প্রত্যয়। বাজ টিভি সত্যের সন্ধানে, নির্ভীক সংবাদে। সত্য প্রকাশের অঙ্গীকারে, আপনাদের আস্থার পথে।",
  metaKeywords: "বাজ টিভি, Baj TV, বাংলা সংবাদ, Bangladesh news, সর্বশেষ খবর",
  ogImage: "/uploads/seed/lead-1.webp",
  twitterHandle: "@bajtvbd",
  googleAnalyticsId: "",
  googleSiteVerification: "",
};

export async function getSetting<T extends object>(
  key: string,
  fallback: T
): Promise<T> {
  try {
    const row = await prisma.siteSetting.findUnique({ where: { key } });
    if (!row?.value) return fallback;
    const parsed = JSON.parse(row.value) as Partial<T>;
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

export async function getGeneralSettings(): Promise<GeneralSettings> {
  return getSetting("general", DEFAULT_GENERAL_SETTINGS);
}

export async function getSeoSettings(): Promise<SeoSettings> {
  return getSetting("seo", DEFAULT_SEO_SETTINGS);
}

export function sanitizeHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/<(iframe|object|embed|form|input|button|meta|link|base)[\s\S]*?>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(iframe|object|embed|form|input|button|meta|link|base)\b[^>]*\/?>/gi, "")
    .replace(/\son[a-z]+\s*=\s*"[^"]*"/gi, "")
    .replace(/\son[a-z]+\s*=\s*'[^']*'/gi, "")
    .replace(/\son[a-z]+\s*=\s*[^\s>]+/gi, "")
    .replace(/\ssrcdoc\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/data:\s*text\/html/gi, "")
    // Automatically enable lazy loading & async decoding on inline article images
    .replace(/<img\b(?![^>]*\bloading=)/gi, '<img loading="lazy" decoding="async"');
}

export function extractYouTubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) {
      const id = u.pathname.replace("/", "").trim();
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (u.hostname.includes("youtube.com")) {
      if (u.pathname.startsWith("/embed/")) return url;
      const v = u.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${v}`;
      const shorts = u.pathname.match(/\/shorts\/([^/]+)/);
      if (shorts?.[1]) return `https://www.youtube.com/embed/${shorts[1]}`;
    }
    if (u.hostname.includes("vimeo.com")) {
      const id = u.pathname.replace("/", "").trim();
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
    return null;
  } catch {
    return null;
  }
}
