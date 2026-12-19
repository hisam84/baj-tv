import { Search as SearchIcon } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { toBanglaDigits } from "@/lib/bangla-date";
import { NewsCard } from "@/components/frontend/NewsCard";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q = "", category = "" } = await searchParams;
  const query = q.trim();

  const categories = await prisma.category.findMany({
    where: { isActive: true, parentId: null },
    orderBy: { order: "asc" },
    select: { id: true, name: true, slug: true },
  });

  const where: Record<string, unknown> = { status: "PUBLISHED" };
  if (query) {
    where.OR = [
      { title: { contains: query } },
      { excerpt: { contains: query } },
      { contentHtml: { contains: query } },
    ];
  }
  if (category) {
    where.category = { slug: category };
  }

  const results = await prisma.news.findMany({
    where,
    include: { category: { select: { name: true, slug: true } } },
    orderBy: { publishedAt: "desc" },
    take: 24,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <div className="mb-6 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6 dark:border-[#1E293B] dark:bg-[#111827]">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[#0F172A] dark:text-white">
          <SearchIcon className="h-6 w-6 text-[#DC2626]" />
          সংবাদ অনুসন্ধান
        </h1>
        <form method="GET" action="/search" className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            name="q"
            defaultValue={query}
            placeholder="শিরোনাম বা বিষয় লিখুন..."
            className="flex-1 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#DC2626] dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-white"
          />
          <select
            name="category"
            defaultValue={category}
            className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#DC2626] dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-white"
          >
            <option value="">সব বিভাগ</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#B91C1C]"
          >
            <SearchIcon className="h-4 w-4" />
            খুঁজুন
          </button>
        </form>
      </div>

      <p className="mb-4 text-sm text-[#64748B] dark:text-[#94A3B8]">
        {query ? `“${query}” অনুসন্ধানে ` : ""}
        মোট {toBanglaDigits(results.length)}টি সংবাদ পাওয়া গেছে।
      </p>

      {results.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E2E8F0] p-12 text-center text-[#64748B]">
          দুঃখিত, কোনো সংবাদ পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {results.map((article) => (
            <NewsCard key={article.id} article={article} variant="vertical" />
          ))}
        </div>
      )}
    </div>
  );
}
