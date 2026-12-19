import Link from "next/link";
import {
  Newspaper,
  Eye,
  MessageSquare,
  FolderTree,
  Plus,
  ArrowRight,
  Clock,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatEnglishDateTime } from "@/lib/bangla-date";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [
    totalNews,
    publishedNews,
    draftNews,
    pendingComments,
    categoriesCount,
    viewsAgg,
    recentNews,
    recentLogs,
  ] = await Promise.all([
    prisma.news.count(),
    prisma.news.count({ where: { status: "PUBLISHED" } }),
    prisma.news.count({ where: { status: "DRAFT" } }),
    prisma.comment.count({ where: { status: "PENDING" } }),
    prisma.category.count(),
    prisma.news.aggregate({ _sum: { viewCount: true } }),
    prisma.news.findMany({
      include: { category: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.activityLog.findMany({
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  const stats = [
    {
      label: "Total Articles",
      value: totalNews,
      sub: `${publishedNews} published · ${draftNews} draft`,
      icon: Newspaper,
    },
    {
      label: "Total Views",
      value: (viewsAgg._sum.viewCount ?? 0).toLocaleString(),
      sub: "Across all published news",
      icon: Eye,
    },
    {
      label: "Pending Comments",
      value: pendingComments,
      sub: "Awaiting moderation",
      icon: MessageSquare,
    },
    {
      label: "Categories",
      value: categoriesCount,
      sub: "Parent & sub-categories",
      icon: FolderTree,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Dashboard</h1>
          <p className="text-sm text-[#64748B]">
            Overview of Baj TV editorial activity and content performance.
          </p>
        </div>
        <Link
          href="/admin/news/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1E293B]"
        >
          <Plus className="h-4 w-4" />
          New Article
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="rounded-xl border border-[#E2E8F0] bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#64748B]">{s.label}</span>
                <Icon className="h-4 w-4 text-[#94A3B8]" />
              </div>
              <div className="mt-2 text-2xl font-bold text-[#0F172A]">{s.value}</div>
              <div className="mt-1 text-xs text-[#64748B]">{s.sub}</div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Articles */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white lg:col-span-8">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
            <h2 className="text-sm font-semibold text-[#0F172A]">Recent Articles</h2>
            <Link
              href="/admin/news"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#DC2626] hover:underline"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {recentNews.map((n) => (
              <div
                key={n.id}
                className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-[#F8FAFC]"
              >
                <div className="min-w-0">
                  <Link
                    href={`/admin/news/${n.id}`}
                    className="block truncate text-sm font-medium text-[#0F172A] hover:text-[#DC2626]"
                  >
                    {n.title}
                  </Link>
                  <div className="mt-0.5 text-xs text-[#64748B]">
                    {n.category.name} · {n.viewCount} views
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    n.status === "PUBLISHED"
                      ? "bg-emerald-50 text-emerald-700"
                      : n.status === "DRAFT"
                      ? "bg-amber-50 text-amber-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {n.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white lg:col-span-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
            <h2 className="text-sm font-semibold text-[#0F172A]">Activity Log</h2>
            <Link
              href="/admin/security"
              className="text-xs font-medium text-[#64748B] hover:text-[#0F172A]"
            >
              More
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {recentLogs.length === 0 ? (
              <p className="px-5 py-8 text-center text-xs text-[#64748B]">
                No recent activity yet.
              </p>
            ) : (
              recentLogs.map((log) => (
                <div key={log.id} className="px-5 py-3">
                  <div className="text-xs font-medium text-[#0F172A]">
                    {log.action} · {log.entityType}
                  </div>
                  <div className="mt-0.5 line-clamp-2 text-xs text-[#64748B]">
                    {log.details}
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-[11px] text-[#94A3B8]">
                    <Clock className="h-3 w-3" />
                    {formatEnglishDateTime(log.createdAt)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
