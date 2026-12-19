import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { decodeSlug } from "@/lib/slug";
import { toBanglaDigits } from "@/lib/bangla-date";
import { NewsCard } from "@/components/frontend/NewsCard";

export const dynamic = "force-dynamic";

export default async function AuthorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const decoded = decodeSlug(slug);

  const author = await prisma.user.findUnique({
    where: { slug: decoded },
    select: {
      id: true,
      name: true,
      slug: true,
      bio: true,
      avatarUrl: true,
      role: { select: { label: true } },
      news: {
        where: { status: "PUBLISHED" },
        include: { category: { select: { name: true, slug: true } } },
        orderBy: { publishedAt: "desc" },
        take: 24,
      },
    },
  });

  if (!author) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <nav className="mb-4 flex items-center gap-1.5 text-sm text-[#64748B] dark:text-[#94A3B8]">
        <Link href="/" className="hover:text-[#DC2626]">
          হোম
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span>লেখক</span>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-[#0F172A] dark:text-white">
          {author.name}
        </span>
      </nav>

      <div className="mb-8 flex flex-col items-start gap-5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 sm:flex-row sm:items-center dark:border-[#1E293B] dark:bg-[#111827]">
        {author.avatarUrl ? (
          <img
            src={author.avatarUrl}
            alt={author.name}
            className="h-20 w-20 rounded-full object-cover border-2 border-[#DC2626]"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#DC2626] bg-[#0F172A] text-2xl font-bold text-white">
            {author.name.charAt(0)}
          </div>
        )}
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">
            {author.name}
          </h1>
          <p className="text-sm font-medium text-[#DC2626]">
            {author.role.label}
          </p>
          {author.bio && (
            <p className="mt-2 max-w-2xl text-sm text-[#64748B] dark:text-[#94A3B8]">
              {author.bio}
            </p>
          )}
          <p className="mt-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
            মোট প্রকাশিত সংবাদ: {toBanglaDigits(author.news.length)}টি
          </p>
        </div>
      </div>

      {author.news.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E2E8F0] p-12 text-center text-[#64748B]">
          কোনো প্রকাশিত সংবাদ পাওয়া যায়নি।
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {author.news.map((article) => (
            <NewsCard key={article.id} article={article} variant="vertical" />
          ))}
        </div>
      )}
    </div>
  );
}
