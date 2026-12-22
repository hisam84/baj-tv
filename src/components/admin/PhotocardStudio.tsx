"use client";

import * as React from "react";
import {
  Download,
  Image as ImageIcon,
  LayoutTemplate,
  Maximize2,
  Megaphone,
  Minimize2,
  Palette,
  Plus,
  RotateCcw,
  Sparkles,
  Type,
  Upload,
  X,
} from "lucide-react";
import { ImageUploader } from "@/components/admin/ImageUploader";
import {
  buildPhotocardSvg,
  getTemplateDimensions,
  imageUrlToDataUrl,
  PHOTOCARD_PRESETS,
  svgToPngBlob,
  type PhotocardData,
  type PhotocardTemplateId,
} from "@/lib/photocard-svg";

export interface NewsOption {
  id: string;
  title: string;
  categoryName: string;
  dateText: string;
  featuredImage: string;
}

export interface PhotocardAdOption {
  id: string;
  name: string;
  imageUrl: string;
}

type MobileTab = "template" | "style" | "text" | "export";

const TEMPLATES: Array<{
  id: PhotocardTemplateId;
  name: string;
  ratio: string;
  desc: string;
}> = [
  { id: "glass", name: "Glass Box", ratio: "4:5", desc: "Frosted card" },
  { id: "framed", name: "Framed Gradient", ratio: "4:5", desc: "Border & grid" },
  { id: "editorial", name: "Editorial Fade", ratio: "4:5", desc: "Horizon fade" },
];

const MOBILE_TABS: Array<{
  id: MobileTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "template", label: "Template", icon: LayoutTemplate },
  { id: "style", label: "Style", icon: Palette },
  { id: "text", label: "Text", icon: Type },
  { id: "export", label: "Export", icon: Download },
];

function suggestHighlight(title: string): string {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 2) return title;
  return words.slice(-2).join(" ");
}

export function PhotocardStudio({
  newsList,
  adOptions = [],
  defaultDate,
  defaultBrand,
}: {
  newsList: NewsOption[];
  adOptions?: PhotocardAdOption[];
  defaultDate: string;
  defaultBrand: string;
}) {
  const firstNews = newsList[0];

  const [data, setData] = React.useState<PhotocardData>({
    template: "glass",
    headline: firstNews?.title || "",
    highlight: firstNews ? suggestHighlight(firstNews.title) : "",
    category: firstNews?.categoryName || "",
    dateText: firstNews?.dateText || defaultDate,
    ctaText: "বিস্তারিত কমেন্টে",
    brandName: defaultBrand || "বাজ টিভি",
    showBrand: true,
    showCategory: true,
    showDate: true,
    showCta: true,
    imageUrl: firstNews?.featuredImage || "",
    imageZoom: 1,
    imageOffsetX: 0,
    imageOffsetY: 0,
    logoUrl: "/logo.png",
    logoPosition: "top-right",
    adImageUrl: "",
    primaryColor: PHOTOCARD_PRESETS[0].primary,
    accentColor: PHOTOCARD_PRESETS[0].accent,
    textColor: PHOTOCARD_PRESETS[0].text,
    badgeTextColor: PHOTOCARD_PRESETS[0].badgeText,
    surfaceBgColor: PHOTOCARD_PRESETS[0].cardBg,
  });

  const [ads, setAds] = React.useState<PhotocardAdOption[]>(adOptions);
  const [selectedAdId, setSelectedAdId] = React.useState("");
  const [showQuickAdUpload, setShowQuickAdUpload] = React.useState(false);
  const [newAdName, setNewAdName] = React.useState("");
  const [newAdImageUrl, setNewAdImageUrl] = React.useState("");
  const [savingAd, setSavingAd] = React.useState(false);
  const [adError, setAdError] = React.useState("");

  const [selectedNewsId, setSelectedNewsId] = React.useState(firstNews?.id || "");
  const [activePreset, setActivePreset] = React.useState(PHOTOCARD_PRESETS[0].id);
  const [exporting, setExporting] = React.useState<"svg" | "png" | null>(null);
  const [mobileTab, setMobileTab] = React.useState<MobileTab>("template");
  const [previewExpanded, setPreviewExpanded] = React.useState(false);
  const dragRef = React.useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const bgFileRef = React.useRef<HTMLInputElement>(null);
  const logoFileRef = React.useRef<HTMLInputElement>(null);

  const dims = getTemplateDimensions(data.template);
  const svgMarkup = React.useMemo(() => buildPhotocardSvg(data), [data]);

  const templateThumbs = React.useMemo(() => {
    const out: Record<PhotocardTemplateId, string> = {
      glass: "",
      framed: "",
      editorial: "",
    };
    for (const t of TEMPLATES) {
      const raw = buildPhotocardSvg({ ...data, template: t.id });
      // Prefix defs/url IDs so thumbnail SVGs never collide with the main preview SVG
      out[t.id] = raw
        .replace(/id="([^"]+)"/g, `id="thumb-${t.id}-$1"`)
        .replace(/url\(#([^)]+)\)/g, `url(#thumb-${t.id}-$1)`);
    }
    return out;
  }, [data]);

  const update = <K extends keyof PhotocardData>(key: K, val: PhotocardData[K]) => {
    setData((prev) => ({ ...prev, [key]: val }));
  };

  const applyPreset = (presetId: string) => {
    const p = PHOTOCARD_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    setActivePreset(p.id);
    setData((prev) => ({
      ...prev,
      primaryColor: p.primary,
      accentColor: p.accent,
      textColor: p.text,
      badgeTextColor: p.badgeText,
      surfaceBgColor: p.cardBg,
    }));
  };

  const handleSelectNews = (newsId: string) => {
    setSelectedNewsId(newsId);
    const item = newsList.find((n) => n.id === newsId);
    if (!item) return;
    setData((prev) => ({
      ...prev,
      headline: item.title,
      highlight: suggestHighlight(item.title),
      category: item.categoryName || prev.category,
      dateText: item.dateText || prev.dateText,
      imageUrl: item.featuredImage || prev.imageUrl,
      imageZoom: 1,
      imageOffsetX: 0,
      imageOffsetY: 0,
    }));
  };

  const readFileAsDataUrl = (file: File, onLoad: (url: string) => void) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") onLoad(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const buildSelfContainedSvg = async () => {
    const [embeddedImg, embeddedLogo, embeddedAd] = await Promise.all([
      imageUrlToDataUrl(data.imageUrl),
      data.logoUrl ? imageUrlToDataUrl(data.logoUrl) : Promise.resolve(""),
      data.adImageUrl ? imageUrlToDataUrl(data.adImageUrl) : Promise.resolve(""),
    ]);
    return buildPhotocardSvg({
      ...data,
      imageUrl: embeddedImg,
      logoUrl: embeddedLogo,
      adImageUrl: embeddedAd,
    });
  };

  const handleSelectAd = (adId: string) => {
    setSelectedAdId(adId);
    if (!adId) {
      update("adImageUrl", "");
      return;
    }
    const found = ads.find((a) => a.id === adId);
    update("adImageUrl", found?.imageUrl || "");
  };

  const handleQuickSaveAd = async () => {
    const trimmedName = newAdName.trim();
    if (!trimmedName) {
      setAdError("Enter an ad name.");
      return;
    }
    if (!newAdImageUrl.trim()) {
      setAdError("Upload a banner image first.");
      return;
    }
    setAdError("");
    setSavingAd(true);
    try {
      const res = await fetch("/api/admin/ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          position: "PHOTOCARD_BOTTOM",
          type: "IMAGE",
          imageUrl: newAdImageUrl.trim(),
          linkUrl: "",
          isActive: true,
          order: 1,
        }),
      });
      const json = (await res.json()) as {
        item?: { id: string; name: string; imageUrl: string | null };
        error?: string;
      };
      if (!res.ok || !json.item || !json.item.imageUrl) {
        setAdError(json.error || "Failed to save ad banner.");
        return;
      }
      const created: PhotocardAdOption = {
        id: json.item.id,
        name: json.item.name,
        imageUrl: json.item.imageUrl,
      };
      setAds((prev) => [created, ...prev]);
      setSelectedAdId(created.id);
      update("adImageUrl", created.imageUrl);
      setNewAdName("");
      setNewAdImageUrl("");
      setShowQuickAdUpload(false);
    } catch {
      setAdError("Network error while saving ad.");
    } finally {
      setSavingAd(false);
    }
  };

  const handleDownloadSvg = async () => {
    setExporting("svg");
    try {
      const svg = await buildSelfContainedSvg();
      const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
      triggerDownload(blob, `bajtv-photocard-${data.template}.svg`);
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadPng = async () => {
    setExporting("png");
    try {
      const svg = await buildSelfContainedSvg();
      const blob = await svgToPngBlob(svg, dims.width, dims.height);
      triggerDownload(blob, `bajtv-photocard-${data.template}.png`);
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="flex h-[calc(100dvh-96px)] flex-col overflow-hidden lg:block lg:h-auto lg:overflow-visible lg:space-y-6 lg:pb-0">
      {/* Page Header (Desktop full, Mobile ultra-compact) */}
      <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2 lg:mb-0 lg:gap-3">
        <div>
          <h1 className="text-lg font-bold text-[#0F172A] sm:text-2xl">Photocard Studio</h1>
          <p className="hidden text-xs text-[#64748B] sm:text-sm lg:block">
            Generate copyright-free editable SVG & PNG news photocards.
          </p>
        </div>
        {/* Desktop Download Buttons */}
        <div className="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            disabled={exporting !== null}
            onClick={handleDownloadSvg}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] transition hover:bg-[#F8FAFC] disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            {exporting === "svg" ? "Exporting..." : "Download SVG"}
          </button>
          <button
            type="button"
            disabled={exporting !== null}
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1E293B] disabled:opacity-60"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            {exporting === "png" ? "Rendering..." : "Download PNG"}
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 lg:grid lg:grid-cols-12 lg:gap-6">
        {/* Live SVG Preview — PINNED top on mobile, sticky RIGHT on desktop */}
        <div className="order-1 shrink-0 lg:order-2 lg:col-span-7">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-2.5 shadow-sm sm:p-4 lg:sticky lg:top-20 lg:p-5 lg:shadow-none">
            <div className="mb-1.5 flex items-center justify-between lg:mb-3">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[#475569] sm:text-xs">
                Live Preview
              </span>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[10px] font-medium text-[#475569] sm:text-[11px]">
                  {dims.label}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewExpanded((p) => !p)}
                  aria-label={previewExpanded ? "Shrink preview" : "Expand preview"}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] lg:hidden"
                >
                  {previewExpanded ? (
                    <Minimize2 className="h-3.5 w-3.5" />
                  ) : (
                    <Maximize2 className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
            <div
              onClick={() => setPreviewExpanded((p) => !p)}
              className="flex cursor-pointer items-center justify-center rounded-lg bg-[#F1F5F9] p-2 sm:p-3 lg:cursor-default lg:p-5"
            >
              <div
                onPointerDown={(e) => {
                  if (!data.imageUrl) return;
                  dragRef.current = {
                    startX: e.clientX,
                    startY: e.clientY,
                    origX: data.imageOffsetX ?? 0,
                    origY: data.imageOffsetY ?? 0,
                  };
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  if (!dragRef.current) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const dxPct = ((e.clientX - dragRef.current.startX) / Math.max(1, rect.width)) * 100;
                  const dyPct = ((e.clientY - dragRef.current.startY) / Math.max(1, rect.height)) * 100;
                  setData((prev) => ({
                    ...prev,
                    imageOffsetX: Math.max(-50, Math.min(50, Math.round(dragRef.current!.origX + dxPct))),
                    imageOffsetY: Math.max(-50, Math.min(50, Math.round(dragRef.current!.origY + dyPct))),
                  }));
                }}
                onPointerUp={() => {
                  dragRef.current = null;
                }}
                onPointerCancel={() => {
                  dragRef.current = null;
                }}
                title={data.imageUrl ? "Drag to adjust photo position" : undefined}
                className={`overflow-hidden rounded-lg shadow-lg transition-all [&>svg]:block touch-none ${
                  data.imageUrl ? "lg:cursor-grab lg:active:cursor-grabbing" : ""
                } ${
                  previewExpanded
                    ? "[&>svg]:max-h-[55dvh] [&>svg]:w-auto [&>svg]:max-w-full"
                    : "[&>svg]:h-[260px] [&>svg]:w-auto [&>svg]:max-w-full lg:w-full lg:max-w-[460px] lg:[&>svg]:h-auto lg:[&>svg]:w-full"
                }`}
                dangerouslySetInnerHTML={{ __html: svgMarkup }}
              />
            </div>
          </div>
        </div>

        {/* Controls Column — Independently scrollable on mobile, stacked on desktop */}
        <div className="order-2 min-h-0 flex-1 space-y-4 overflow-y-auto pb-20 lg:order-1 lg:col-span-5 lg:space-y-5 lg:overflow-visible lg:pb-0">
          {/* TEMPLATE TAB (1st Tab) */}
          <div
            className={`rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3 ${
              mobileTab === "template" ? "block" : "hidden lg:block"
            }`}
          >
            <div className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
              Card Template
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {TEMPLATES.map((t) => {
                const active = data.template === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => update("template", t.id)}
                    className={`group overflow-hidden rounded-xl border p-1.5 text-left transition ${
                      active
                        ? "border-[#0F172A] bg-[#0F172A] text-white ring-2 ring-[#0F172A]/25"
                        : "border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#94A3B8]"
                    }`}
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-[#E2E8F0] [&>svg]:block [&>svg]:h-full [&>svg]:w-full">
                      <div
                        className="h-full w-full [&>svg]:block [&>svg]:h-full [&>svg]:w-full"
                        dangerouslySetInnerHTML={{ __html: templateThumbs[t.id] }}
                      />
                    </div>
                    <div className="px-1 pt-2 pb-1">
                      <div className="truncate text-[11px] font-semibold leading-tight">
                        {t.name}
                      </div>
                      <div
                        className={`mt-0.5 truncate text-[10px] ${
                          active ? "text-slate-300" : "text-[#64748B]"
                        }`}
                      >
                        {t.ratio} · {t.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STYLE TAB (2nd Tab — Color Presets, Custom Colors, Photo & Logo) */}
          <div
            className={`space-y-4 ${
              mobileTab === "style" ? "block" : "hidden lg:block"
            }`}
          >
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
                  Color Presets
                </span>
                <button
                  type="button"
                  onClick={() => applyPreset("baj-crimson")}
                  className="inline-flex items-center gap-1 text-[11px] text-[#64748B] hover:text-[#0F172A]"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {PHOTOCARD_PRESETS.map((p) => {
                  const active = activePreset === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyPreset(p.id)}
                      className={`flex min-h-[42px] items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                        active
                          ? "border-[#0F172A] bg-[#F1F5F9] font-semibold text-[#0F172A]"
                          : "border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <span className="flex shrink-0 -space-x-1">
                        <span
                          className="h-4 w-4 rounded-full border border-black/15"
                          style={{ backgroundColor: p.primary }}
                        />
                        <span
                          className="h-4 w-4 rounded-full border border-black/15"
                          style={{ backgroundColor: p.accent }}
                        />
                      </span>
                      <span className="truncate">{p.name}</span>
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-3 gap-3 pt-1">
                <label className="space-y-1 text-[11px] text-[#475569]">
                  <span>Primary</span>
                  <input
                    type="color"
                    value={data.primaryColor}
                    onChange={(e) => {
                      setActivePreset("custom");
                      update("primaryColor", e.target.value);
                    }}
                    className="h-9 w-full cursor-pointer rounded border border-[#E2E8F0]"
                  />
                </label>
                <label className="space-y-1 text-[11px] text-[#475569]">
                  <span>Accent</span>
                  <input
                    type="color"
                    value={data.accentColor}
                    onChange={(e) => {
                      setActivePreset("custom");
                      update("accentColor", e.target.value);
                    }}
                    className="h-9 w-full cursor-pointer rounded border border-[#E2E8F0]"
                  />
                </label>
                <label className="space-y-1 text-[11px] text-[#475569]">
                  <span>{data.template === "editorial" ? "Canvas" : "Text"}</span>
                  <input
                    type="color"
                    value={
                      data.template === "editorial" ? data.surfaceBgColor : data.textColor
                    }
                    onChange={(e) => {
                      setActivePreset("custom");
                      if (data.template === "editorial") {
                        update("surfaceBgColor", e.target.value);
                      } else {
                        update("textColor", e.target.value);
                      }
                    }}
                    className="h-9 w-full cursor-pointer rounded border border-[#E2E8F0]"
                  />
                </label>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3.5">
              <div className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
                Background Photo &amp; Logo
              </div>

              {/* Background Photo */}
              <div className="space-y-1.5">
                <span className="block text-[11px] font-medium text-[#64748B]">
                  Background Photo
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => bgFileRef.current?.click()}
                    className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-medium text-[#334155] transition hover:bg-[#F1F5F9]"
                  >
                    <Upload className="h-3.5 w-3.5" /> Upload
                  </button>
                  <div className="relative flex-1 min-w-0">
                    <input
                      type="text"
                      value={data.imageUrl.startsWith("data:") ? "(Uploaded image)" : data.imageUrl}
                      onChange={(e) => update("imageUrl", e.target.value)}
                      placeholder="Paste image URL..."
                      className="h-9 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 pr-8 text-xs text-[#334155] placeholder:text-[#94A3B8] outline-none focus:border-[#94A3B8]"
                    />
                    {data.imageUrl && (
                      <button
                        type="button"
                        onClick={() => update("imageUrl", "")}
                        title="Clear photo"
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#94A3B8] hover:bg-[#F1F5F9] hover:text-[#475569]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <input
                    ref={bgFileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        readFileAsDataUrl(file, (u) =>
                          setData((prev) => ({
                            ...prev,
                            imageUrl: u,
                            imageZoom: 1,
                            imageOffsetX: 0,
                            imageOffsetY: 0,
                          }))
                        );
                      }
                      e.target.value = "";
                    }}
                  />
                </div>
              </div>

              {/* Photo Zoom & Position */}
              {data.imageUrl && (
                <div className="space-y-2 border-t border-[#F1F5F9] pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-[#64748B]">
                      Photo Zoom &amp; Adjust
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setData((prev) => ({
                          ...prev,
                          imageZoom: 1,
                          imageOffsetX: 0,
                          imageOffsetY: 0,
                        }))
                      }
                      className="text-[11px] font-medium text-[#DC2626] hover:underline"
                    >
                      Reset
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-2 text-[11px] text-[#475569]">
                      <span className="w-12 shrink-0">Zoom</span>
                      <input
                        type="range"
                        min={1}
                        max={2.5}
                        step={0.05}
                        value={data.imageZoom ?? 1}
                        onChange={(e) => update("imageZoom", Number(e.target.value))}
                        className="flex-1 accent-[#0F172A]"
                      />
                      <span className="w-10 text-right font-en text-[11px] text-[#64748B]">
                        {Math.round((data.imageZoom ?? 1) * 100)}%
                      </span>
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <label className="flex items-center gap-1.5 text-[11px] text-[#475569]">
                        <span className="w-6 shrink-0">X</span>
                        <input
                          type="range"
                          min={-50}
                          max={50}
                          step={1}
                          value={data.imageOffsetX ?? 0}
                          onChange={(e) => update("imageOffsetX", Number(e.target.value))}
                          className="w-full accent-[#0F172A]"
                        />
                      </label>
                      <label className="flex items-center gap-1.5 text-[11px] text-[#475569]">
                        <span className="w-6 shrink-0">Y</span>
                        <input
                          type="range"
                          min={-50}
                          max={50}
                          step={1}
                          value={data.imageOffsetY ?? 0}
                          onChange={(e) => update("imageOffsetY", Number(e.target.value))}
                          className="w-full accent-[#0F172A]"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Brand Logo & Position */}
              <div className="space-y-1.5 border-t border-[#F1F5F9] pt-3">
                <span className="block text-[11px] font-medium text-[#64748B]">
                  Brand Logo &amp; Position
                </span>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => logoFileRef.current?.click()}
                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-medium text-[#334155] transition hover:bg-[#F1F5F9]"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      {data.logoUrl ? "Replace Logo" : "Upload Logo"}
                    </button>
                    {data.logoUrl && (
                      <button
                        type="button"
                        onClick={() => update("logoUrl", "")}
                        title="Remove logo"
                        className="inline-flex h-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 px-2.5 text-xs font-medium text-[#DC2626] transition hover:bg-red-100"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5">
                    <button
                      type="button"
                      onClick={() => update("logoPosition", "top-left")}
                      className={`rounded-md px-2.5 py-1.5 text-[11px] font-medium transition ${
                        data.logoPosition === "top-left"
                          ? "bg-[#0F172A] text-white shadow-sm"
                          : "text-[#64748B] hover:text-[#0F172A]"
                      }`}
                    >
                      Top-Left
                    </button>
                    <button
                      type="button"
                      onClick={() => update("logoPosition", "top-right")}
                      className={`rounded-md px-2.5 py-1.5 text-[11px] font-medium transition ${
                        data.logoPosition === "top-right"
                          ? "bg-[#0F172A] text-white shadow-sm"
                          : "text-[#64748B] hover:text-[#0F172A]"
                      }`}
                    >
                      Top-Right
                    </button>
                  </div>
                </div>
                <input
                  ref={logoFileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) readFileAsDataUrl(file, (u) => update("logoUrl", u));
                    e.target.value = "";
                  }}
                />
              </div>
            </div>

            {/* Bottom Ad Banner (1080×150) */}
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#475569]">
                  <Megaphone className="h-3.5 w-3.5 text-[#DC2626]" />
                  <span>Bottom Ad Banner</span>
                </div>
                <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-medium text-[#475569]">
                  1080 × 150 px
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectAd("")}
                  className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition ${
                    !selectedAdId
                      ? "border-[#0F172A] bg-[#0F172A] font-semibold text-white"
                      : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#94A3B8]"
                  }`}
                >
                  <span>No Ad (Default Layout)</span>
                  {!selectedAdId && <span className="text-[10px] opacity-80">Active</span>}
                </button>

                {ads.map((ad) => {
                  const active = selectedAdId === ad.id;
                  return (
                    <button
                      key={ad.id}
                      type="button"
                      onClick={() => handleSelectAd(ad.id)}
                      className={`overflow-hidden rounded-lg border text-left transition ${
                        active
                          ? "border-[#0F172A] ring-2 ring-[#0F172A]/20"
                          : "border-[#E2E8F0] hover:border-[#94A3B8]"
                      }`}
                    >
                      <div className="h-[46px] w-full overflow-hidden bg-[#F1F5F9]">
                        <img
                          src={ad.imageUrl}
                          alt={ad.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div
                        className={`flex items-center justify-between px-2.5 py-1.5 text-[11px] ${
                          active
                            ? "bg-[#0F172A] font-semibold text-white"
                            : "bg-white text-[#334155]"
                        }`}
                      >
                        <span className="truncate">{ad.name}</span>
                        {active && <span className="ml-2 shrink-0 text-[10px]">Selected</span>}
                      </div>
                    </button>
                  );
                })}
              </div>

              {data.adImageUrl &&
                (/\.gif(\?|$)/i.test(data.adImageUrl) ||
                  data.adImageUrl.startsWith("data:image/gif")) && (
                  <p className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-800">
                    Note: GIF animations play in live preview, while downloaded PNG captures the first static frame.
                  </p>
                )}

              <div className="border-t border-[#F1F5F9] pt-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowQuickAdUpload((prev) => !prev);
                    setAdError("");
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#334155] transition hover:border-[#0F172A] hover:text-[#0F172A]"
                >
                  {showQuickAdUpload ? (
                    <>
                      <X className="h-3.5 w-3.5" /> Close Quick Upload
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" /> Quick Upload Photocard Ad
                    </>
                  )}
                </button>

                {showQuickAdUpload && (
                  <div className="mt-3 space-y-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                    <input
                      type="text"
                      value={newAdName}
                      onChange={(e) => setNewAdName(e.target.value)}
                      placeholder="Ad name (e.g. Sponsor Name)"
                      className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs outline-none focus:border-[#0F172A]"
                    />
                    <ImageUploader
                      value={newAdImageUrl}
                      onChange={setNewAdImageUrl}
                      preserveGif
                      label="Upload Ad Banner (Recommended: 1080×150 px)"
                    />
                    {adError && <p className="text-[11px] text-[#DC2626]">{adError}</p>}
                    <button
                      type="button"
                      disabled={savingAd}
                      onClick={handleQuickSaveAd}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#1E293B] disabled:opacity-60"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {savingAd ? "Saving..." : "Save & Apply Ad"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* TEXT & NEWS TAB (3rd Tab — Select News + Editable Texts) */}
          <div
            className={`space-y-4 ${
              mobileTab === "text" ? "block" : "hidden lg:block"
            }`}
          >
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#475569]">
                <Sparkles className="h-3.5 w-3.5 text-[#DC2626]" />
                Auto-Fill From News Article
              </label>
              <select
                value={selectedNewsId}
                onChange={(e) => handleSelectNews(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0F172A] lg:min-h-0 lg:py-2"
              >
                <option value="">— Select an article —</option>
                {newsList.map((n) => (
                  <option key={n.id} value={n.id}>
                    [{n.categoryName}] {n.title.slice(0, 60)}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
                Editable Text Fields
              </div>
            <div>
              <label className="mb-1 block text-xs text-[#64748B]">Headline (Bangla)</label>
              <textarea
                rows={2}
                value={data.headline}
                onChange={(e) => update("headline", e.target.value)}
                className="font-bangla w-full rounded-lg border border-[#E2E8F0] px-3 py-2.5 text-sm outline-none focus:border-[#0F172A] lg:py-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#64748B]">
                Highlight Phrase (colored in accent)
              </label>
              <input
                type="text"
                value={data.highlight}
                onChange={(e) => update("highlight", e.target.value)}
                placeholder="Word or phrase inside headline"
                className="font-bangla min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0F172A] lg:min-h-0 lg:py-1.5"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 flex items-center justify-between text-xs text-[#64748B]">
                  <span>Category</span>
                  <input
                    type="checkbox"
                    checked={data.showCategory}
                    onChange={(e) => update("showCategory", e.target.checked)}
                    className="h-4 w-4 accent-[#0F172A]"
                  />
                </label>
                <input
                  type="text"
                  value={data.category}
                  onChange={(e) => update("category", e.target.value)}
                  className="font-bangla min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none lg:min-h-0 lg:py-1.5"
                />
              </div>
              <div>
                <label className="mb-1 flex items-center justify-between text-xs text-[#64748B]">
                  <span>Date</span>
                  <input
                    type="checkbox"
                    checked={data.showDate}
                    onChange={(e) => update("showDate", e.target.checked)}
                    className="h-4 w-4 accent-[#0F172A]"
                  />
                </label>
                <input
                  type="text"
                  value={data.dateText}
                  onChange={(e) => update("dateText", e.target.value)}
                  className="font-bangla min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none lg:min-h-0 lg:py-1.5"
                />
              </div>
              <div>
                <label className="mb-1 flex items-center justify-between text-xs text-[#64748B]">
                  <span>CTA Badge</span>
                  <input
                    type="checkbox"
                    checked={data.showCta}
                    onChange={(e) => update("showCta", e.target.checked)}
                    className="h-4 w-4 accent-[#0F172A]"
                  />
                </label>
                <input
                  type="text"
                  value={data.ctaText}
                  onChange={(e) => update("ctaText", e.target.value)}
                  className="font-bangla min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none lg:min-h-0 lg:py-1.5"
                />
              </div>
              <div>
                <label className="mb-1 flex items-center justify-between text-xs text-[#64748B]">
                  <span>Brand Text</span>
                  <input
                    type="checkbox"
                    checked={data.showBrand}
                    onChange={(e) => update("showBrand", e.target.checked)}
                    className="h-4 w-4 accent-[#0F172A]"
                  />
                </label>
                <input
                  type="text"
                  value={data.brandName}
                  onChange={(e) => update("brandName", e.target.value)}
                  className="font-bangla min-h-[42px] w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none lg:min-h-0 lg:py-1.5"
                />
              </div>
            </div>
            </div>
          </div>

          {/* EXPORT TAB (Mobile only — Desktop has header buttons) */}
          <div
            className={`rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3 lg:hidden ${
              mobileTab === "export" ? "block" : "hidden"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
                Export Photocard
              </span>
              <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[11px] font-medium text-[#475569]">
                {dims.label}
              </span>
            </div>
            <p className="text-xs text-[#64748B]">
              Download your photocard with embedded photo and logo in crisp 4:5 resolution.
            </p>
            <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
              <button
                type="button"
                disabled={exporting !== null}
                onClick={handleDownloadPng}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-3 text-sm font-semibold text-white active:scale-[0.98] disabled:opacity-60"
              >
                <ImageIcon className="h-4 w-4" />
                {exporting === "png" ? "Rendering PNG..." : "Download PNG (1080×1350)"}
              </button>
              <button
                type="button"
                disabled={exporting !== null}
                onClick={handleDownloadSvg}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-sm font-semibold text-[#0F172A] active:scale-[0.98] disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                {exporting === "svg" ? "Exporting SVG..." : "Download SVG (Editable)"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom 4-Tab Nav (Mobile only) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E2E8F0] bg-white/95 backdrop-blur lg:hidden">
        <div className="mx-auto max-w-lg px-3 py-2">
          <div className="grid grid-cols-4 gap-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1">
            {MOBILE_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = mobileTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMobileTab(tab.id)}
                  className={`flex flex-col items-center justify-center gap-0.5 rounded-lg py-2 text-[11px] font-medium transition ${
                    active
                      ? "bg-[#0F172A] text-white"
                      : "text-[#64748B] hover:bg-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
