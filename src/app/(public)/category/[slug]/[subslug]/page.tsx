import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { decodeSlug } from "@/lib/slug";
import { NewsCard } from "@/components/frontend/NewsCard";
import { LatestPopularTabs } from "@/components/frontend/LatestPopularTabs";

export const dynamic = "force-dynamic";

export default async function SubCategoryPage({
  params,
}: {
  params: Promise<{ slug: string; subslug: string }>;
}) {
  const { slug, subslug } = await params;
  const decodedParent = decodeSlug(slug);
  const decodedSub = decodeSlug(subslug);

  const [parent, sub] = await Promise.all([
    prisma.category.findUnique({ where: { slug: decodedParent } }),
    prisma.category.findUnique({ where: { slug: decodedSub } }),
  ]);

  if (!parent || !sub) notFound();

  const [articles, latestNews, popularNews] = await Promise.all([
    prisma.news.findMany({
      where: {
        status: "PUBLISHED",
        OR: [{ subCategoryId: sub.id }, { categoryId: sub.id }],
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
        <Link
          href={`/category/${encodeURIComponent(parent.slug)}`}
          className="hover:text-[#DC2626]"
        >
          {parent.name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-[#0F172A] dark:text-white">{sub.name}</span>
      </nav>

      <h1 className="mb-6 flex items-center gap-2 border-b-2 border-[#0F172A] pb-3 text-2xl font-bold text-[#0F172A] sm:text-3xl dark:border-[#334155] dark:text-white">
        <span className="h-6 w-1.5 rounded-full bg-[#DC2626]" />
        {parent.name} — {sub.name}
      </h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {articles.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E2E8F0] p-12 text-center text-[#64748B]">
              এই উপ-বিভাগে এখনো কোনো সংবাদ প্রকাশিত হয়নি।
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {articles.map((article) => (
                <NewsCard key={article.id} article={article} variant="vertical" />
              ))}
            </div>
          )}
        </div>
        <aside className="lg:col-span-4">
          <LatestPopularTabs latest={latestNews} popular={popularNews} />
        </aside>
      </div>
    </div>
  );
}
