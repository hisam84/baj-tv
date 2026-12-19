import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const [
    topNews,
    categories,
    reporters,
    commentsByStatus,
    newsByStatus,
  ] = await Promise.all([
    prisma.news.findMany({
      where: { status: "PUBLISHED" },
      include: { category: { select: { name: true } } },
      orderBy: { viewCount: "desc" },
      take: 10,
    }),
    prisma.category.findMany({
      where: { parentId: null },
      include: { _count: { select: { primaryNews: true } } },
      orderBy: { order: "asc" },
    }),
    prisma.reporter.findMany({
      include: { _count: { select: { news: true } } },
    }),
    prisma.comment.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    prisma.news.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
  ]);

  const maxCat = Math.max(1, ...categories.map((c) => c._count.primaryNews));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Editorial Reports</h1>
        <p className="text-sm text-[#64748B]">
          View-only on-screen analytics across articles, categories, reporters, and comments.
        </p>
      </div>

      {/* Status summaries */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <h2 className="text-sm font-semibold text-[#0F172A]">Articles by Status</h2>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {newsByStatus.map((row) => (
              <div key={row.status} className="rounded-lg bg-[#F8FAFC] p-3 border border-[#E2E8F0]">
                <div className="text-xs text-[#64748B]">{row.status}</div>
                <div className="mt-0.5 text-xl font-bold text-[#0F172A]">{row._count._all}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <h2 className="text-sm font-semibold text-[#0F172A]">Comments by Status</h2>
          <div className="mt-3 grid grid-cols-3 gap-3">
            {commentsByStatus.length === 0 ? (
              <p className="col-span-3 text-xs text-[#64748B]">No comments recorded yet.</p>
            ) : (
              commentsByStatus.map((row) => (
                <div key={row.status} className="rounded-lg bg-[#F8FAFC] p-3 border border-[#E2E8F0]">
                  <div className="text-xs text-[#64748B]">{row.status}</div>
                  <div className="mt-0.5 text-xl font-bold text-[#0F172A]">{row._count._all}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Category Distribution */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold text-[#0F172A]">Articles per Category</h2>
        <div className="space-y-3">
          {categories.map((c) => {
            const pct = Math.round((c._count.primaryNews / maxCat) * 100);
            return (
              <div key={c.id} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[#0F172A]">{c.name}</span>
                  <span className="text-[#64748B]">{c._count.primaryNews} articles</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                  <div
                    className="h-full rounded-full bg-[#0F172A]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Most Viewed News */}
      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        <div className="border-b border-[#E2E8F0] px-5 py-4">
          <h2 className="text-sm font-semibold text-[#0F172A]">Top 10 Most Viewed Articles</h2>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase text-[#64748B]">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Headline</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-right">Views</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {topNews.map((n, idx) => (
              <tr key={n.id}>
                <td className="px-4 py-3 text-xs text-[#64748B]">{idx + 1}</td>
                <td className="px-4 py-3 font-medium text-[#0F172A]">{n.title}</td>
                <td className="px-4 py-3 text-xs text-[#64748B]">{n.category.name}</td>
                <td className="px-4 py-3 text-right text-xs font-semibold text-[#0F172A]">
                  {n.viewCount.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Reporter Output */}
      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        <div className="border-b border-[#E2E8F0] px-5 py-4">
          <h2 className="text-sm font-semibold text-[#0F172A]">Reporter Output</h2>
        </div>
        <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 lg:grid-cols-4">
          {reporters.map((r) => (
            <div key={r.id} className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <div className="font-medium text-sm text-[#0F172A]">{r.name}</div>
              <div className="text-xs text-[#64748B]">{r.designation || "Reporter"}</div>
              <div className="mt-2 text-lg font-bold text-[#DC2626]">{r._count.news}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
