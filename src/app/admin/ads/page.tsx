"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import { ImageUploader } from "@/components/admin/ImageUploader";

interface Ad {
  id: string;
  name: string;
  position: string;
  type: string;
  imageUrl: string | null;
  linkUrl: string | null;
  isActive: boolean;
}

export default function AdminAdsPage() {
  const [items, setItems] = React.useState<Ad[]>([]);
  const [name, setName] = React.useState("");
  const [position, setPosition] = React.useState("HEADER_BANNER");
  const [imageUrl, setImageUrl] = React.useState("");
  const [linkUrl, setLinkUrl] = React.useState("");

  const load = React.useCallback(async () => {
    const res = await fetch("/api/admin/ads");
    if (res.ok) {
      const data = (await res.json()) as { items: Ad[] };
      setItems(data.items);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/ads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, position, type: "IMAGE", imageUrl, linkUrl, isActive: true, order: 1 }),
    });
    if (res.ok) {
      setName("");
      setImageUrl("");
      setLinkUrl("");
      load();
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete ad slot?")) return;
    await fetch(`/api/admin/ads/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Ad Slots</h1>
        <p className="text-sm text-[#64748B]">Configure banner and sidebar advertisements.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="h-fit space-y-3.5 rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-4">
          <h2 className="text-sm font-semibold text-[#0F172A]">Add Ad Slot</h2>
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ad Name" className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none" />
          <select value={position} onChange={(e) => setPosition(e.target.value)} className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm outline-none">
            <option value="HEADER_BANNER">Header Banner</option>
            <option value="SIDEBAR_TOP">Sidebar Top</option>
            <option value="SIDEBAR_MID">Sidebar Mid</option>
            <option value="HOME_MID">Homepage Mid</option>
            <option value="ARTICLE_INLINE">Article Inline</option>
            <option value="FOOTER_BANNER">Footer Banner</option>
            <option value="PHOTOCARD_BOTTOM">Photocard Bottom (1080×150)</option>
          </select>
          {position === "PHOTOCARD_BOTTOM" && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
              Recommended size: <strong>1080 × 150 px</strong> (slim horizontal strip for photocard footer).
            </p>
          )}
          <input value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="Destination URL" className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none" />
          <ImageUploader
            value={imageUrl}
            onChange={setImageUrl}
            preserveGif
            label={position === "PHOTOCARD_BOTTOM" ? "Photocard Ad Banner (1080×150)" : "Banner Image (GIF supported)"}
          />
          <button type="submit" className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white">
            <Plus className="h-3.5 w-3.5" /> Save Ad Slot
          </button>
        </form>

        <div className="space-y-4 lg:col-span-8">
          {items.map((ad) => (
            <div key={ad.id} className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center">
              {ad.imageUrl && (
                <img src={ad.imageUrl} alt={ad.name} className="h-16 w-32 rounded object-cover border border-[#E2E8F0]" />
              )}
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-[#0F172A]">{ad.name}</span>
                  {ad.position === "PHOTOCARD_BOTTOM" && (
                    <span className="rounded-full bg-[#FEF2F2] px-2 py-0.5 text-[10px] font-semibold text-[#DC2626] border border-[#FECACA]">
                      Photocard 1080×150
                    </span>
                  )}
                </div>
                <div className="text-xs text-[#64748B]">{ad.position} · {ad.linkUrl || "No link"}</div>
              </div>
              <button type="button" onClick={() => handleDelete(ad.id)} className="rounded p-1.5 text-[#64748B] hover:bg-red-50 hover:text-[#DC2626]">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
