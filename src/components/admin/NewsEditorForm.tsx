"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, Eye } from "lucide-react";
import { TiptapEditor } from "./TiptapEditor";
import { ImageUploader } from "./ImageUploader";
import { generateSlug } from "@/lib/slug";

interface Option {
  id: string;
  name: string;
  parentId?: string | null;
}

export interface NewsFormInitial {
  id?: string;
  title: string;
  subTitle: string;
  slug: string;
  excerpt: string;
  contentHtml: string;
  featuredImage: string;
  imageCaption: string;
  status: "DRAFT" | "PUBLISHED" | "SCHEDULED" | "ARCHIVED";
  isBreaking: boolean;
  isLead: boolean;
  isFeatured: boolean;
  categoryId: string;
  subCategoryId: string;
  reporterId: string;
  metaTitle: string;
  metaDescription: string;
  tags: string;
}

export function NewsEditorForm({
  initial,
  categories,
  reporters,
}: {
  initial: NewsFormInitial;
  categories: Option[];
  reporters: Option[];
}) {
  const router = useRouter();
  const [form, setForm] = React.useState<NewsFormInitial>({
    ...initial,
    metaTitle: initial.metaTitle || initial.title,
    metaDescription: initial.metaDescription || initial.excerpt,
  });
  const [metaTitleTouched, setMetaTitleTouched] = React.useState(
    Boolean(initial.metaTitle && initial.metaTitle !== initial.title)
  );
  const [metaDescTouched, setMetaDescTouched] = React.useState(
    Boolean(initial.metaDescription && initial.metaDescription !== initial.excerpt)
  );
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState("");
  const [msg, setMsg] = React.useState("");

  const isEdit = Boolean(initial.id);
  const parentCats = categories.filter((c) => !c.parentId);
  const subCats = categories.filter((c) => c.parentId === form.categoryId);

  const update = <K extends keyof NewsFormInitial>(key: K, val: NewsFormInitial[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMsg("");
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        subTitle: form.subTitle || null,
        slug: form.slug || generateSlug(form.title),
        excerpt: form.excerpt || null,
        contentHtml: form.contentHtml,
        featuredImage: form.featuredImage || null,
        imageCaption: form.imageCaption || null,
        status: form.status,
        isBreaking: form.isBreaking,
        isLead: form.isLead,
        isFeatured: form.isFeatured,
        categoryId: form.categoryId,
        subCategoryId: form.subCategoryId || null,
        reporterId: form.reporterId || null,
        metaTitle: form.metaTitle || form.title || null,
        metaDescription: form.metaDescription || form.excerpt || null,
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      };

      const url = isEdit ? `/api/admin/news/${initial.id}` : "/api/admin/news";
      const method = isEdit ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { item?: { id: string }; error?: string };
      if (!res.ok) {
        setError(data.error || "Failed to save article");
      } else {
        setMsg(isEdit ? "Article updated successfully." : "Article created successfully.");
        if (!isEdit && data.item?.id) {
          router.push(`/admin/news/${data.item.id}`);
        } else {
          router.refresh();
        }
      }
    } catch {
      setError("Network error while saving");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/news"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#475569] hover:text-[#0F172A]"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-[#0F172A]">
              {isEdit ? "Edit News Article" : "Create News Article"}
            </h1>
            <p className="text-xs text-[#64748B]">
              Write content in Bangla with auto-generated Unicode slug support.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isEdit && initial.id && (
            <Link
              href={`/admin/news/${initial.id}/preview`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview
            </Link>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E293B] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Save Article"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}
      {msg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#475569]">
                Headline (Bangla) *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    title: val,
                    slug: !isEdit ? generateSlug(val) : prev.slug,
                    metaTitle: !metaTitleTouched ? val : prev.metaTitle,
                  }));
                }}
                placeholder="সংবাদের শিরোনাম লিখুন..."
                className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm outline-none focus:border-[#0F172A]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  Sub-headline
                </label>
                <input
                  type="text"
                  value={form.subTitle}
                  onChange={(e) => update("subTitle", e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0F172A]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  Unicode Slug
                </label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => update("slug", e.target.value)}
                  placeholder="auto-generated-from-title"
                  className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0F172A]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#475569]">
                Summary / Excerpt
              </label>
              <textarea
                rows={2}
                value={form.excerpt}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    excerpt: val,
                    metaDescription: !metaDescTouched ? val : prev.metaDescription,
                  }));
                }}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0F172A]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#475569]">
                Article Body *
              </label>
              <TiptapEditor
                value={form.contentHtml}
                onChange={(html) => update("contentHtml", html)}
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4">
            <h2 className="text-sm font-semibold text-[#0F172A]">SEO Metadata</h2>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#475569]">
                Meta Title
              </label>
              <input
                type="text"
                value={form.metaTitle}
                onChange={(e) => {
                  const val = e.target.value;
                  setMetaTitleTouched(val.length > 0);
                  update("metaTitle", val);
                }}
                placeholder="Auto-filled from headline"
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0F172A]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#475569]">
                Meta Description
              </label>
              <textarea
                rows={2}
                value={form.metaDescription}
                onChange={(e) => {
                  const val = e.target.value;
                  setMetaDescTouched(val.length > 0);
                  update("metaDescription", val);
                }}
                placeholder="Auto-filled from summary"
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0F172A]"
              />
            </div>
          </div>
        </div>

        <aside className="space-y-5 lg:col-span-4">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4">
            <h2 className="text-sm font-semibold text-[#0F172A]">Publishing</h2>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#475569]">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  update("status", e.target.value as NewsFormInitial["status"])
                }
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm outline-none focus:border-[#0F172A]"
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="SCHEDULED">Scheduled</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>

            <div className="space-y-2 pt-1">
              <label className="flex items-center gap-2 text-sm text-[#334155]">
                <input
                  type="checkbox"
                  checked={form.isLead}
                  onChange={(e) => update("isLead", e.target.checked)}
                  className="accent-[#DC2626]"
                />
                Lead Story (Homepage Hero)
              </label>
              <label className="flex items-center gap-2 text-sm text-[#334155]">
                <input
                  type="checkbox"
                  checked={form.isBreaking}
                  onChange={(e) => update("isBreaking", e.target.checked)}
                  className="accent-[#DC2626]"
                />
                Breaking News Ticker
              </label>
              <label className="flex items-center gap-2 text-sm text-[#334155]">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => update("isFeatured", e.target.checked)}
                  className="accent-[#DC2626]"
                />
                Featured Story
              </label>
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4">
            <h2 className="text-sm font-semibold text-[#0F172A]">Classification</h2>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#475569]">
                Category *
              </label>
              <select
                required
                value={form.categoryId}
                onChange={(e) => {
                  update("categoryId", e.target.value);
                  update("subCategoryId", "");
                }}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm outline-none focus:border-[#0F172A]"
              >
                <option value="">Select category</option>
                {parentCats.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {subCats.length > 0 && (
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  Sub-category
                </label>
                <select
                  value={form.subCategoryId}
                  onChange={(e) => update("subCategoryId", e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm outline-none focus:border-[#0F172A]"
                >
                  <option value="">None</option>
                  {subCats.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-[#475569]">
                Reporter
              </label>
              <select
                value={form.reporterId}
                onChange={(e) => update("reporterId", e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm outline-none focus:border-[#0F172A]"
              >
                <option value="">Desk / Unassigned</option>
                {reporters.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#475569]">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={form.tags}
                onChange={(e) => update("tags", e.target.value)}
                placeholder="ঢাকা, বাংলাদেশ, অর্থনীতি"
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0F172A]"
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[#0F172A]">Featured Image</h2>
            <ImageUploader
              value={form.featuredImage}
              onChange={(url) => update("featuredImage", url)}
              watermark
            />
            <div>
              <label className="mb-1 block text-xs font-medium text-[#475569]">
                Image Caption
              </label>
              <input
                type="text"
                value={form.imageCaption}
                onChange={(e) => update("imageCaption", e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs outline-none focus:border-[#0F172A]"
              />
            </div>
          </div>
        </aside>
      </div>
    </form>
  );
}
