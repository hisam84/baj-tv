/**
 * Resolves the canonical public HTTPS origin for metadata, sitemaps, and OG image URLs.
 */
export function getSiteBaseUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  const prodHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (prodHost) return `https://${prodHost.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;

  const vercelHost = process.env.VERCEL_URL?.trim();
  if (vercelHost) return `https://${vercelHost.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;

  return process.env.NODE_ENV === "production"
    ? "https://baj-tv.vercel.app"
    : "http://localhost:3000";
}

export function resolveAbsoluteUrl(urlOrPath: string, baseUrl = getSiteBaseUrl()): string {
  if (/^https?:\/\//i.test(urlOrPath)) return urlOrPath;
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const cleanPath = urlOrPath.startsWith("/") ? urlOrPath : `/${urlOrPath}`;
  return `${cleanBase}${cleanPath}`;
}
