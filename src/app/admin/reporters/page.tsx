"use client";

import * as React from "react";
import { Plus, Trash2, Pencil } from "lucide-react";
import { ImageUploader } from "@/components/admin/ImageUploader";

interface Reporter {
  id: string;
  name: string;
  slug: string;
  designation: string | null;
  bio: string | null;
  avatarUrl: string | null;
  email: string | null;
  phone: string | null;
  _count?: { news: number };
}

export default function AdminReportersPage() {
  const [items, setItems] = React.useState<Reporter[]>([]);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [name, setName] = React.useState("");
  const [designation, setDesignation] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [bio, setBio] = React.useState("");
  const [avatarUrl, setAvatarUrl] = React.useState("");
  const [error, setError] = React.useState("");

  const load = React.useCallback(async () => {
    const res = await fetch("/api/admin/reporters");
    if (res.ok) {
      const data = (await res.json()) as { items: Reporter[] };
      setItems(data.items);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const reset = () => {
    setEditingId(null);
    setName("");
    setDesignation("");
    setEmail("");
    setPhone("");
    setBio("");
    setAvatarUrl("");
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const url = editingId ? `/api/admin/reporters/${editingId}` : "/api/admin/reporters";
    const res = await fetch(url, {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        designation: designation || null,
        email: email || null,
        phone: phone || null,
        bio: bio || null,
        avatarUrl: avatarUrl || null,
        isActive: true,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Failed to save reporter");
      return;
    }
    reset();
    load();
  };

  const handleDelete = async (id: string, rName: string) => {
    if (!window.confirm(`Delete reporter "${rName}"?`)) return;
    await fetch(`/api/admin/reporters/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Reporters</h1>
        <p className="text-sm text-[#64748B]">Manage correspondents and byline profiles.</p>
      </div>
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="h-fit space-y-3.5 rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-4"
        >
          <h2 className="text-sm font-semibold text-[#0F172A]">
            {editingId ? "Edit Reporter" : "Add Reporter"}
          </h2>
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Reporter Name" className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0F172A]" />
          <input value={designation} onChange={(e) => setDesignation(e.target.value)} placeholder="Designation" className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0F172A]" />
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0F172A]" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0F172A]" />
          <textarea rows={2} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Short Bio" className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0F172A]" />
          <ImageUploader value={avatarUrl} onChange={setAvatarUrl} label="Avatar Photo" />
          <div className="flex gap-2">
            <button type="submit" className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white">
              <Plus className="h-3.5 w-3.5" />
              {editingId ? "Update" : "Add"}
            </button>
            {editingId && (
              <button type="button" onClick={reset} className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs">
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8 h-fit">
          {items.map((r) => (
            <div key={r.id} className="flex items-start gap-3.5 rounded-xl border border-[#E2E8F0] bg-white p-4">
              {r.avatarUrl ? (
                <img
                  src={r.avatarUrl}
                  alt={r.name}
                  className="h-12 w-12 rounded-full object-cover border border-[#E2E8F0]"
                />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#0F172A] text-sm font-bold text-white">
                  {r.name.charAt(0)}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-[#0F172A]">{r.name}</div>
                <div className="text-xs text-[#DC2626]">{r.designation || "Reporter"}</div>
                <div className="mt-1 text-[11px] text-[#64748B]">
                  {r._count?.news ?? 0} articles · {r.email || "No email"}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(r.id);
                    setName(r.name);
                    setDesignation(r.designation || "");
                    setEmail(r.email || "");
                    setPhone(r.phone || "");
                    setBio(r.bio || "");
                    setAvatarUrl(r.avatarUrl || "");
                  }}
                  className="rounded p-1.5 text-[#64748B] hover:bg-[#F1F5F9]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(r.id, r.name)}
                  className="rounded p-1.5 text-[#64748B] hover:bg-red-50 hover:text-[#DC2626]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
