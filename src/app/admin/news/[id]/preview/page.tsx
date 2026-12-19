import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Pencil, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { sanitizeHtml } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminNewsPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const article = await prisma.news.findUnique({
    where: { id },
    include: { category: true, reporter: true },
  });
  if (!article) notFound();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/news"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#475569] hover:text-[#0F172A]"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-[#0F172A]">Article Preview</h1>
            <p className="text-xs text-[#64748B]">
              Status: {article.status} · Category: {article.category.name}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/admin/news/${article.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#0F172A]"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Link>
          {article.status === "PUBLISHED" && (
            <Link
              href={`/news/${encodeURIComponent(article.slug)}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open Public Page
            </Link>
          )}
        </div>
      </div>

      <article className="font-bangla mx-auto max-w-3xl rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-10">
        <span className="inline-block rounded bg-[#DC2626] px-2.5 py-0.5 text-xs font-semibold text-white">
          {article.category.name}
        </span>
        <h2 className="mt-3 text-2xl font-bold leading-snug text-[#0F172A] sm:text-3xl">
          {article.title}
        </h2>
        {article.subTitle && (
          <p className="mt-2 text-base text-[#475569]">{article.subTitle}</p>
        )}
        <div className="mt-3 text-xs text-[#64748B]">
          প্রতিবেদক: {article.reporter?.name || "বার্তা ডেস্ক"}
        </div>
        {article.featuredImage && (
          <img
            src={article.featuredImage}
            alt={article.title}
            className="mt-5 w-full rounded-xl object-cover"
          />
        )}
        <div
          className="editorial-content mt-6 text-[#1E293B]"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(article.contentHtml) }}
        />
      </article>
    </div>
  );
}
