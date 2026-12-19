import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Mail } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { decodeSlug } from "@/lib/slug";
import { toBanglaDigits } from "@/lib/bangla-date";
import { NewsCard } from "@/components/frontend/NewsCard";

export const dynamic = "force-dynamic";

export default async function ReporterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const decoded = decodeSlug(slug);

  const reporter = await prisma.reporter.findUnique({
    where: { slug: decoded },
    include: {
      news: {
        where: { status: "PUBLISHED" },
        include: { category: { select: { name: true, slug: true } } },
        orderBy: { publishedAt: "desc" },
        take: 24,
      },
    },
  });

  if (!reporter) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <nav className="mb-4 flex items-center gap-1.5 text-sm text-[#64748B] dark:text-[#94A3B8]">
        <Link href="/" className="hover:text-[#DC2626]">
          হোম
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span>প্রতিবেদক</span>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-[#0F172A] dark:text-white">
          {reporter.name}
        </span>
      </nav>

      <div className="mb-8 flex flex-col items-start gap-5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 sm:flex-row sm:items-center dark:border-[#1E293B] dark:bg-[#111827]">
        {reporter.avatarUrl ? (
          <img
            src={reporter.avatarUrl}
            alt={reporter.name}
            className="h-20 w-20 rounded-full object-cover border-2 border-[#DC2626]"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#DC2626] bg-[#0F172A] text-2xl font-bold text-white">
            {reporter.name.charAt(0)}
          </div>
        )}
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">
            {reporter.name}
          </h1>
          {reporter.designation && (
            <p className="text-sm font-medium text-[#DC2626]">
              {reporter.designation}
            </p>
          )}
          {reporter.bio && (
            <p className="mt-2 max-w-2xl text-sm text-[#64748B] dark:text-[#94A3B8]">
              {reporter.bio}
            </p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#64748B] dark:text-[#94A3B8]">
            <span>মোট সংবাদ: {toBanglaDigits(reporter.news.length)}টি</span>
            {reporter.email && (
              <span className="inline-flex items-center gap-1 font-en">
                <Mail className="h-3.5 w-3.5" />
                {reporter.email}
              </span>
            )}
          </div>
        </div>
      </div>

      <h2 className="mb-4 border-b-2 border-[#0F172A] pb-2 text-xl font-bold text-[#0F172A] dark:border-[#334155] dark:text-white">
        প্রকাশিত প্রতিবেদনসমূহ
      </h2>

      {reporter.news.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E2E8F0] p-12 text-center text-[#64748B]">
          কোনো প্রকাশিত সংবাদ পাওয়া যায়নি।
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {reporter.news.map((article) => (
            <NewsCard key={article.id} article={article} variant="vertical" />
          ))}
        </div>
      )}
    </div>
  );
}
