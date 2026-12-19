"use client";

import * as React from "react";
import { Upload, X, CheckCircle2 } from "lucide-react";
import {
  formatBytes,
  optimizeImageForUpload,
} from "@/lib/client-image-optimizer";

interface UploadStats {
  originalBytes: number;
  sizeBytes: number;
  savedPercent: number;
  width: number;
  height: number;
}

export function ImageUploader({
  value,
  onChange,
  label = "Upload Image (Auto WebP)",
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}) {
  const [uploading, setUploading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [stats, setStats] = React.useState<UploadStats | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setStats(null);
    setUploading(true);
    try {
      const optimized = await optimizeImageForUpload(file);
      const fd = new FormData();
      fd.append("file", optimized.file);
      fd.append("originalSize", String(optimized.originalSize));
      fd.append("showInGallery", "false");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as {
        url?: string;
        error?: string;
        stats?: UploadStats;
      };
      if (!res.ok || !data.url) {
        setError(data.error || "Upload failed");
      } else {
        onChange(data.url);
        if (data.stats) setStats(data.stats);
      }
    } catch {
      setError("Network error during upload");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-[#475569]">{label}</label>
      {value ? (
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
            ? "Optimizing & uploading WebP..."
            : "Click to upload (any size → auto WebP)"}
        </button>
      )}
      {stats && (
        <div className="flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] text-emerald-800">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>
            WebP: {formatBytes(stats.originalBytes)} →{" "}
            <strong>{formatBytes(stats.sizeBytes)}</strong>
            {stats.savedPercent > 0 ? ` (${stats.savedPercent}% saved)` : ""} ·{" "}
            {stats.width}×{stats.height}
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
