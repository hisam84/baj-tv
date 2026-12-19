/**
 * Bangla Unicode slug generator & safe decoder.
 * Preserves Bengali script (\u0980-\u09FF), ASCII letters/digits, and hyphens.
 */
export function generateSlug(input: string): string {
  const cleaned = input
    .trim()
    .toLowerCase()
    // Keep Bengali Unicode block, ASCII letters, numbers, spaces, hyphens
    .replace(/[^\u0980-\u09FFa-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

  return cleaned || `item-${Date.now()}`;
}

export function decodeSlug(slug: string): string {
  try {
    return decodeURIComponent(slug).trim();
  } catch {
    return slug.trim();
  }
}

export function encodeSlugPath(slug: string): string {
  return encodeURIComponent(slug);
}
