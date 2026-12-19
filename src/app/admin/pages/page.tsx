"use client";

import * as React from "react";
import { Plus, Trash2, Pencil } from "lucide-react";
import { TiptapEditor } from "@/components/admin/TiptapEditor";

interface PageRow {
  id: string;
  title: string;
  slug: string;
  contentHtml: string;
  isPublished: boolean;
}

export default function AdminStaticPagesPage() {
  const [items, setItems] = React.useState<PageRow[]>([]);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [title, setTitle] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [contentHtml, setContentHtml] = React.useState("<p></p>");
  const [isPublished, setIsPublished] = React.useState(true);

  const load = React.useCallback(async () => {
    const res = await fetch("/api/admin/pages");
    if (res.ok) {
      const data = (await res.json()) as { items: PageRow[] };
      setItems(data.items);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const reset = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setContentHtml("<p></p>");
    setIsPublished(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingId ? `/api/admin/pages/${editingId}` : "/api/admin/pages";
    const res = await fetch(url, {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, slug: slug || null, contentHtml, isPublished }),
    });
    if (res.ok) {
      reset();
      load();
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this page?")) return;
    await fetch(`/api/admin/pages/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Static & Custom Pages</h1>
        <p className="text-sm text-[#64748B]">Manage About, Contact, Privacy Policy, and Terms pages.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Page Title (Bangla)" className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none" />
          <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="Slug (optional auto)" className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none" />
        </div>
        <TiptapEditor value={contentHtml} onChange={setContentHtml} />
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm text-[#334155]">
            <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} className="accent-[#0F172A]" />
            Published
          </label>
          <div className="flex gap-2">
            {editingId && (
              <button type="button" onClick={reset} className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs">
                Cancel
              </button>
            )}
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white">
              <Plus className="h-3.5 w-3.5" /> {editingId ? "Update Page" : "Create Page"}
            </button>
          </div>
        </div>
      </form>

      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase text-[#64748B]">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {items.map((p) => (
              <tr key={p.id} className="hover:bg-[#F8FAFC]">
                <td className="px-4 py-3 font-medium text-[#0F172A]">{p.title}</td>
                <td className="px-4 py-3 text-xs text-[#64748B]">/page/{p.slug}</td>
                <td className="px-4 py-3 text-xs">
                  <span className={`rounded-full px-2 py-0.5 ${p.isPublished ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                    {p.isPublished ? "Published" : "Draft"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(p.id);
                      setTitle(p.title);
                      setSlug(p.slug);
                      setContentHtml(p.contentHtml);
                      setIsPublished(p.isPublished);
                    }}
                    className="rounded p-1.5 text-[#64748B] hover:bg-[#F1F5F9]"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => handleDelete(p.id)} className="rounded p-1.5 text-[#64748B] hover:bg-red-50 hover:text-[#DC2626]">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
