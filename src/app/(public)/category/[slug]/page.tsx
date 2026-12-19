import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { decodeSlug } from "@/lib/slug";
import { NewsCard } from "@/components/frontend/NewsCard";
import { LatestPopularTabs } from "@/components/frontend/LatestPopularTabs";
import { AdSlotBanner } from "@/components/frontend/AdSlotBanner";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const decoded = decodeSlug(slug);

  const category = await prisma.category.findUnique({
    where: { slug: decoded },
    include: {
      children: { where: { isActive: true }, orderBy: { order: "asc" } },
    },
  });

  if (!category) notFound();

  const [articles, latestNews, popularNews] = await Promise.all([
    prisma.news.findMany({
      where: {
        status: "PUBLISHED",
        OR: [{ categoryId: category.id }, { subCategoryId: category.id }],
      },
      include: { category: { select: { name: true, slug: true } } },
      orderBy: { publishedAt: "desc" },
      take: 24,
    }),
    prisma.news.findMany({
      where: { status: "PUBLISHED" },
      include: { category: { select: { name: true, slug: true } } },
      orderBy: { publishedAt: "desc" },
      take: 6,
    }),
    prisma.news.findMany({
      where: { status: "PUBLISHED" },
      include: { category: { select: { name: true, slug: true } } },
      orderBy: { viewCount: "desc" },
      take: 6,
    }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <nav className="mb-4 flex items-center gap-1.5 text-sm text-[#64748B] dark:text-[#94A3B8]">
        <Link href="/" className="hover:text-[#DC2626]">
          হোম
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-[#0F172A] dark:text-white">
          {category.name}
        </span>
      </nav>

      <div className="mb-6 border-b-2 border-[#0F172A] pb-3 dark:border-[#334155]">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[#0F172A] sm:text-3xl dark:text-white">
          <span className="h-6 w-1.5 rounded-full bg-[#DC2626]" />
          {category.name}
        </h1>
        {category.description && (
          <p className="mt-1.5 text-sm text-[#64748B] dark:text-[#94A3B8]">
            {category.description}
          </p>
        )}
        {category.children.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {category.children.map((sub) => (
              <Link
                key={sub.id}
                href={`/category/${encodeURIComponent(category.slug)}/${encodeURIComponent(sub.slug)}`}
                className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-1 text-xs font-medium text-[#0F172A] transition hover:border-[#DC2626] hover:text-[#DC2626] dark:border-[#1E293B] dark:bg-[#111827] dark:text-[#E2E8F0]"
              >
                {sub.name}
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {articles.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E2E8F0] p-12 text-center text-[#64748B]">
              এই বিভাগে এখনো কোনো সংবাদ প্রকাশিত হয়নি।
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {articles.map((article) => (
                <NewsCard key={article.id} article={article} variant="vertical" />
              ))}
            </div>
          )}
        </div>
        <aside className="space-y-6 lg:col-span-4">
          <LatestPopularTabs latest={latestNews} popular={popularNews} />
          <AdSlotBanner position="SIDEBAR_TOP" />
        </aside>
      </div>
    </div>
  );
}
