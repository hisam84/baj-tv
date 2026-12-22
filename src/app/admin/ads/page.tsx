"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { ImageUploader } from "@/components/admin/ImageUploader";

interface Ad {
  id: string;
  name: string;
  position: string;
  type: string;
  imageUrl: string | null;
  linkUrl: string | null;
  isActive: boolean;
  order: number;
}

const POSITION_OPTIONS = [
  { value: "HEADER_BANNER", label: "Header Banner" },
  { value: "SIDEBAR_TOP", label: "Sidebar Top" },
  { value: "SIDEBAR_MID", label: "Sidebar Mid" },
  { value: "HOME_MID", label: "Homepage Mid" },
  { value: "ARTICLE_INLINE", label: "Article Inline" },
  { value: "FOOTER_BANNER", label: "Footer Banner" },
  { value: "PHOTOCARD_BOTTOM", label: "Photocard Bottom (1080×150)" },
] as const;

type PositionKey = (typeof POSITION_OPTIONS)[number]["value"];
type DisplayLimits = Record<PositionKey, number>;

const DEFAULT_LIMITS: DisplayLimits = {
  HEADER_BANNER: 1,
  SIDEBAR_TOP: 1,
  SIDEBAR_MID: 1,
  HOME_MID: 1,
  ARTICLE_INLINE: 1,
  FOOTER_BANNER: 1,
  PHOTOCARD_BOTTOM: 10,
};

export default function AdminAdsPage() {
  const [items, setItems] = React.useState<Ad[]>([]);
  const [limits, setLimits] = React.useState<DisplayLimits>(DEFAULT_LIMITS);
  const [savingLimits, setSavingLimits] = React.useState(false);
  const [limitMessage, setLimitMessage] = React.useState("");

  const [name, setName] = React.useState("");
  const [position, setPosition] = React.useState<PositionKey>("HEADER_BANNER");
  const [imageUrl, setImageUrl] = React.useState("");
  const [linkUrl, setLinkUrl] = React.useState("");
  const [order, setOrder] = React.useState(1);
  const [isActive, setIsActive] = React.useState(true);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    const [adsRes, settingsRes] = await Promise.all([
      fetch("/api/admin/ads"),
      fetch("/api/admin/ads/settings"),
    ]);
    if (adsRes.ok) {
      const data = (await adsRes.json()) as { items: Ad[] };
      setItems(data.items);
    }
    if (settingsRes.ok) {
      const data = (await settingsRes.json()) as { settings: Partial<DisplayLimits> };
      setLimits({ ...DEFAULT_LIMITS, ...data.settings });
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
      body: JSON.stringify({
        name,
        position,
        type: "IMAGE",
        imageUrl,
        linkUrl,
        isActive,
        order: Number(order) || 0,
      }),
    });
    if (res.ok) {
      setName("");
      setImageUrl("");
      setLinkUrl("");
      setOrder(1);
      setIsActive(true);
      load();
    }
  };

  const handleSaveLimits = async () => {
    setSavingLimits(true);
    setLimitMessage("");
    try {
      const res = await fetch("/api/admin/ads/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(limits),
      });
      if (res.ok) {
        const data = (await res.json()) as { settings: DisplayLimits };
        setLimits(data.settings);
        setLimitMessage("Display limits saved.");
      } else {
        setLimitMessage("Failed to save limits.");
      }
    } finally {
      setSavingLimits(false);
    }
  };

  const patchAd = async (id: string, payload: { isActive?: boolean; order?: number }) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/ads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        await load();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleMove = async (group: Ad[], index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= group.length) return;
    const current = group[index];
    const neighbor = group[targetIdx];

    const currentOrder = neighbor.order;
    const neighborOrder = current.order === neighbor.order ? current.order + direction * -1 : current.order;

    setBusyId(current.id);
    try {
      await Promise.all([
        fetch(`/api/admin/ads/${current.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ order: Math.max(0, currentOrder) }),
        }),
        fetch(`/api/admin/ads/${neighbor.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ order: Math.max(0, neighborOrder) }),
        }),
      ]);
      await load();
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete ad slot?")) return;
    await fetch(`/api/admin/ads/${id}`, { method: "DELETE" });
    load();
  };

  const grouped = POSITION_OPTIONS.map((pos) => ({
    ...pos,
    ads: items
      .filter((a) => a.position === pos.value)
      .sort((a, b) => a.order - b.order),
  })).filter((g) => g.ads.length > 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Ad Slots</h1>
        <p className="text-sm text-[#64748B]">
          Configure banner ads, display order, active status, and how many ads show per position.
        </p>
      </div>

      {/* Display Limit Settings per Position */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#0F172A]">
              How Many Ads to Show Per Position
            </h2>
            <p className="text-xs text-[#64748B]">
              Ads are shown from lowest order number to highest (only active ads count).
            </p>
          </div>
          <div className="flex items-center gap-3">
            {limitMessage && (
              <span className="text-xs font-medium text-emerald-700">{limitMessage}</span>
            )}
            <button
              type="button"
              disabled={savingLimits}
              onClick={handleSaveLimits}
              className="rounded-lg bg-[#0F172A] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1E293B] disabled:opacity-60"
            >
              {savingLimits ? "Saving..." : "Save Limits"}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
          {POSITION_OPTIONS.map((pos) => (
            <label
              key={pos.value}
              className="space-y-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 text-[11px]"
            >
              <span className="block truncate font-medium text-[#475569]" title={pos.label}>
                {pos.label.replace(" (1080×150)", "")}
              </span>
              <input
                type="number"
                min={1}
                max={pos.value === "PHOTOCARD_BOTTOM" ? 50 : 10}
                value={limits[pos.value]}
                onChange={(e) =>
                  setLimits((prev) => ({
                    ...prev,
                    [pos.value]: Math.max(1, Number(e.target.value) || 1),
                  }))
                }
                className="w-full rounded border border-[#E2E8F0] bg-white px-2 py-1 text-xs font-semibold text-[#0F172A] outline-none focus:border-[#0F172A]"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="h-fit space-y-3.5 rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-4"
        >
          <h2 className="text-sm font-semibold text-[#0F172A]">Add Ad Slot</h2>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ad Name"
            className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none"
          />
          <select
            value={position}
            onChange={(e) => setPosition(e.target.value as PositionKey)}
            className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm outline-none"
          >
            {POSITION_OPTIONS.map((pos) => (
              <option key={pos.value} value={pos.value}>
                {pos.label}
              </option>
            ))}
          </select>
          {position === "PHOTOCARD_BOTTOM" && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
              Recommended size: <strong>1080 × 150 px</strong> (slim horizontal strip for photocard footer).
            </p>
          )}
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1 text-xs text-[#475569]">
              <span>Order (small = first)</span>
              <input
                type="number"
                min={0}
                value={order}
                onChange={(e) => setOrder(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none"
              />
            </label>
            <label className="flex items-end pb-2 text-xs font-medium text-[#334155]">
              <span className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 accent-[#0F172A]"
                />
                Active
              </span>
            </label>
          </div>
          <input
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="Destination URL"
            className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none"
          />
          <ImageUploader
            value={imageUrl}
            onChange={setImageUrl}
            preserveGif
            label={
              position === "PHOTOCARD_BOTTOM"
                ? "Photocard Ad Banner (1080×150)"
                : "Banner Image (GIF supported)"
            }
          />
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Save Ad Slot
          </button>
        </form>

        <div className="space-y-5 lg:col-span-8">
          {grouped.length === 0 && (
            <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white p-8 text-center text-sm text-[#64748B]">
              No ad slots created yet.
            </div>
          )}

          {grouped.map((group) => {
            const activeCount = group.ads.filter((a) => a.isActive).length;
            const limit = limits[group.value];
            return (
              <div key={group.value} className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-[#0F172A]">{group.label}</h3>
                    <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-medium text-[#475569]">
                      {activeCount} active / {group.ads.length} total
                    </span>
                  </div>
                  <span className="text-[11px] text-[#64748B]">
                    Showing top <strong>{limit}</strong> active {limit === 1 ? "ad" : "ads"}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {group.ads.map((ad, idx) => {
                    const isBusy = busyId === ad.id;
                    const rankAmongActive = ad.isActive
                      ? group.ads.slice(0, idx + 1).filter((x) => x.isActive).length
                      : null;
                    const isVisibleOnSite =
                      rankAmongActive !== null && rankAmongActive <= limit;

                    return (
                      <div
                        key={ad.id}
                        className={`flex flex-col gap-3 rounded-xl border bg-white p-4 transition sm:flex-row sm:items-center ${
                          ad.isActive
                            ? "border-[#E2E8F0]"
                            : "border-dashed border-[#CBD5E1] opacity-65"
                        }`}
                      >
                        {ad.imageUrl && (
                          <img
                            src={ad.imageUrl}
                            alt={ad.name}
                            className="h-16 w-32 shrink-0 rounded border border-[#E2E8F0] object-cover"
                          />
                        )}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate font-semibold text-[#0F172A]">
                              {ad.name}
                            </span>
                            {ad.position === "PHOTOCARD_BOTTOM" && (
                              <span className="rounded-full border border-[#FECACA] bg-[#FEF2F2] px-2 py-0.5 text-[10px] font-semibold text-[#DC2626]">
                                Photocard 1080×150
                              </span>
                            )}
                            {isVisibleOnSite ? (
                              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
                                Showing #{rankAmongActive}
                              </span>
                            ) : ad.isActive ? (
                              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 border border-amber-200">
                                Hidden (over limit)
                              </span>
                            ) : (
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                                Inactive
                              </span>
                            )}
                          </div>
                          <div className="truncate text-xs text-[#64748B]">
                            {ad.linkUrl || "No link"}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {/* Order controls */}
                          <div className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1">
                            <button
                              type="button"
                              disabled={isBusy || idx === 0}
                              onClick={() => handleMove(group.ads, idx, -1)}
                              title="Move up"
                              className="rounded p-1 text-[#475569] hover:bg-white hover:text-[#0F172A] disabled:opacity-30"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <input
                              type="number"
                              min={0}
                              defaultValue={ad.order}
                              key={`${ad.id}-${ad.order}`}
                              onBlur={(e) => {
                                const next = Math.max(0, Number(e.target.value) || 0);
                                if (next !== ad.order) patchAd(ad.id, { order: next });
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  (e.currentTarget as HTMLInputElement).blur();
                                }
                              }}
                              aria-label="Ad order"
                              className="w-11 rounded border border-[#E2E8F0] bg-white px-1 py-0.5 text-center text-xs font-semibold text-[#0F172A] outline-none focus:border-[#0F172A]"
                            />
                            <button
                              type="button"
                              disabled={isBusy || idx === group.ads.length - 1}
                              onClick={() => handleMove(group.ads, idx, 1)}
                              title="Move down"
                              className="rounded p-1 text-[#475569] hover:bg-white hover:text-[#0F172A] disabled:opacity-30"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          {/* Active / Inactive toggle */}
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => patchAd(ad.id, { isActive: !ad.isActive })}
                            className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition disabled:opacity-50 ${
                              ad.isActive
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : "border-[#E2E8F0] bg-slate-100 text-slate-600 hover:bg-slate-200"
                            }`}
                          >
                            {ad.isActive ? "Active" : "Inactive"}
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(ad.id)}
                            title="Delete ad"
                            className="rounded-lg p-1.5 text-[#64748B] hover:bg-red-50 hover:text-[#DC2626] disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
