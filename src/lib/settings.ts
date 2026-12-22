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

export type AdDisplayPosition =
  | "HEADER_BANNER"
  | "SIDEBAR_TOP"
  | "SIDEBAR_MID"
  | "HOME_MID"
  | "ARTICLE_INLINE"
  | "FOOTER_BANNER"
  | "PHOTOCARD_BOTTOM";

export type AdDisplaySettings = Record<AdDisplayPosition, number>;

export const DEFAULT_AD_DISPLAY_SETTINGS: AdDisplaySettings = {
  HEADER_BANNER: 1,
  SIDEBAR_TOP: 1,
  SIDEBAR_MID: 1,
  HOME_MID: 1,
  ARTICLE_INLINE: 1,
  FOOTER_BANNER: 1,
  PHOTOCARD_BOTTOM: 10,
};

export const DEFAULT_GENERAL_SETTINGS: GeneralSettings = {
  siteName: "বাজ টিভি",
  siteNameEn: "Baj TV",
  tagline: "",
  bio: "",
  logoUrl: "",
  faviconUrl: "",
  email: "",
  phone: "",
  address: "",
  editorName: "",
  publisherName: "",
  copyrightText: "",
  timezone: "Asia/Dhaka",
  breakingEnabled: true,
  breakingLabel: "সর্বশেষ",
  socialFacebook: "",
  socialYoutube: "",
  socialTwitter: "",
  socialInstagram: "",
};

export const DEFAULT_SEO_SETTINGS: SeoSettings = {
  metaTitle: "বাজ টিভি (Baj TV)",
  metaDescription: "",
  metaKeywords: "",
  ogImage: "",
  twitterHandle: "",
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

export async function getAdDisplaySettings(): Promise<AdDisplaySettings> {
  return getSetting("ads_display", DEFAULT_AD_DISPLAY_SETTINGS);
}

export function sanitizeHtml(html: string): string {
  // Multi-pass defensive sanitization (for full parser-grade guarantees, swap in isomorphic-dompurify)
  let out = String(html ?? "");
  let prev = "";
  let iterations = 0;

  // Iterate until stable to defeat nested tag reconstruction
  while (out !== prev && iterations < 5) {
    prev = out;
    out = out
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(
        /<(script|style|iframe|object|embed|form|input|button|select|textarea|meta|link|base|svg|math|template|title|noscript)[\s\S]*?<\/\1\s*>/gi,
        ""
      )
      .replace(
        /<\/?(script|style|iframe|object|embed|form|input|button|select|textarea|meta|link|base|svg|math|template|title|noscript)\b[^>]*>/gi,
        ""
      )
      .replace(/\s+on[a-z0-9_-]+\s*=\s*"[^"]*"/gi, "")
      .replace(/\s+on[a-z0-9_-]+\s*=\s*'[^']*'/gi, "")
      .replace(/\s+on[a-z0-9_-]+\s*=\s*[^\s>]+/gi, "")
      .replace(/\s+(srcdoc|formaction)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      .replace(
        /\s+(href|src|xlink:href)\s*=\s*(["'])\s*(?:javascript|vbscript|data:\s*text\/html)[^"']*\2/gi,
        ' $1="#"'
      )
      .replace(
        /\s+(href|src|xlink:href)\s*=\s*(?:javascript|vbscript|data:\s*text\/html)[^\s>]*/gi,
        ' $1="#"'
      );
    iterations++;
  }

  // Automatically enable lazy loading & async decoding on inline article images
  return out.replace(/<img\b(?![^>]*\bloading=)/gi, '<img loading="lazy" decoding="async"');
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
