export type PhotocardTemplateId = "glass" | "framed" | "editorial";

export interface PhotocardPreset {
  id: string;
  name: string;
  primary: string;
  accent: string;
  text: string;
  cardBg: string;
  badgeText: string;
}

export const PHOTOCARD_PRESETS: PhotocardPreset[] = [
  {
    id: "baj-crimson",
    name: "Baj Crimson",
    primary: "#0F172A",
    accent: "#DC2626",
    text: "#FFFFFF",
    cardBg: "#FFFFFF",
    badgeText: "#FFFFFF",
  },
  {
    id: "slate-gold",
    name: "Slate Gold",
    primary: "#2B4657",
    accent: "#F5C518",
    text: "#FFFFFF",
    cardBg: "#F8FAFC",
    badgeText: "#0F172A",
  },
  {
    id: "royal-ocean",
    name: "Royal Ocean",
    primary: "#0B3B8C",
    accent: "#FACC15",
    text: "#FFFFFF",
    cardBg: "#FFFFFF",
    badgeText: "#0F172A",
  },
  {
    id: "emerald-press",
    name: "Emerald Press",
    primary: "#064E3B",
    accent: "#34D399",
    text: "#FFFFFF",
    cardBg: "#F8FAFC",
    badgeText: "#064E3B",
  },
  {
    id: "deep-indigo",
    name: "Deep Indigo",
    primary: "#1E1B4B",
    accent: "#FB7185",
    text: "#FFFFFF",
    cardBg: "#FFFFFF",
    badgeText: "#FFFFFF",
  },
  {
    id: "classic-light",
    name: "Classic Light",
    primary: "#FFFFFF",
    accent: "#DC2626",
    text: "#0F172A",
    cardBg: "#FFFFFF",
    badgeText: "#FFFFFF",
  },
];

export type PhotocardLogoPosition = "top-left" | "top-right";

export const PHOTOCARD_AD_HEIGHT = 150;
export const PHOTOCARD_AD_WIDTH = 1080;

export interface PhotocardData {
  template: PhotocardTemplateId;
  headline: string;
  highlight: string;
  category: string;
  dateText: string;
  ctaText: string;
  brandName: string;
  showBrand: boolean;
  showCategory: boolean;
  showDate: boolean;
  showCta: boolean;
  imageUrl: string;
  imageZoom?: number;
  imageOffsetX?: number;
  imageOffsetY?: number;
  logoUrl: string;
  logoPosition: PhotocardLogoPosition;
  adImageUrl?: string;
  primaryColor: string;
  accentColor: string;
  textColor: string;
  badgeTextColor: string;
  surfaceBgColor: string;
}

export function getTemplateDimensions(_template: PhotocardTemplateId): {
  width: number;
  height: number;
  label: string;
} {
  return { width: 1080, height: 1350, label: "1080 × 1350 (4:5)" };
}

function escapeXml(str: string): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function safeHexColor(hex: string, fallback = "#0F172A"): string {
  const clean = String(hex ?? "").trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(clean) ? clean : fallback;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = safeHexColor(hex).replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 15, g: 23, b: 42 };
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function rgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

/**
 * Simple word wrapper tuned for Bengali + English headline typography.
 */
function wrapWords(text: string, maxCharsPerLine: number, maxLines = 4): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [""];
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (candidate.length > maxCharsPerLine && current) {
      lines.push(current);
      current = w;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines - 1);
  kept.push(lines.slice(maxLines - 1).join(" "));
  return kept;
}

function fitHeadline(
  text: string,
  baseFontSize: number,
  baseCharsPerLine: number
): { lines: string[]; fontSize: number; lineHeight: number } {
  const len = text.trim().length;
  let fontSize = baseFontSize;
  let charsPerLine = baseCharsPerLine;
  let maxLines = 3;

  if (len > 110) {
    fontSize = Math.round(baseFontSize * 0.7);
    charsPerLine = Math.round(baseCharsPerLine * 1.45);
    maxLines = 4;
  } else if (len > 75) {
    fontSize = Math.round(baseFontSize * 0.8);
    charsPerLine = Math.round(baseCharsPerLine * 1.28);
    maxLines = 4;
  } else if (len > 55) {
    fontSize = Math.round(baseFontSize * 0.9);
    charsPerLine = Math.round(baseCharsPerLine * 1.12);
    maxLines = 4;
  }

  let lines = wrapWords(text, charsPerLine, maxLines);
  if (lines.length === maxLines && lines[maxLines - 1].length > charsPerLine + 6) {
    fontSize = Math.round(fontSize * 0.88);
    charsPerLine = Math.round(charsPerLine * 1.16);
    lines = wrapWords(text, charsPerLine, maxLines + 1);
  }

  return {
    lines,
    fontSize,
    lineHeight: Math.round(fontSize * 1.32),
  };
}

/**
 * Splits a headline line into plain and highlighted tspans when the highlight phrase appears.
 */
function renderHighlightedLine(
  line: string,
  highlight: string,
  highlightColor: string
): string {
  const h = highlight.trim();
  if (!h) return escapeXml(line);

  // Full phrase match on this line
  const idx = line.indexOf(h);
  if (idx !== -1) {
    const before = line.slice(0, idx);
    const match = line.slice(idx, idx + h.length);
    const after = line.slice(idx + h.length);
    return `${escapeXml(before)}<tspan fill="${highlightColor}">${escapeXml(match)}</tspan>${escapeXml(after)}`;
  }

  // Fallback: match individual words from highlight phrase (ignoring punctuation)
  const stripPunct = (s: string) => s.replace(/[।,;:!?'"()—–-]/g, "");
  const hWords = new Set(
    h
      .split(/\s+/)
      .map(stripPunct)
      .filter((w) => w.length >= 1)
  );
  if (hWords.size === 0) return escapeXml(line);

  const tokens = line.split(/(\s+)/);
  return tokens
    .map((tok) => {
      if (!tok.trim()) return escapeXml(tok);
      const stripped = stripPunct(tok);
      if (stripped && hWords.has(stripped)) {
        return `<tspan fill="${highlightColor}">${escapeXml(tok)}</tspan>`;
      }
      return escapeXml(tok);
    })
    .join("");
}

function isLightColor(hex: string): boolean {
  const { r, g, b } = hexToRgb(hex);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.65;
}

function renderBgImageSvg(
  imgHref: string,
  boxW: number,
  boxH: number,
  data: PhotocardData,
  extraAttr = ""
): string {
  if (!imgHref) return "";
  const zoom = Math.max(1, Math.min(3, data.imageZoom ?? 1));
  const ox = data.imageOffsetX ?? 0;
  const oy = data.imageOffsetY ?? 0;
  const scaledW = boxW * zoom;
  const scaledH = boxH * zoom;
  const x = (boxW - scaledW) / 2 + (ox / 100) * boxW;
  const y = (boxH - scaledH) / 2 + (oy / 100) * boxH;

  return `<svg x="0" y="0" width="${boxW}" height="${boxH}" overflow="hidden">
    <image href="${escapeXml(imgHref)}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${scaledW.toFixed(1)}" height="${scaledH.toFixed(1)}" preserveAspectRatio="xMidYMid slice"${extraAttr ? ` ${extraAttr}` : ""}/>
  </svg>`;
}

function renderCornerLogoSvg(data: PhotocardData, width: number): string {
  if (!data.showBrand || !data.logoUrl) return "";
  const logoH = 112;
  const logoW = 96;
  const x = data.logoPosition === "top-left" ? 48 : width - 48 - logoW;
  const y = 42;
  return `<image href="${escapeXml(data.logoUrl)}" x="${x}" y="${y}" width="${logoW}" height="${logoH}" preserveAspectRatio="xMidYMid meet" filter="url(#logo-shadow)"/>`;
}

function renderBrandTextSvg(
  data: PhotocardData,
  x: number,
  y: number,
  anchor: "start" | "middle" | "end",
  color: string,
  fontSize: number
): string {
  if (!data.showBrand) return "";
  const safe = escapeXml(data.brandName || "বাজ টিভি");
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-family="'Hind Siliguri', 'Inter', Arial, sans-serif" font-weight="700" font-size="${fontSize}">${safe}</text>`;
}

const LOGO_SHADOW_FILTER = `<filter id="logo-shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="3" stdDeviation="6" flood-color="#000000" flood-opacity="0.35"/>
    </filter>`;

function renderBottomAdSvg(
  adHref: string,
  width: number,
  adY: number,
  adH: number,
  isLightSurface: boolean
): string {
  if (!adHref) return "";
  const dividerColor = isLightSurface ? "rgba(15,23,42,0.12)" : "rgba(255,255,255,0.22)";
  return `
  <!-- Bottom Ad Banner (${width}x${adH}) -->
  <g>
    <rect x="0" y="${adY}" width="${width}" height="${adH}" fill="#FFFFFF"/>
    <svg x="0" y="${adY}" width="${width}" height="${adH}" overflow="hidden">
      <image href="${escapeXml(adHref)}" x="0" y="0" width="${width}" height="${adH}" preserveAspectRatio="xMidYMid slice"/>
    </svg>
    <line x1="0" y1="${adY + 0.5}" x2="${width}" y2="${adY + 0.5}" stroke="${dividerColor}" stroke-width="1"/>
  </g>`;
}

export function buildPhotocardSvg(data: PhotocardData): string {
  const rawData = data;
  const safeData: PhotocardData = {
    ...rawData,
    primaryColor: safeHexColor(rawData.primaryColor, "#0F172A"),
    accentColor: safeHexColor(rawData.accentColor, "#DC2626"),
    textColor: safeHexColor(rawData.textColor, "#FFFFFF"),
    badgeTextColor: safeHexColor(rawData.badgeTextColor, "#FFFFFF"),
    surfaceBgColor: safeHexColor(rawData.surfaceBgColor, "#FFFFFF"),
  };
  data = safeData;
  const { width, height } = getTemplateDimensions(data.template);
  const fontStack = "'Hind Siliguri', 'Inter', Arial, sans-serif";
  const imgHref = data.imageUrl || "";
  const adHref = (data.adImageUrl || "").trim();
  const hasAd = Boolean(adHref);
  const adY = hasAd ? height - PHOTOCARD_AD_HEIGHT : height;
  const isPrimaryLight = isLightColor(data.primaryColor);

  // Template 1: Glass Box (4:5 Portrait)
  if (data.template === "glass") {
    const cardX = 52;
    const cardW = width - 104;
    const cardY = hasAd ? 668 : 748;
    const cardH = hasAd ? 500 : 548;
    const bgH = hasAd ? adY : height;
    const { lines, fontSize, lineHeight } = fitHeadline(data.headline, 60, 26);
    const headlineStartY = hasAd
      ? lines.length <= 2
        ? cardY + 216
        : lines.length === 3
        ? cardY + 186
        : cardY + 166
      : lines.length <= 2
      ? cardY + 240
      : lines.length === 3
      ? cardY + 205
      : cardY + 185;
    const headlineColor = isPrimaryLight ? "#0F172A" : data.textColor;
    const subMetaColor = isPrimaryLight ? "#334155" : rgba("#FFFFFF", 0.9);
    const badgeBg = data.accentColor;
    const badgeText = data.badgeTextColor;
    const catText = data.category.trim() || "জাতীয়";
    const catW = Math.max(150, Math.min(340, catText.length * 22 + 56));
    const catY = hasAd ? cardY + 38 : cardY + 46;
    const catH = hasAd ? 48 : 52;
    const catTextY = hasAd ? cardY + 70 : cardY + 80;
    const dividerY = hasAd ? cardY + cardH - 76 : cardY + cardH - 86;
    const brandY = hasAd ? cardY + cardH - 30 : cardY + cardH - 36;
    const ctaY = hasAd ? cardY + cardH - 32 : cardY + cardH - 38;

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <clipPath id="glass-card-clip">
      <rect x="${cardX}" y="${cardY}" width="${cardW}" height="${cardH}" rx="28" ry="28"/>
    </clipPath>
    <filter id="glass-blur" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation="20"/>
    </filter>
    <linearGradient id="glass-tint" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${rgba(data.primaryColor, 0.84)}"/>
      <stop offset="100%" stop-color="${rgba(data.primaryColor, 0.92)}"/>
    </linearGradient>
    <linearGradient id="top-vignette" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="rgba(0,0,0,0.22)"/>
      <stop offset="35%" stop-color="rgba(0,0,0,0)"/>
    </linearGradient>
    ${LOGO_SHADOW_FILTER}
  </defs>

  <!-- Full bleed background image -->
  <rect width="${width}" height="${bgH}" fill="${data.primaryColor}"/>
  ${renderBgImageSvg(imgHref, width, bgH, data)}
  <rect width="${width}" height="${bgH}" fill="url(#top-vignette)"/>
  ${renderCornerLogoSvg(data, width)}

  <!-- Frosted Glass Card Layer -->
  <g clip-path="url(#glass-card-clip)">
    ${renderBgImageSvg(imgHref, width, bgH, data, 'filter="url(#glass-blur)"')}
    <rect x="${cardX}" y="${cardY}" width="${cardW}" height="${cardH}" fill="url(#glass-tint)"/>
  </g>
  <rect x="${cardX}" y="${cardY}" width="${cardW}" height="${cardH}" rx="28" ry="28" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="2"/>

  <!-- Category Pill & Date -->
  ${
    data.showCategory
      ? `<rect x="${cardX + 44}" y="${catY}" width="${catW}" height="${catH}" rx="${catH / 2}" fill="${badgeBg}"/>
  <text x="${cardX + 44 + catW / 2}" y="${catTextY}" text-anchor="middle" fill="${badgeText}" font-family="${fontStack}" font-weight="700" font-size="26">${escapeXml(catText)}</text>`
      : ""
  }
  ${
    data.showDate
      ? `<text x="${cardX + cardW - 44}" y="${catTextY}" text-anchor="end" fill="${subMetaColor}" font-family="${fontStack}" font-weight="500" font-size="26">${escapeXml(data.dateText)}</text>`
      : ""
  }

  <!-- Headline -->
  <text font-family="${fontStack}" font-weight="700" font-size="${fontSize}" fill="${headlineColor}" text-anchor="start">
    ${lines
      .map(
        (line, i) =>
          `<tspan x="${cardX + 44}" y="${headlineStartY + i * lineHeight}">${renderHighlightedLine(
            line,
            data.highlight,
            data.accentColor
          )}</tspan>`
      )
      .join("\n    ")}
  </text>

  <!-- Subtle bottom divider -->
  <line x1="${cardX + 44}" y1="${dividerY}" x2="${cardX + cardW - 44}" y2="${dividerY}" stroke="${isPrimaryLight ? "rgba(15,23,42,0.12)" : "rgba(255,255,255,0.18)"}" stroke-width="1.5"/>

  <!-- Brand (left) & Optional CTA (right) -->
  ${renderBrandTextSvg(data, cardX + 44, brandY, "start", headlineColor, 32)}
  ${
    data.showCta && data.ctaText.trim()
      ? `<text x="${cardX + cardW - 44}" y="${ctaY}" text-anchor="end" fill="${subMetaColor}" font-family="${fontStack}" font-weight="500" font-size="24">${escapeXml(data.ctaText)}</text>`
      : ""
  }
  ${renderBottomAdSvg(adHref, width, adY, PHOTOCARD_AD_HEIGHT, isPrimaryLight)}
</svg>`;
  }

  // Template 2: Framed Gradient (4:5 Portrait)
  if (data.template === "framed") {
    const { lines, fontSize, lineHeight } = fitHeadline(data.headline, 58, 26);
    const boxX = 64;
    const boxY = hasAd
      ? lines.length >= 3
        ? 656
        : 692
      : lines.length >= 3
      ? 756
      : 792;
    const boxW = width - 128;
    const boxH = hasAd
      ? lines.length >= 4
        ? 320
        : lines.length === 3
        ? 296
        : 238
      : lines.length >= 4
      ? 330
      : lines.length === 3
      ? 306
      : 248;
    const textStartY = hasAd
      ? lines.length === 1
        ? boxY + 134
        : lines.length === 2
        ? boxY + 98
        : boxY + 84
      : lines.length === 1
      ? boxY + 142
      : lines.length === 2
      ? boxY + 104
      : boxY + 90;
    const fg = isPrimaryLight ? "#0F172A" : data.textColor;
    const strokeColor = isPrimaryLight ? "rgba(15,23,42,0.6)" : "rgba(255,255,255,0.88)";
    const gridColor = isPrimaryLight ? "rgba(15,23,42,0.06)" : "rgba(255,255,255,0.10)";
    const ctaText = data.ctaText.trim() || "বিস্তারিত কমেন্টে";
    const ctaW = Math.max(220, Math.min(360, ctaText.length * 16 + 70));
    const gradH = hasAd ? adY : height;
    const bgImgH = hasAd ? 900 : 1020;
    const gridY = hasAd ? 950 : 1090;
    const gridH = hasAd ? 250 : 260;
    const brandY = hasAd ? boxY + boxH + 62 : boxY + boxH + 78;
    const bottomTextY = hasAd ? 1150 : 1286;
    const bottomRectY = hasAd ? 1114 : 1248;
    const bottomRectH = hasAd ? 54 : 58;

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="framed-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${rgba(data.primaryColor, 0)}"/>
      <stop offset="44%" stop-color="${rgba(data.primaryColor, 0.3)}"/>
      <stop offset="68%" stop-color="${rgba(data.primaryColor, 0.92)}"/>
      <stop offset="100%" stop-color="${data.primaryColor}"/>
    </linearGradient>
    <pattern id="corner-grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="${gridColor}" stroke-width="1.5"/>
    </pattern>
    ${LOGO_SHADOW_FILTER}
  </defs>

  <!-- Photo & gradient fade -->
  <rect width="${width}" height="${gradH}" fill="${data.primaryColor}"/>
  ${renderBgImageSvg(imgHref, width, bgImgH, data)}
  <rect width="${width}" height="${gradH}" fill="url(#framed-grad)"/>

  <!-- Subtle bottom corner grid overlays -->
  <rect x="0" y="${gridY}" width="240" height="${gridH}" fill="url(#corner-grid)"/>
  <rect x="${width - 240}" y="${gridY}" width="240" height="${gridH}" fill="url(#corner-grid)"/>

  <!-- Corner Logo -->
  ${renderCornerLogoSvg(data, width)}

  <!-- Optional category pill (opposite side of logo) -->
  ${
    data.showCategory && data.category.trim()
      ? (() => {
          const cw = Math.max(140, data.category.trim().length * 20 + 50);
          const cx = data.logoPosition === "top-left" && data.logoUrl ? width - 64 - cw : 64;
          return `<rect x="${cx}" y="68" width="${cw}" height="48" rx="24" fill="${data.accentColor}"/>
  <text x="${cx + cw / 2}" y="100" text-anchor="middle" fill="${data.badgeTextColor}" font-family="${fontStack}" font-weight="700" font-size="24">${escapeXml(data.category.trim())}</text>`;
        })()
      : ""
  }

  <!-- Crisp Framed Box -->
  <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="4" fill="${rgba(data.primaryColor, 0.25)}" stroke="${strokeColor}" stroke-width="3"/>

  <!-- Centered Headline -->
  <text font-family="${fontStack}" font-weight="700" font-size="${fontSize}" fill="${fg}" text-anchor="middle">
    ${lines
      .map(
        (line, i) =>
          `<tspan x="${width / 2}" y="${textStartY + i * lineHeight}">${renderHighlightedLine(
            line,
            data.highlight,
            data.accentColor
          )}</tspan>`
      )
      .join("\n    ")}
  </text>

  <!-- Brand name below frame -->
  ${renderBrandTextSvg(data, width / 2, brandY, "middle", fg, 42)}

  <!-- Bottom Row: Date (left) + CTA pill (right/center) -->
  ${
    data.showDate
      ? `<text x="64" y="${bottomTextY}" text-anchor="start" fill="${isPrimaryLight ? "#334155" : "rgba(255,255,255,0.9)"}" font-family="${fontStack}" font-weight="500" font-size="26">${escapeXml(data.dateText)}</text>`
      : ""
  }
  ${
    data.showCta && ctaText
      ? `<rect x="${data.showDate ? width - ctaW - 64 : (width - ctaW) / 2}" y="${bottomRectY}" width="${ctaW}" height="${bottomRectH}" rx="14" fill="${isPrimaryLight ? data.accentColor : "#FFFFFF"}"/>
  <text x="${data.showDate ? width - ctaW / 2 - 64 : width / 2}" y="${bottomTextY}" text-anchor="middle" fill="${isPrimaryLight ? "#FFFFFF" : "#0F172A"}" font-family="${fontStack}" font-weight="700" font-size="26">${escapeXml(ctaText)}</text>`
      : ""
  }
  ${renderBottomAdSvg(adHref, width, adY, PHOTOCARD_AD_HEIGHT, isPrimaryLight)}
</svg>`;
  }

  // Template 3: Editorial Fade (4:5 Portrait)
  const surface = data.surfaceBgColor || "#F8FAFC";
  const isSurfLight = isLightColor(surface);
  const headlineCol = isSurfLight ? "#0F172A" : "#FFFFFF";
  const metaCol = isSurfLight ? "#334155" : "#CBD5E1";
  const { lines, fontSize, lineHeight } = fitHeadline(data.headline, 64, 24);
  const photoH = hasAd ? 670 : 790;
  const ctaRectY = hasAd ? 628 : 742;
  const ctaRectH = hasAd ? 58 : 62;
  const ctaTextY = hasAd ? 666 : 782;
  const headlineStartY = hasAd
    ? lines.length <= 2
      ? 806
      : lines.length === 3
      ? 774
      : 756
    : lines.length <= 2
    ? 930
    : lines.length === 3
    ? 895
    : 875;
  const ctaText = data.ctaText.trim() || "বিস্তারিত কমেন্টে";
  const ctaW = Math.max(240, Math.min(380, ctaText.length * 17 + 72));
  const brandY = hasAd ? 1044 : 1178;
  const brandFontSize = hasAd ? 48 : 50;
  const dividerY = hasAd ? 1098 : 1236;
  const dateY = hasAd ? 1148 : 1290;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="editorial-fade" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${rgba(surface, 0)}"/>
      <stop offset="56%" stop-color="${rgba(surface, 0)}"/>
      <stop offset="86%" stop-color="${rgba(surface, 0.92)}"/>
      <stop offset="100%" stop-color="${surface}"/>
    </linearGradient>
    ${LOGO_SHADOW_FILTER}
  </defs>

  <!-- Base Surface -->
  <rect width="${width}" height="${height}" fill="${surface}"/>

  <!-- Top Editorial Photo -->
  ${renderBgImageSvg(imgHref, width, photoH, data)}
  <rect x="0" y="0" width="${width}" height="${photoH}" fill="url(#editorial-fade)"/>

  <!-- Corner Logo -->
  ${renderCornerLogoSvg(data, width)}

  <!-- Optional Category Badge (opposite side of logo) -->
  ${
    data.showCategory && data.category.trim()
      ? (() => {
          const cw = Math.max(140, data.category.trim().length * 20 + 52);
          const cx = data.logoPosition === "top-left" && data.logoUrl ? width - 52 - cw : 52;
          return `<rect x="${cx}" y="68" width="${cw}" height="48" rx="24" fill="${data.accentColor}"/>
  <text x="${cx + cw / 2}" y="100" text-anchor="middle" fill="${data.badgeTextColor}" font-family="${fontStack}" font-weight="700" font-size="24">${escapeXml(data.category.trim())}</text>`;
        })()
      : ""
  }

  <!-- Horizon Pill CTA Badge -->
  ${
    data.showCta && ctaText
      ? `<rect x="${(width - ctaW) / 2}" y="${ctaRectY}" width="${ctaW}" height="${ctaRectH}" rx="18" fill="${data.accentColor}"/>
  <text x="${width / 2}" y="${ctaTextY}" text-anchor="middle" fill="${data.badgeTextColor}" font-family="${fontStack}" font-weight="700" font-size="28">${escapeXml(ctaText)}</text>`
      : ""
  }

  <!-- Bold Headline -->
  <text font-family="${fontStack}" font-weight="700" font-size="${fontSize}" fill="${headlineCol}" text-anchor="middle">
    ${lines
      .map(
        (line, i) =>
          `<tspan x="${width / 2}" y="${headlineStartY + i * lineHeight}">${renderHighlightedLine(
            line,
            data.highlight,
            data.accentColor
          )}</tspan>`
      )
      .join("\n    ")}
  </text>

  <!-- Brand Name -->
  ${renderBrandTextSvg(data, width / 2, brandY, "middle", data.accentColor, brandFontSize)}

  <!-- Subtle Bottom Divider & Date Footer (Copyright Removed) -->
  <line x1="250" y1="${dividerY}" x2="${width - 250}" y2="${dividerY}" stroke="${data.accentColor}" stroke-width="2.5" stroke-opacity="0.7"/>
  ${
    data.showDate
      ? `<text x="${width / 2}" y="${dateY}" text-anchor="middle" fill="${metaCol}" font-family="${fontStack}" font-weight="500" font-size="26">${escapeXml(data.dateText)}</text>`
      : ""
  }
  ${renderBottomAdSvg(adHref, width, adY, PHOTOCARD_AD_HEIGHT, isSurfLight)}
</svg>`;
}

export async function imageUrlToDataUrl(url: string): Promise<string> {
  if (!url || url.startsWith("data:")) return url;
  try {
    const res = await fetch(url);
    if (!res.ok) return url;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  } catch {
    return url;
  }
}

export async function svgToPngBlob(
  svgString: string,
  width: number,
  height: number
): Promise<Blob> {
  const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
  const blobUrl = URL.createObjectURL(svgBlob);
  try {
    const img = new Image();
    img.crossOrigin = "anonymous";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Failed to render SVG to PNG"));
      img.src = blobUrl;
    });
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable");
    ctx.drawImage(img, 0, 0, width, height);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("PNG export failed"))),
        "image/png",
        1.0
      );
    });
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}
