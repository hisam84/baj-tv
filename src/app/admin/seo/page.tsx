"use client";

import * as React from "react";
import { Save, ExternalLink } from "lucide-react";

export default function AdminSeoPage() {
  const [form, setForm] = React.useState({
    metaTitle: "",
    metaDescription: "",
    metaKeywords: "",
    ogImage: "",
    twitterHandle: "",
    googleAnalyticsId: "",
    googleSiteVerification: "",
  });
  const [saved, setSaved] = React.useState(false);

  React.useEffect(() => {
    fetch("/api/admin/settings?key=seo")
      .then((r) => r.json())
      .then((d: { value?: Partial<typeof form> }) => {
        if (d.value) setForm((prev) => ({ ...prev, ...d.value }));
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: "seo", value: form }),
    });
    if (res.ok) setSaved(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">SEO Configuration</h1>
          <p className="text-sm text-[#64748B]">Default search metadata, Open Graph, and sitemap links.</p>
        </div>
        <div className="flex gap-2">
          <a href="/sitemap.xml" target="_blank" className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A]">
            <ExternalLink className="h-3.5 w-3.5" /> sitemap.xml
          </a>
          <a href="/robots.txt" target="_blank" className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A]">
            <ExternalLink className="h-3.5 w-3.5" /> robots.txt
          </a>
        </div>
      </div>

      {saved && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">
          SEO settings saved successfully.
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-6">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#475569]">Default Meta Title</label>
          <input value={form.metaTitle} onChange={(e) => setForm({ ...form, metaTitle: e.target.value })} className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0F172A]" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#475569]">Default Meta Description</label>
          <textarea rows={3} value={form.metaDescription} onChange={(e) => setForm({ ...form, metaDescription: e.target.value })} className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0F172A]" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#475569]">Meta Keywords</label>
          <input value={form.metaKeywords} onChange={(e) => setForm({ ...form, metaKeywords: e.target.value })} className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0F172A]" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Default OG Image URL</label>
            <input value={form.ogImage} onChange={(e) => setForm({ ...form, ogImage: e.target.value })} className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Twitter / X Handle</label>
            <input value={form.twitterHandle} onChange={(e) => setForm({ ...form, twitterHandle: e.target.value })} className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Google Analytics ID</label>
            <input value={form.googleAnalyticsId} onChange={(e) => setForm({ ...form, googleAnalyticsId: e.target.value })} placeholder="G-XXXXXXXXXX" className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Google Search Console Token</label>
            <input value={form.googleSiteVerification} onChange={(e) => setForm({ ...form, googleSiteVerification: e.target.value })} className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none" />
          </div>
        </div>
        <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-5 py-2.5 text-xs font-semibold text-white">
          <Save className="h-3.5 w-3.5" /> Save SEO Settings
        </button>
      </form>
    </div>
  );
}
