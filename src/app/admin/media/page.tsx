"use client";

import * as React from "react";
import { Upload, Trash2, Video, Image as ImageIcon, Copy, CheckCircle2 } from "lucide-react";
import { formatBytes, optimizeImageForUpload } from "@/lib/client-image-optimizer";

interface MediaRow {
  id: string;
  title: string;
  type: "IMAGE" | "VIDEO";
  url: string;
  videoUrl: string | null;
  thumbnailUrl: string | null;
}

export default function AdminMediaPage() {
  const [items, setItems] = React.useState<MediaRow[]>([]);
  const [tab, setTab] = React.useState<"IMAGE" | "VIDEO">("IMAGE");
  const [vTitle, setVTitle] = React.useState("");
  const [vUrl, setVUrl] = React.useState("");
  const [uploading, setUploading] = React.useState(false);
  const [uploadMsg, setUploadMsg] = React.useState("");
  const fileRef = React.useRef<HTMLInputElement>(null);

  const load = React.useCallback(async () => {
    const res = await fetch(`/api/admin/media?type=${tab}`);
    if (res.ok) {
      const data = (await res.json()) as { items: MediaRow[] };
      setItems(data.items);
    }
  }, [tab]);

  React.useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadMsg("");
    try {
      const optimized = await optimizeImageForUpload(file);
      const fd = new FormData();
      fd.append("file", optimized.file);
      fd.append("originalSize", String(optimized.originalSize));
      fd.append("showInGallery", "true");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as {
        stats?: { originalBytes: number; sizeBytes: number; savedPercent: number };
      };
      if (res.ok && data.stats) {
        setUploadMsg(
          `Optimized to WebP: ${formatBytes(data.stats.originalBytes)} → ${formatBytes(
            data.stats.sizeBytes
          )} (${data.stats.savedPercent}% saved)`
        );
      }
      load();
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: vTitle,
        videoUrl: vUrl,
        videoPlatform: "YOUTUBE",
        showInGallery: true,
      }),
    });
    if (res.ok) {
      setVTitle("");
      setVUrl("");
      load();
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this media item?")) return;
    await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Media Library</h1>
          <p className="text-sm text-[#64748B]">
            Auto-converted WebP image library and embedded video links.
          </p>
        </div>
        {tab === "IMAGE" && (
          <>
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white"
            >
              <Upload className="h-4 w-4" />
              {uploading ? "Converting WebP..." : "Upload Image"}
            </button>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          </>
        )}
      </div>

      {uploadMsg && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{uploadMsg}</span>
        </div>
      )}

      <div className="flex gap-2 border-b border-[#E2E8F0]">
        <button
          type="button"
          onClick={() => setTab("IMAGE")}
          className={`inline-flex items-center gap-1.5 border-b-2 px-4 py-2 text-sm font-medium ${
            tab === "IMAGE" ? "border-[#0F172A] text-[#0F172A]" : "border-transparent text-[#64748B]"
          }`}
        >
          <ImageIcon className="h-4 w-4" /> Images
        </button>
        <button
          type="button"
          onClick={() => setTab("VIDEO")}
          className={`inline-flex items-center gap-1.5 border-b-2 px-4 py-2 text-sm font-medium ${
            tab === "VIDEO" ? "border-[#0F172A] text-[#0F172A]" : "border-transparent text-[#64748B]"
          }`}
        >
          <Video className="h-4 w-4" /> Videos
        </button>
      </div>

      {tab === "VIDEO" && (
        <form onSubmit={handleAddVideo} className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:flex-row">
          <input required value={vTitle} onChange={(e) => setVTitle(e.target.value)} placeholder="Video Title (Bangla)" className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none" />
          <input required type="url" value={vUrl} onChange={(e) => setVUrl(e.target.value)} placeholder="YouTube / Vimeo URL" className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none" />
          <button type="submit" className="rounded-lg bg-[#0F172A] px-5 py-2 text-xs font-semibold text-white">
            Add Video
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.id} className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
            {(item.type === "IMAGE" ? item.url : item.thumbnailUrl) ? (
              <img
                src={item.type === "IMAGE" ? item.url : item.thumbnailUrl!}
                alt={item.title}
                className="aspect-[16/10] w-full object-cover bg-[#F8FAFC]"
              />
            ) : (
              <div className="flex aspect-[16/10] w-full items-center justify-center bg-[#0F172A] text-xs text-slate-400">
                No Thumbnail
              </div>
            )}
            <div className="p-3">
              <div className="truncate text-xs font-semibold text-[#0F172A]">{item.title}</div>
              <div className="mt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => navigator.clipboard.writeText(item.url)}
                  className="inline-flex items-center gap-1 text-[11px] text-[#475569] hover:text-[#0F172A]"
                >
                  <Copy className="h-3 w-3" /> Copy URL
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="text-[#64748B] hover:text-[#DC2626]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
