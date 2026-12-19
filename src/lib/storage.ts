import path from "path";
import fs from "fs/promises";
import crypto from "crypto";
import sharp, { type OverlayOptions } from "sharp";

const UPLOAD_ROOT = path.join(process.cwd(), "public", "uploads");
// High safety ceiling so large camera originals of any practical size are optimized smoothly
const MAX_SAFETY_BYTES = 100 * 1024 * 1024; // 100MB

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "image/bmp",
  "image/tiff",
  "image/heic",
  "image/heif",
  "image/svg+xml",
]);

const ALLOWED_EXT = /\.(jpe?g|png|webp|gif|avif|bmp|tiff?|heic|heif|svg)$/i;

export interface StoredImageResult {
  url: string;
  mimeType: string;
  width: number;
  height: number;
  sizeBytes: number;
  originalBytes: number;
  savedPercent: number;
  filename: string;
}

export interface SaveUploadedImageOptions {
  reportedOriginalBytes?: number;
  watermark?: boolean;
}

let cachedServerLogoBuffer: Buffer | null = null;

async function getServerLogoBuffer(): Promise<Buffer | null> {
  if (cachedServerLogoBuffer) return cachedServerLogoBuffer;
  try {
    const logoPath = path.join(process.cwd(), "public", "logo.png");
    cachedServerLogoBuffer = await fs.readFile(logoPath);
    return cachedServerLogoBuffer;
  } catch {
    return null;
  }
}

async function buildCenteredWatermarkOverlay(
  targetWidth: number,
  targetHeight: number,
  opacity = 0.13
): Promise<OverlayOptions | null> {
  const logoBuf = await getServerLogoBuffer();
  if (!logoBuf) return null;

  const maxSide = Math.max(48, Math.round(Math.min(targetWidth, targetHeight) * 0.3));
  const { data, info } = await sharp(logoBuf)
    .resize({ width: maxSide, height: maxSide, fit: "inside", withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  for (let i = 3; i < data.length; i += 4) {
    data[i] = Math.round(data[i] * opacity);
  }

  return {
    input: data,
    raw: { width: info.width, height: info.height, channels: 4 },
    gravity: "center",
  };
}

/**
 * Pluggable image storage helper.
 * Default driver: local /public/uploads with automatic high-quality WebP conversion via sharp.
 * Accepts images of any practical size (no 10MB rejection) and preserves crisp visual quality.
 */
export async function saveUploadedImage(
  file: File,
  reportedOrOptions?: number | SaveUploadedImageOptions
): Promise<StoredImageResult> {
  const opts: SaveUploadedImageOptions =
    typeof reportedOrOptions === "number"
      ? { reportedOriginalBytes: reportedOrOptions }
      : reportedOrOptions ?? {};
  const reportedOriginalBytes = opts.reportedOriginalBytes;
  const watermark = Boolean(opts.watermark);
  const mimeOk = ALLOWED_MIME.has(file.type.toLowerCase());
  const extOk = ALLOWED_EXT.test(file.name || "");
  if (!mimeOk && !extOk) {
    throw new Error(
      "Unsupported image format. Please upload a valid image file (JPG, PNG, WebP, GIF, AVIF, HEIC, TIFF, BMP)."
    );
  }
  if (file.size > MAX_SAFETY_BYTES) {
    throw new Error("Image exceeds the 100MB server safety limit.");
  }

  const inputBuffer = Buffer.from(await file.arrayBuffer());
  const originalBytes =
    reportedOriginalBytes && reportedOriginalBytes > inputBuffer.length
      ? reportedOriginalBytes
      : inputBuffer.length;

  const now = new Date();
  const folder = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const id = crypto.randomBytes(8).toString("hex");
  const filename = `${Date.now()}-${id}.webp`;

  // High-quality WebP pipeline: preserves sharp detail while dramatically shrinking file size
  let pipeline = sharp(inputBuffer, { limitInputPixels: false })
    .rotate()
    .resize({
      width: 1600,
      height: 1600,
      fit: "inside",
      withoutEnlargement: true,
    });

  if (watermark) {
    const preMeta = await pipeline.clone().toBuffer({ resolveWithObject: true });
    const overlay = await buildCenteredWatermarkOverlay(
      preMeta.info.width,
      preMeta.info.height,
      0.13
    );
    if (overlay) {
      pipeline = sharp(preMeta.data).composite([overlay]);
    }
  }

  const { data: webpBuffer, info } = await pipeline
    .webp({
      quality: 86,
      effort: 5,
      smartSubsample: true,
    })
    .toBuffer({ resolveWithObject: true });

  let url = `data:image/webp;base64,${webpBuffer.toString("base64")}`;

  if (process.env.VERCEL !== "1") {
    try {
      const targetDir = path.join(UPLOAD_ROOT, folder);
      await fs.mkdir(targetDir, { recursive: true });
      await fs.writeFile(path.join(targetDir, filename), webpBuffer);
      url = `/uploads/${folder}/${filename}`;
    } catch (err) {
      const code = (err as NodeJS.ErrnoException)?.code;
      if (code !== "EROFS" && code !== "EACCES" && code !== "EPERM") {
        throw err;
      }
    }
  }

  const savedPercent =
    originalBytes > 0
      ? Math.max(0, Math.round(((originalBytes - info.size) / originalBytes) * 100))
      : 0;

  return {
    url,
    mimeType: "image/webp",
    width: info.width,
    height: info.height,
    sizeBytes: info.size,
    originalBytes,
    savedPercent,
    filename,
  };
}

export async function deleteStoredImage(url: string): Promise<void> {
  if (!url.startsWith("/uploads/")) return;
  const rel = url.replace(/^\/uploads\//, "");
  const normalized = path.normalize(rel);
  if (normalized.startsWith("..") || path.isAbsolute(normalized)) return;
  const fullPath = path.join(UPLOAD_ROOT, normalized);
  try {
    await fs.unlink(fullPath);
  } catch {
    // ignore missing file
  }
}
