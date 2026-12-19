"use client";

import * as React from "react";
import { Plus, Trash2, Pencil } from "lucide-react";

interface Cat {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  parentId: string | null;
  parent?: { id: string; name: string } | null;
  order: number;
  showInNav: boolean;
  showOnHome: boolean;
  isActive: boolean;
  _count?: { primaryNews: number; children: number };
}

export default function AdminCategoriesPage() {
  const [items, setItems] = React.useState<Cat[]>([]);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [parentId, setParentId] = React.useState("");
  const [order, setOrder] = React.useState(0);
  const [showInNav, setShowInNav] = React.useState(true);
  const [showOnHome, setShowOnHome] = React.useState(true);
  const [error, setError] = React.useState("");

  const load = React.useCallback(async () => {
    const res = await fetch("/api/admin/categories");
    if (res.ok) {
      const data = (await res.json()) as { items: Cat[] };
      setItems(data.items);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const reset = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setDescription("");
    setParentId("");
    setOrder(0);
    setShowInNav(true);
    setShowOnHome(true);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const url = editingId
      ? `/api/admin/categories/${editingId}`
      : "/api/admin/categories";
    const method = editingId ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        slug: slug || null,
        description: description || null,
        parentId: parentId || null,
        order,
        showInNav,
        showOnHome,
        isActive: true,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Failed to save category");
      return;
    }
    reset();
    load();
  };

  const handleEdit = (c: Cat) => {
    setEditingId(c.id);
    setName(c.name);
    setSlug(c.slug);
    setDescription(c.description || "");
    setParentId(c.parentId || "");
    setOrder(c.order);
    setShowInNav(c.showInNav);
    setShowOnHome(c.showOnHome);
  };

  const handleDelete = async (id: string, catName: string) => {
    if (!window.confirm(`Delete category "${catName}"?`)) return;
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    load();
  };

  const parentOptions = items.filter((c) => !c.parentId && c.id !== editingId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Categories</h1>
        <p className="text-sm text-[#64748B]">
          Organize Bangla news sections and nested sub-categories.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="h-fit space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-4"
        >
          <h2 className="text-sm font-semibold text-[#0F172A]">
            {editingId ? "Edit Category" : "Add Category"}
          </h2>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Category Name (Bangla)"
            className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0F172A]"
          />
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="Slug (optional auto)"
            className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0F172A]"
          />
          <select
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm outline-none focus:border-[#0F172A]"
          >
            <option value="">Top-level Category</option>
            {parentOptions.map((p) => (
              <option key={p.id} value={p.id}>
                Parent: {p.name}
              </option>
            ))}
          </select>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0F172A]"
          />
          <input
            type="number"
            value={order}
            onChange={(e) => setOrder(Number(e.target.value))}
            placeholder="Sort Order"
            className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0F172A]"
          />
          <div className="space-y-1.5 text-xs text-[#334155]">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={showInNav} onChange={(e) => setShowInNav(e.target.checked)} className="accent-[#0F172A]" />
              Show in navigation bar
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={showOnHome} onChange={(e) => setShowOnHome(e.target.checked)} className="accent-[#0F172A]" />
              Show block on homepage
            </label>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E293B]"
            >
              <Plus className="h-3.5 w-3.5" />
              {editingId ? "Update" : "Create"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={reset}
                className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#475569]"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white lg:col-span-8">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Parent</th>
                <th className="px-4 py-3">Articles</th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {items.map((c) => (
                <tr key={c.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#0F172A]">{c.name}</div>
                    <div className="text-[11px] text-[#64748B]">{c.slug}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#64748B]">
                    {c.parent?.name || "—"}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#475569]">
                    {c._count?.primaryNews ?? 0}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#475569]">{c.order}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleEdit(c)}
                      className="rounded p-1.5 text-[#64748B] hover:bg-[#F1F5F9]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c.id, c.name)}
                      className="rounded p-1.5 text-[#64748B] hover:bg-red-50 hover:text-[#DC2626]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
