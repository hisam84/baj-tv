import { Download } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatEnglishDateTime } from "@/lib/bangla-date";

export const dynamic = "force-dynamic";

export default async function AdminSecurityPage() {
  const [logins, activities] = await Promise.all([
    prisma.loginHistory.findMany({
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
    prisma.activityLog.findMany({
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Security & Backup</h1>
          <p className="text-sm text-[#64748B]">
            Audit login history, admin activity logs, and export database JSON backup.
          </p>
        </div>
        <a
          href="/api/admin/backup"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E293B]"
        >
          <Download className="h-3.5 w-3.5" />
          Download JSON Backup
        </a>
      </div>

      {/* Login History */}
      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        <div className="border-b border-[#E2E8F0] px-5 py-4">
          <h2 className="text-sm font-semibold text-[#0F172A]">Login History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">IP Address</th>
                <th className="px-4 py-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {logins.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-xs text-[#64748B]">
                    No login events recorded yet.
                  </td>
                </tr>
              ) : (
                logins.map((l) => (
                  <tr key={l.id}>
                    <td className="px-4 py-3 text-xs font-medium text-[#0F172A]">{l.email}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          l.status === "SUCCESS"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {l.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#64748B]">{l.ipAddress || "—"}</td>
                    <td className="px-4 py-3 text-xs text-[#64748B]">
                      {formatEnglishDateTime(l.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Activity Logs */}
      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        <div className="border-b border-[#E2E8F0] px-5 py-4">
          <h2 className="text-sm font-semibold text-[#0F172A]">Activity Log</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">Details</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {activities.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-xs text-[#64748B]">
                    No activity logs recorded yet.
                  </td>
                </tr>
              ) : (
                activities.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-3 text-xs font-semibold text-[#0F172A]">{a.action}</td>
                    <td className="px-4 py-3 text-xs text-[#475569]">{a.entityType}</td>
                    <td className="px-4 py-3 text-xs text-[#64748B]">{a.details || "—"}</td>
                    <td className="px-4 py-3 text-xs text-[#475569]">{a.user?.email || "—"}</td>
                    <td className="px-4 py-3 text-xs text-[#64748B]">
                      {formatEnglishDateTime(a.createdAt)}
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
