import { Calendar } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { toBanglaDigits } from "@/lib/bangla-date";
import { NewsCard } from "@/components/frontend/NewsCard";

export const dynamic = "force-dynamic";

export default async function ArchivePage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; category?: string }>;
}) {
  const { date = "", category = "" } = await searchParams;

  const categories = await prisma.category.findMany({
    where: { isActive: true, parentId: null },
    orderBy: { order: "asc" },
    select: { id: true, name: true, slug: true },
  });

  const where: Record<string, unknown> = { status: "PUBLISHED" };
  if (date) {
    const start = new Date(`${date}T00:00:00+06:00`);
    const end = new Date(`${date}T23:59:59.999+06:00`);
    if (!Number.isNaN(start.getTime())) {
      where.publishedAt = { gte: start, lte: end };
    }
  }
  if (category) {
    where.category = { slug: category };
  }

  const articles = await prisma.news.findMany({
    where,
    include: { category: { select: { name: true, slug: true } } },
    orderBy: { publishedAt: "desc" },
    take: 40,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <div className="mb-6 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6 dark:border-[#1E293B] dark:bg-[#111827]">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[#0F172A] dark:text-white">
          <Calendar className="h-6 w-6 text-[#DC2626]" />
          সংবাদ আর্কাইভ
        </h1>
        <form method="GET" action="/archive" className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="date"
            name="date"
            defaultValue={date}
            className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-en outline-none focus:border-[#DC2626] dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-white"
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
            className="rounded-lg bg-[#DC2626] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#B91C1C]"
          >
            দেখুন
          </button>
        </form>
      </div>

      <p className="mb-4 text-sm text-[#64748B] dark:text-[#94A3B8]">
        মোট {toBanglaDigits(articles.length)}টি সংরক্ষিত সংবাদ প্রদর্শিত হচ্ছে।
      </p>

      {articles.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E2E8F0] p-12 text-center text-[#64748B]">
          নির্বাচিত তারিখে কোনো সংবাদ পাওয়া যায়নি।
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {articles.map((article) => (
            <NewsCard key={article.id} article={article} variant="vertical" />
          ))}
        </div>
      )}
    </div>
  );
}
