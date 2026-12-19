/**
 * Client-side high-quality image pre-optimizer with optional 13% opacity centered watermark.
 * - Accepts ANY input file size (e.g. 20–50MB camera originals)
 * - Resizes only if wider/taller than 1920px (never upscales)
 * - Encodes to high-quality WebP (quality 0.90) so visible quality stays crisp
 * - Emits real-time stage & preview callbacks for upload UI
 */
export interface ClientOptimizedResult {
  file: File;
  originalSize: number;
  preOptimized: boolean;
  watermarked: boolean;
  previewUrl?: string;
}

export interface OptimizeStageInfo {
  stage: "reading" | "watermarking" | "encoding";
  percent: number;
  label: string;
  previewUrl?: string;
}

export interface OptimizeOptions {
  maxDimension?: number;
  quality?: number;
  watermark?: boolean;
  onStage?: (info: OptimizeStageInfo) => void;
}

let cachedLogoPromise: Promise<HTMLImageElement | null> | null = null;

function loadWatermarkLogo(): Promise<HTMLImageElement | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (cachedLogoPromise) return cachedLogoPromise;

  cachedLogoPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => {
      cachedLogoPromise = null;
      resolve(null);
    };
    img.src = "/logo.png";
  });

  return cachedLogoPromise;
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
  optionsOrMaxDim: OptimizeOptions | number = {},
  legacyQuality = 0.9
): Promise<ClientOptimizedResult> {
  const opts: OptimizeOptions =
    typeof optionsOrMaxDim === "number"
      ? { maxDimension: optionsOrMaxDim, quality: legacyQuality }
      : optionsOrMaxDim;

  const maxDimension = opts.maxDimension ?? 1920;
  const quality = opts.quality ?? 0.9;
  const watermark = Boolean(opts.watermark);
  const onStage = opts.onStage;

  const originalSize = inputFile.size;
  const rawPreviewUrl =
    typeof URL !== "undefined" ? URL.createObjectURL(inputFile) : undefined;

  onStage?.({
    stage: "reading",
    percent: 15,
    label: "ছবি পড়া হচ্ছে...",
    previewUrl: rawPreviewUrl,
  });

  // Preserve animated GIFs; skip small WebPs only when watermark is NOT requested
  if (
    inputFile.type === "image/gif" ||
    (!watermark && inputFile.type === "image/webp" && originalSize <= 500 * 1024)
  ) {
    return {
      file: inputFile,
      originalSize,
      preOptimized: false,
      watermarked: false,
      previewUrl: rawPreviewUrl,
    };
  }

  try {
    const [bitmap, logoImg] = await Promise.all([
      createImageBitmap(inputFile),
      watermark ? loadWatermarkLogo() : Promise.resolve(null),
    ]);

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
      return {
        file: inputFile,
        originalSize,
        preOptimized: false,
        watermarked: false,
        previewUrl: rawPreviewUrl,
      };
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, targetW, targetH);
    bitmap.close();

    let appliedWatermark = false;
    if (watermark && logoImg && logoImg.naturalWidth > 0 && logoImg.naturalHeight > 0) {
      onStage?.({
        stage: "watermarking",
        percent: 45,
        label: "১৫% ওয়াটারমার্ক বসছে...",
        previewUrl: rawPreviewUrl,
      });

      const baseSize = Math.min(targetW, targetH) * 0.3;
      const logoAspect = logoImg.naturalWidth / logoImg.naturalHeight;
      const logoW = logoAspect >= 1 ? baseSize : baseSize * logoAspect;
      const logoH = logoAspect >= 1 ? baseSize / logoAspect : baseSize;
      const x = (targetW - logoW) / 2;
      const y = (targetH - logoH) / 2;

      ctx.save();
      ctx.globalAlpha = 0.15;
      ctx.drawImage(logoImg, x, y, logoW, logoH);
      ctx.restore();
      appliedWatermark = true;
    }

    onStage?.({
      stage: "encoding",
      percent: 70,
      label: "WebP ফরম্যাটে প্রসেস হচ্ছে...",
      previewUrl: rawPreviewUrl,
    });

    const webpBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", quality)
    );

    if (!webpBlob) {
      return {
        file: inputFile,
        originalSize,
        preOptimized: false,
        watermarked: false,
        previewUrl: rawPreviewUrl,
      };
    }

    if (
      !appliedWatermark &&
      webpBlob.size >= originalSize &&
      inputFile.type === "image/webp"
    ) {
      return {
        file: inputFile,
        originalSize,
        preOptimized: false,
        watermarked: false,
        previewUrl: rawPreviewUrl,
      };
    }

    const processedPreviewUrl = URL.createObjectURL(webpBlob);
    if (rawPreviewUrl) URL.revokeObjectURL(rawPreviewUrl);

    onStage?.({
      stage: "encoding",
      percent: 85,
      label: appliedWatermark ? "ওয়াটারমার্ক সম্পন্ন, আপলোড হচ্ছে..." : "আপলোড হচ্ছে...",
      previewUrl: processedPreviewUrl,
    });

    const baseName = inputFile.name.replace(/\.[^.]+$/, "") || "image";
    const optimizedFile = new File([webpBlob], `${baseName}.webp`, {
      type: "image/webp",
      lastModified: Date.now(),
    });

    return {
      file: optimizedFile,
      originalSize,
      preOptimized: true,
      watermarked: appliedWatermark,
      previewUrl: processedPreviewUrl,
    };
  } catch {
    return {
      file: inputFile,
      originalSize,
      preOptimized: false,
      watermarked: false,
      previewUrl: rawPreviewUrl,
    };
  }
}

export function uploadFormDataWithProgress<T = unknown>(
  url: string,
  formData: FormData,
  onProgress?: (percent: number) => void
): Promise<{ ok: boolean; status: number; data: T }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        const pct = Math.round((event.loaded / event.total) * 100);
        onProgress?.(pct);
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || "{}") as T;
        resolve({
          ok: xhr.status >= 200 && xhr.status < 300,
          status: xhr.status,
          data,
        });
      } catch {
        resolve({
          ok: false,
          status: xhr.status,
          data: {} as T,
        });
      }
    };

    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.onabort = () => reject(new Error("Upload aborted"));
    xhr.send(formData);
  });
}
