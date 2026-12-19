"use client";

import * as React from "react";
import Link from "next/link";
import { Plus, Search, Pencil, Trash2, Eye, ExternalLink } from "lucide-react";

interface NewsRow {
  id: string;
  title: string;
  slug: string;
  status: string;
  isBreaking: boolean;
  isLead: boolean;
  viewCount: number;
  createdAt: string;
  category: { id: string; name: string };
  reporter?: { id: string; name: string } | null;
}

export default function AdminNewsListPage() {
  const [items, setItems] = React.useState<NewsRow[]>([]);
  const [q, setQ] = React.useState("");
  const [status, setStatus] = React.useState("ALL");
  const [loading, setLoading] = React.useState(true);
  const [total, setTotal] = React.useState(0);

  const load = React.useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status !== "ALL") params.set("status", status);
    params.set("pageSize", "30");
    const res = await fetch(`/api/admin/news?${params.toString()}`);
    if (res.ok) {
      const data = (await res.json()) as { items: NewsRow[]; total: number };
      setItems(data.items);
      setTotal(data.total);
    }
    setLoading(false);
  }, [q, status]);

  React.useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Delete article "${title}"?`)) return;
    const res = await fetch(`/api/admin/news/${id}`, { method: "DELETE" });
    if (res.ok) load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">News Articles</h1>
          <p className="text-sm text-[#64748B]">{total} total articles in database</p>
        </div>
        <Link
          href="/admin/news/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E293B]"
        >
          <Plus className="h-4 w-4" />
          New Article
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search headline or slug..."
            className="w-full rounded-lg border border-[#E2E8F0] pl-9 pr-3 py-2 text-sm outline-none focus:border-[#0F172A]"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm outline-none focus:border-[#0F172A]"
        >
          <option value="ALL">All Statuses</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
          <option value="SCHEDULED">Scheduled</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Headline</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Views</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-xs text-[#64748B]">
                    Loading articles...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-xs text-[#64748B]">
                    No articles found.
                  </td>
                </tr>
              ) : (
                items.map((n) => (
                  <tr key={n.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 max-w-md">
                      <div className="font-medium text-[#0F172A] line-clamp-1">{n.title}</div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#64748B]">
                        {n.isLead && (
                          <span className="rounded bg-[#0F172A] px-1.5 py-0.5 text-[10px] text-white">
                            LEAD
                          </span>
                        )}
                        {n.isBreaking && (
                          <span className="rounded bg-[#DC2626] px-1.5 py-0.5 text-[10px] text-white">
                            BREAKING
                          </span>
                        )}
                        <span className="truncate">{n.reporter?.name || "Desk"}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#475569] whitespace-nowrap">
                      {n.category.name}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          n.status === "PUBLISHED"
                            ? "bg-emerald-50 text-emerald-700"
                            : n.status === "DRAFT"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {n.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#475569] whitespace-nowrap">
                      {n.viewCount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          href={`/admin/news/${n.id}/preview`}
                          title="Preview"
                          className="rounded p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        {n.status === "PUBLISHED" && (
                          <Link
                            href={`/news/${encodeURIComponent(n.slug)}`}
                            target="_blank"
                            title="View Live"
                            className="rounded p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        )}
                        <Link
                          href={`/admin/news/${n.id}`}
                          title="Edit"
                          className="rounded p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(n.id, n.title)}
                          title="Delete"
                          className="rounded p-1.5 text-[#64748B] hover:bg-red-50 hover:text-[#DC2626]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
