/**
 * Client-side high-quality image pre-optimizer.
 * - Accepts ANY input file size (e.g. 20–50MB camera originals)
 * - Resizes only if wider/taller than 1920px (never upscales)
 * - Encodes to high-quality WebP (quality 0.90) so visible quality stays crisp
 * - Skips re-encoding if already a small WebP or animated GIF
 */
export interface ClientOptimizedResult {
  file: File;
  originalSize: number;
  preOptimized: boolean;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024))
  );
  const val = bytes / Math.pow(1024, idx);
  return `${val >= 100 || idx === 0 ? Math.round(val) : val.toFixed(1)} ${units[idx]}`;
}

export async function optimizeImageForUpload(
  inputFile: File,
  maxDimension = 1920,
  quality = 0.9
): Promise<ClientOptimizedResult> {
  const originalSize = inputFile.size;

  // Preserve animated GIFs and already-small WebPs (avoid unnecessary double compression)
  if (
    inputFile.type === "image/gif" ||
    (inputFile.type === "image/webp" && originalSize <= 500 * 1024)
  ) {
    return { file: inputFile, originalSize, preOptimized: false };
  }

  try {
    const bitmap = await createImageBitmap(inputFile);
    const { width, height } = bitmap;

    let targetW = width;
    let targetH = height;
    if (width > maxDimension || height > maxDimension) {
      const scale = Math.min(maxDimension / width, maxDimension / height);
      targetW = Math.round(width * scale);
      targetH = Math.round(height * scale);
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return { file: inputFile, originalSize, preOptimized: false };
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, targetW, targetH);
    bitmap.close();

    const webpBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", quality)
    );

    if (!webpBlob) {
      return { file: inputFile, originalSize, preOptimized: false };
    }

    // Only replace if smaller (or if original wasn't webp so we ensure webp upload)
    if (webpBlob.size >= originalSize && inputFile.type === "image/webp") {
      return { file: inputFile, originalSize, preOptimized: false };
    }

    const baseName = inputFile.name.replace(/\.[^.]+$/, "") || "image";
    const optimizedFile = new File([webpBlob], `${baseName}.webp`, {
      type: "image/webp",
      lastModified: Date.now(),
    });

    return {
      file: optimizedFile,
      originalSize,
      preOptimized: true,
    };
  } catch {
    // Fallback cleanly: server sharp engine will still optimize any format/size
    return { file: inputFile, originalSize, preOptimized: false };
  }
}
