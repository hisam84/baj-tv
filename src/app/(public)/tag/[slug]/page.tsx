import Link from "next/link";
import { notFound } from "next/navigation";
import { Tag as TagIcon, ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { decodeSlug } from "@/lib/slug";
import { NewsCard } from "@/components/frontend/NewsCard";

export const dynamic = "force-dynamic";

export default async function TagPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const decoded = decodeSlug(slug);

  const tag = await prisma.tag.findUnique({
    where: { slug: decoded },
    include: {
      news: {
        include: {
          news: {
            include: { category: { select: { name: true, slug: true } } },
          },
        },
      },
    },
  });

  if (!tag) notFound();

  const articles = tag.news
    .map((nt) => nt.news)
    .filter((n) => n.status === "PUBLISHED")
    .sort((a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0));

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <nav className="mb-4 flex items-center gap-1.5 text-sm text-[#64748B] dark:text-[#94A3B8]">
        <Link href="/" className="hover:text-[#DC2626]">
          হোম
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span>ট্যাগ</span>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-[#0F172A] dark:text-white">#{tag.name}</span>
      </nav>

      <h1 className="mb-6 flex items-center gap-2 border-b-2 border-[#0F172A] pb-3 text-2xl font-bold text-[#0F172A] sm:text-3xl dark:border-[#334155] dark:text-white">
        <TagIcon className="h-6 w-6 text-[#DC2626]" />
        #{tag.name}
      </h1>

      {articles.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E2E8F0] p-12 text-center text-[#64748B]">
          এই ট্যাগে কোনো সংবাদ পাওয়া যায়নি।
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
