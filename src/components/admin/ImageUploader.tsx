"use client";

import * as React from "react";
import { Upload, X, CheckCircle2, Loader2 } from "lucide-react";
import {
  formatBytes,
  optimizeImageForUpload,
  uploadFormDataWithProgress,
} from "@/lib/client-image-optimizer";

interface UploadStats {
  originalBytes: number;
  sizeBytes: number;
  savedPercent: number;
  width: number;
  height: number;
  mimeType?: string;
}

export function ImageUploader({
  value,
  onChange,
  label = "Upload Image (Auto WebP)",
  watermark = false,
  preserveGif = false,
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  watermark?: boolean;
  preserveGif?: boolean;
}) {
  const [uploading, setUploading] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [stageLabel, setStageLabel] = React.useState("");
  const [livePreviewUrl, setLivePreviewUrl] = React.useState("");
  const [error, setError] = React.useState("");
  const [stats, setStats] = React.useState<UploadStats | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const previewRef = React.useRef("");

  const setPreviewSafe = (nextUrl: string) => {
    if (previewRef.current && previewRef.current !== nextUrl && previewRef.current.startsWith("blob:")) {
      URL.revokeObjectURL(previewRef.current);
    }
    previewRef.current = nextUrl;
    setLivePreviewUrl(nextUrl);
  };

  React.useEffect(() => {
    return () => {
      if (previewRef.current && previewRef.current.startsWith("blob:")) {
        URL.revokeObjectURL(previewRef.current);
      }
    };
  }, []);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setStats(null);
    setProgress(5);
    setStageLabel("প্রসেসিং শুরু হচ্ছে...");
    setUploading(true);

    try {
      const optimized = await optimizeImageForUpload(file, {
        watermark,
        onStage: (info) => {
          // Map client processing (0–50%) and network upload (50–100%)
          setProgress(Math.round(info.percent * 0.5));
          setStageLabel(info.label);
          if (info.previewUrl) setPreviewSafe(info.previewUrl);
        },
      });

      if (optimized.previewUrl) {
        setPreviewSafe(optimized.previewUrl);
      }

      const fd = new FormData();
      fd.append("file", optimized.file);
      fd.append("originalSize", String(optimized.originalSize));
      fd.append("showInGallery", "false");
      if (watermark) {
        fd.append("watermark", "true");
        fd.append("clientWatermarked", String(optimized.watermarked));
      }
      if (preserveGif) {
        fd.append("preserveGif", "true");
      }

      setProgress(50);
      setStageLabel("সার্ভারে আপলোড হচ্ছে...");

      const res = await uploadFormDataWithProgress<{
        url?: string;
        error?: string;
        stats?: UploadStats;
      }>("/api/upload", fd, (uploadPct) => {
        setProgress(50 + Math.round(uploadPct * 0.5));
        setStageLabel(`আপলোড হচ্ছে... ${uploadPct}%`);
      });

      if (!res.ok || !res.data.url) {
        setError(res.data.error || "Upload failed");
      } else {
        setProgress(100);
        onChange(res.data.url);
        if (res.data.stats) setStats(res.data.stats);
      }
    } catch {
      setError("Network error during upload");
    } finally {
      setUploading(false);
      setStageLabel("");
      setProgress(0);
      setPreviewSafe("");
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-[#475569]">{label}</label>
      {uploading && livePreviewUrl ? (
        <div className="relative overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#0F172A]">
          <img
            src={livePreviewUrl}
            alt="Processing preview"
            className="max-h-48 w-full object-cover opacity-85 transition-opacity duration-200"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/55 to-transparent p-3 text-white">
            <div className="flex items-center justify-between gap-2 text-[11px] font-medium">
              <span className="inline-flex items-center gap-1.5 truncate">
                <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                <span className="truncate">{stageLabel || "প্রসেসিং..."}</span>
              </span>
              <span className="font-en shrink-0">{progress}%</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/25">
              <div
                className="h-full rounded-full bg-[#DC2626] transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      ) : value ? (
        <div className="relative overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]">
          <img
            src={value}
            alt="Preview"
            loading="lazy"
            decoding="async"
            className="max-h-44 w-full object-cover"
          />
          <button
            type="button"
            onClick={() => {
              onChange("");
              setStats(null);
            }}
            className="absolute right-2 top-2 rounded-full bg-black/60 p-1 text-white hover:bg-[#DC2626]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex w-full flex-col items-center justify-center rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-6 text-xs text-[#64748B] transition hover:border-[#0F172A] hover:text-[#0F172A]"
        >
          <Upload className="mb-1.5 h-5 w-5" />
          {uploading
            ? stageLabel || "Optimizing & uploading WebP..."
            : watermark
            ? "Click to upload (Auto 15% Watermark + WebP)"
            : preserveGif
            ? "Click to upload (JPG/PNG → WebP, GIF → Animated GIF)"
            : "Click to upload (any size → auto WebP)"}
        </button>
      )}
      {stats && (
        <div className="flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] text-emerald-800">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>
            {stats.mimeType === "image/gif" ? (
              <>
                GIF (Animated preserved): <strong>{formatBytes(stats.sizeBytes)}</strong>
                {stats.width > 0 && stats.height > 0 ? ` · ${stats.width}×${stats.height}` : ""}
              </>
            ) : (
              <>
                WebP: {formatBytes(stats.originalBytes)} →{" "}
                <strong>{formatBytes(stats.sizeBytes)}</strong>
                {stats.savedPercent > 0 ? ` (${stats.savedPercent}% saved)` : ""} ·{" "}
                {stats.width}×{stats.height}
                {watermark ? " · Watermarked" : ""}
              </>
            )}
          </span>
        </div>
      )}
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="/uploads/... or image URL"
        className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs outline-none focus:border-[#0F172A]"
      />
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />
      {error && <p className="text-xs text-[#DC2626]">{error}</p>}
    </div>
  );
}
