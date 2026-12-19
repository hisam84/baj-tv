"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";

interface MenuItemRow {
  id: string;
  location: "HEADER" | "FOOTER";
  label: string;
  href: string;
  order: number;
  isActive: boolean;
}

export default function AdminMenusPage() {
  const [items, setItems] = React.useState<MenuItemRow[]>([]);
  const [location, setLocation] = React.useState<"HEADER" | "FOOTER">("HEADER");
  const [label, setLabel] = React.useState("");
  const [href, setHref] = React.useState("/");
  const [order, setOrder] = React.useState(0);

  const load = React.useCallback(async () => {
    const res = await fetch("/api/admin/menus");
    if (res.ok) {
      const data = (await res.json()) as { items: MenuItemRow[] };
      setItems(data.items);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/menus", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ location, label, href, order, isActive: true }),
    });
    if (res.ok) {
      setLabel("");
      setHref("/");
      load();
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Remove menu item?")) return;
    await fetch(`/api/admin/menus/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Menus</h1>
        <p className="text-sm text-[#64748B]">Manage public header and footer navigation links.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-5">
        <select value={location} onChange={(e) => setLocation(e.target.value as "HEADER" | "FOOTER")} className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm">
          <option value="HEADER">Header</option>
          <option value="FOOTER">Footer</option>
        </select>
        <input required value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Label (Bangla)" className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm" />
        <input required value={href} onChange={(e) => setHref(e.target.value)} placeholder="/category/..." className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm" />
        <input type="number" value={order} onChange={(e) => setOrder(Number(e.target.value))} placeholder="Order" className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm" />
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white">
          <Plus className="h-3.5 w-3.5" /> Add Link
        </button>
      </form>

      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase text-[#64748B]">
            <tr>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Label</th>
              <th className="px-4 py-3">Href</th>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {items.map((m) => (
              <tr key={m.id} className="hover:bg-[#F8FAFC]">
                <td className="px-4 py-3 text-xs font-medium text-[#475569]">{m.location}</td>
                <td className="px-4 py-3 font-medium text-[#0F172A]">{m.label}</td>
                <td className="px-4 py-3 text-xs text-[#64748B]">{m.href}</td>
                <td className="px-4 py-3 text-xs text-[#475569]">{m.order}</td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => handleDelete(m.id)} className="rounded p-1.5 text-[#64748B] hover:bg-red-50 hover:text-[#DC2626]">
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
