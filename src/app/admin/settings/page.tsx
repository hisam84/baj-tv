"use client";

import * as React from "react";
import { Save } from "lucide-react";

export default function AdminSettingsPage() {
  const [general, setGeneral] = React.useState({
    siteName: "বাজ টিভি",
    siteNameEn: "Baj TV",
    tagline: "",
    bio: "",
    email: "",
    phone: "",
    address: "",
    editorName: "",
    publisherName: "",
    copyrightText: "",
    timezone: "Asia/Dhaka",
    breakingEnabled: true,
    breakingLabel: "সর্বশেষ",
  });
  const [captcha, setCaptcha] = React.useState({
    provider: "TURNSTILE",
    siteKey: "",
    secretKey: "",
    enabled: true,
  });
  const [msg, setMsg] = React.useState("");
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d: { settings?: { general?: Partial<typeof general>; captcha?: Partial<typeof captcha> } }) => {
        if (d.settings?.general) setGeneral((p) => ({ ...p, ...d.settings?.general }));
        if (d.settings?.captcha) setCaptcha((p) => ({ ...p, ...d.settings?.captcha }));
      })
      .catch(() => {});
  }, []);

  const saveKey = async (key: "general" | "captcha", value: unknown) => {
    setMsg("");
    setError("");
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Failed to save settings");
    } else {
      setMsg(`Saved ${key} settings successfully.`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Site Settings</h1>
        <p className="text-sm text-[#64748B]">Branding, breaking ticker, timezone, and spam protection adapters.</p>
      </div>

      {msg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">
          {msg}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* General */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveKey("general", general);
        }}
        className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-6"
      >
        <h2 className="text-sm font-semibold text-[#0F172A]">General Branding</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Site Name (Bangla)</label>
            <input value={general.siteName} onChange={(e) => setGeneral({ ...general, siteName: e.target.value })} className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Site Name (English)</label>
            <input value={general.siteNameEn} onChange={(e) => setGeneral({ ...general, siteNameEn: e.target.value })} className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Tagline (Bangla)</label>
            <input value={general.tagline} onChange={(e) => setGeneral({ ...general, tagline: e.target.value })} className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Timezone</label>
            <input value={general.timezone} onChange={(e) => setGeneral({ ...general, timezone: e.target.value })} className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Contact Email</label>
            <input value={general.email} onChange={(e) => setGeneral({ ...general, email: e.target.value })} className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Contact Phone</label>
            <input value={general.phone} onChange={(e) => setGeneral({ ...general, phone: e.target.value })} className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-[#475569]">Office Address</label>
            <input value={general.address} onChange={(e) => setGeneral({ ...general, address: e.target.value })} className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Editor Name</label>
            <input value={general.editorName} onChange={(e) => setGeneral({ ...general, editorName: e.target.value })} className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Breaking Label (Bangla)</label>
            <input value={general.breakingLabel} onChange={(e) => setGeneral({ ...general, breakingLabel: e.target.value })} className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm" />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#475569]">Bio / Footer Description (Bangla)</label>
          <textarea
            rows={3}
            value={general.bio}
            onChange={(e) => setGeneral({ ...general, bio: e.target.value })}
            className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-[#334155]">
          <input type="checkbox" checked={general.breakingEnabled} onChange={(e) => setGeneral({ ...general, breakingEnabled: e.target.checked })} className="accent-[#DC2626]" />
          Enable Breaking News Ticker on Frontend
        </label>
        <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-5 py-2 text-xs font-semibold text-white">
          <Save className="h-3.5 w-3.5" /> Save General Settings
        </button>
      </form>

      {/* Captcha */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveKey("captcha", captcha);
        }}
        className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-6"
      >
        <h2 className="text-sm font-semibold text-[#0F172A]">Spam Protection (Captcha)</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Provider</label>
            <select value={captcha.provider} onChange={(e) => setCaptcha({ ...captcha, provider: e.target.value })} className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm">
              <option value="TURNSTILE">Cloudflare Turnstile (Default)</option>
              <option value="RECAPTCHA">Google reCAPTCHA v2/v3</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Site Key</label>
            <input value={captcha.siteKey} onChange={(e) => setCaptcha({ ...captcha, siteKey: e.target.value })} className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">Secret Key</label>
            <input type="password" value={captcha.secretKey} onChange={(e) => setCaptcha({ ...captcha, secretKey: e.target.value })} className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm" />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#475569]">Bio / Footer Description (Bangla)</label>
          <textarea
            rows={3}
            value={general.bio}
            onChange={(e) => setGeneral({ ...general, bio: e.target.value })}
            className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-[#334155]">
          <input type="checkbox" checked={captcha.enabled} onChange={(e) => setCaptcha({ ...captcha, enabled: e.target.checked })} className="accent-[#0F172A]" />
          Enable captcha check on comment submissions
        </label>
        <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-5 py-2 text-xs font-semibold text-white">
          <Save className="h-3.5 w-3.5" /> Save Captcha Config
        </button>
      </form>
    </div>
  );
}
