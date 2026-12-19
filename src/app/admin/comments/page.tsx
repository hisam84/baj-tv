"use client";

import * as React from "react";
import { Check, Ban, Trash2 } from "lucide-react";

interface CommentRow {
  id: string;
  authorName: string;
  authorEmail: string;
  content: string;
  status: string;
  createdAt: string;
  news: { id: string; title: string; slug: string };
}

export default function AdminCommentsPage() {
  const [items, setItems] = React.useState<CommentRow[]>([]);
  const [filter, setFilter] = React.useState("ALL");

  const load = React.useCallback(async () => {
    const qs = filter === "ALL" ? "" : `?status=${filter}`;
    const res = await fetch(`/api/admin/comments${qs}`);
    if (res.ok) {
      const data = (await res.json()) as { items: CommentRow[] };
      setItems(data.items);
    }
  }, [filter]);

  React.useEffect(() => {
    load();
  }, [load]);

  const setStatus = async (id: string, status: string) => {
    await fetch(`/api/admin/comments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete comment permanently?")) return;
    await fetch(`/api/admin/comments/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Comment Moderation</h1>
        <p className="text-sm text-[#64748B]">Approve, mark as spam, or remove reader comments.</p>
      </div>

      <div className="flex gap-2">
        {["ALL", "PENDING", "APPROVED", "SPAM"].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
              filter === s
                ? "bg-[#0F172A] text-white"
                : "border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
            No comments found for this filter.
          </div>
        ) : (
          items.map((c) => (
            <div key={c.id} className="rounded-xl border border-[#E2E8F0] bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="font-semibold text-sm text-[#0F172A]">{c.authorName}</span>
                  <span className="ml-2 text-xs text-[#64748B]">{c.authorEmail}</span>
                  <div className="mt-0.5 text-xs text-[#64748B]">
                    On: <span className="text-[#334155] font-medium">{c.news.title}</span>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    c.status === "APPROVED"
                      ? "bg-emerald-50 text-emerald-700"
                      : c.status === "PENDING"
                      ? "bg-amber-50 text-amber-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {c.status}
                </span>
              </div>
              <p className="mt-2.5 text-sm text-[#334155]">{c.content}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {c.status !== "APPROVED" && (
                  <button type="button" onClick={() => setStatus(c.id, "APPROVED")} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-medium text-white">
                    <Check className="h-3.5 w-3.5" /> Approve
                  </button>
                )}
                {c.status !== "SPAM" && (
                  <button type="button" onClick={() => setStatus(c.id, "SPAM")} className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-3 py-1 text-xs font-medium text-[#475569] hover:bg-amber-50">
                    <Ban className="h-3.5 w-3.5" /> Spam
                  </button>
                )}
                <button type="button" onClick={() => handleDelete(c.id)} className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-3 py-1 text-xs font-medium text-[#DC2626] hover:bg-red-50">
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
