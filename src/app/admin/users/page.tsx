"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";

interface Role {
  id: string;
  name: string;
  label: string;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  role: Role;
  _count?: { news: number };
}

export default function AdminUsersPage() {
  const [users, setUsers] = React.useState<UserRow[]>([]);
  const [roles, setRoles] = React.useState<Role[]>([]);
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [roleId, setRoleId] = React.useState("");
  const [error, setError] = React.useState("");

  const load = React.useCallback(async () => {
    const res = await fetch("/api/admin/users");
    if (res.ok) {
      const data = (await res.json()) as { items: UserRow[]; roles: Role[] };
      setUsers(data.items);
      setRoles(data.roles);
      if (!roleId && data.roles[0]) setRoleId(data.roles[0].id);
    } else {
      setError("Super Admin permission required to manage users.");
    }
  }, [roleId]);

  React.useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, roleId, isActive: true }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Failed to create user");
      return;
    }
    setName("");
    setEmail("");
    setPassword("");
    load();
  };

  const handleDelete = async (id: string, uEmail: string) => {
    if (!window.confirm(`Delete user "${uEmail}"?`)) return;
    const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Users & Roles</h1>
        <p className="text-sm text-[#64748B]">Manage editorial accounts and RBAC permissions.</p>
      </div>
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="h-fit space-y-3.5 rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-4">
          <h2 className="text-sm font-semibold text-[#0F172A]">Create Admin User</h2>
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0F172A]" />
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0F172A]" />
          <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 6 chars)" className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#0F172A]" />
          <select value={roleId} onChange={(e) => setRoleId(e.target.value)} className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm outline-none focus:border-[#0F172A]">
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
          <button type="submit" className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white">
            <Plus className="h-3.5 w-3.5" />
            Create User
          </button>
        </form>

        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white lg:col-span-8">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase text-[#64748B]">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Articles</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#0F172A]">{u.name}</div>
                    <div className="text-xs text-[#64748B]">{u.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[11px] font-medium text-[#334155]">
                      {u.role.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#475569]">{u._count?.news ?? 0}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(u.id, u.email)}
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
