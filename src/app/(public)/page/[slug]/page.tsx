import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { decodeSlug } from "@/lib/slug";
import { sanitizeHtml } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function StaticContentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const decoded = decodeSlug(slug);

  const page = await prisma.staticPage.findUnique({
    where: { slug: decoded },
  });

  if (!page || !page.isPublished) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      <nav className="mb-4 flex items-center gap-1.5 text-sm text-[#64748B] dark:text-[#94A3B8]">
        <Link href="/" className="hover:text-[#DC2626]">
          হোম
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-[#0F172A] dark:text-white">{page.title}</span>
      </nav>

      <article className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-10 dark:border-[#1E293B] dark:bg-[#111827]">
        <h1 className="border-b-2 border-[#0F172A] pb-3 text-2xl font-bold text-[#0F172A] sm:text-3xl dark:border-[#334155] dark:text-white">
          {page.title}
        </h1>
        <div
          className="editorial-content mt-6 text-[#1E293B] dark:text-[#E2E8F0]"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(page.contentHtml) }}
        />
      </article>
    </div>
  );
}
