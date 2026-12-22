import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronRight, Clock, Eye, Tag, User } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { decodeSlug } from "@/lib/slug";
import { formatBanglaDateTime, toBanglaDigits } from "@/lib/bangla-date";
import { getCaptchaConfig } from "@/lib/captcha";
import { getSeoSettings, sanitizeHtml } from "@/lib/settings";
import { getSiteBaseUrl, resolveAbsoluteUrl } from "@/lib/site-url";
import { NewsCard } from "@/components/frontend/NewsCard";
import { PrintShareBar } from "@/components/frontend/PrintShareBar";
import { CommentSection } from "@/components/frontend/CommentSection";
import { ViewTracker } from "@/components/frontend/ViewTracker";
import { LatestPopularTabs } from "@/components/frontend/LatestPopularTabs";
import {
  AdSlotBanner,
  AdSlotCard,
  getActiveAdsForPosition,
} from "@/components/frontend/AdSlotBanner";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const decoded = decodeSlug(slug);
  const article = await prisma.news.findUnique({
    where: { slug: decoded },
    select: {
      id: true,
      slug: true,
      title: true,
      metaTitle: true,
      metaDescription: true,
      excerpt: true,
      featuredImage: true,
      publishedAt: true,
      updatedAt: true,
    },
  });
  if (!article) return { title: "সংবাদ পাওয়া যায়নি" };

  const baseUrl = getSiteBaseUrl();
  const articleUrl = `${baseUrl}/news/${encodeURIComponent(article.slug)}`;
  const title = article.metaTitle || article.title;
  const description = article.metaDescription || article.excerpt || undefined;

  let ogImageUrl: string;
  const rawImg = article.featuredImage?.trim() || "";
  if (rawImg.startsWith("data:")) {
    ogImageUrl = `${baseUrl}/og/news/${article.id}?v=${article.updatedAt.getTime()}`;
  } else if (rawImg) {
    ogImageUrl = resolveAbsoluteUrl(rawImg, baseUrl);
  } else {
    const seo = await getSeoSettings();
    ogImageUrl = seo.ogImage
      ? resolveAbsoluteUrl(seo.ogImage, baseUrl)
      : resolveAbsoluteUrl("/logo.png", baseUrl);
  }

  return {
    title,
    description,
    alternates: {
      canonical: articleUrl,
    },
    openGraph: {
      type: "article",
      url: articleUrl,
      siteName: "বাজ টিভি (Baj TV)",
      title,
      description,
      publishedTime: article.publishedAt?.toISOString(),
      modifiedTime: article.updatedAt.toISOString(),
      images: [
        {
          url: ogImageUrl,
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const decoded = decodeSlug(slug);

  const article = await prisma.news.findUnique({
    where: { slug: decoded },
    include: {
      category: true,
      subCategory: true,
      reporter: true,
      author: { select: { id: true, name: true, slug: true, avatarUrl: true } },
      tags: { include: { tag: true } },
      comments: {
        where: { status: "APPROVED" },
        orderBy: { createdAt: "desc" },
        select: { id: true, authorName: true, content: true, createdAt: true },
      },
    },
  });

  if (!article || article.status !== "PUBLISHED") {
    notFound();
  }

  const [related, latestNews, popularNews, captchaConfig] = await Promise.all([
    prisma.news.findMany({
      where: {
        status: "PUBLISHED",
        categoryId: article.categoryId,
        id: { not: article.id },
      },
      include: { category: { select: { name: true, slug: true } } },
      orderBy: { publishedAt: "desc" },
      take: 4,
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
    getCaptchaConfig(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <ViewTracker newsId={article.id} />

      {/* Breadcrumbs */}
      <nav className="no-print mb-5 flex flex-wrap items-center gap-1.5 text-sm text-[#64748B] dark:text-[#94A3B8]">
        <Link href="/" className="hover:text-[#DC2626]">
          হোম
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href={`/category/${encodeURIComponent(article.category.slug)}`}
          className="hover:text-[#DC2626]"
        >
          {article.category.name}
        </Link>
        {article.subCategory && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              href={`/category/${encodeURIComponent(article.category.slug)}/${encodeURIComponent(article.subCategory.slug)}`}
              className="hover:text-[#DC2626]"
            >
              {article.subCategory.name}
            </Link>
          </>
        )}
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Main Article Column */}
        <article className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Link
              href={`/category/${encodeURIComponent(article.category.slug)}`}
              className="rounded bg-[#DC2626] px-2.5 py-0.5 text-xs font-semibold text-white"
            >
              {article.category.name}
            </Link>
            {article.isBreaking && (
              <span className="rounded bg-[#0F172A] px-2.5 py-0.5 text-xs font-semibold text-white dark:bg-[#334155]">
                সর্বশেষ
              </span>
            )}
          </div>

          <h1 className="text-2xl font-bold leading-snug text-[#0F172A] sm:text-4xl dark:text-white">
            {article.title}
          </h1>

          {article.subTitle && (
            <p className="mt-2 text-lg text-[#475569] dark:text-[#CBD5E1]">
              {article.subTitle}
            </p>
          )}

          {/* Meta & Print/Share */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-y border-[#E2E8F0] py-3.5 dark:border-[#1E293B]">
            <div className="flex flex-wrap items-center gap-4 text-sm text-[#64748B] dark:text-[#94A3B8]">
              {article.reporter ? (
                <Link
                  href={`/reporter/${encodeURIComponent(article.reporter.slug)}`}
                  className="flex items-center gap-1.5 font-medium text-[#0F172A] hover:text-[#DC2626] dark:text-[#F1F5F9]"
                >
                  <User className="h-4 w-4 text-[#DC2626]" />
                  {article.reporter.name}
                </Link>
              ) : article.author ? (
                <Link
                  href={`/author/${encodeURIComponent(article.author.slug)}`}
                  className="flex items-center gap-1.5 font-medium text-[#0F172A] hover:text-[#DC2626] dark:text-[#F1F5F9]"
                >
                  <User className="h-4 w-4 text-[#DC2626]" />
                  {article.author.name}
                </Link>
              ) : null}

              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {formatBanglaDateTime(article.publishedAt ?? article.createdAt)}
              </span>

              <span className="flex items-center gap-1.5">
                <Eye className="h-4 w-4" />
                {toBanglaDigits(article.viewCount)} বার পঠিত
              </span>
            </div>

            <PrintShareBar title={article.title} />
          </div>

          {/* Featured Image */}
          {article.featuredImage && (
            <figure className="mt-6 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] dark:border-[#1E293B] dark:bg-[#111827]">
              <img
                src={article.featuredImage}
                alt={article.title}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="w-full h-auto object-cover"
              />
              {article.imageCaption && (
                <figcaption className="px-4 py-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
                  {article.imageCaption}
                </figcaption>
              )}
            </figure>
          )}

          {/* Content HTML with inline ads distributed between paragraphs */}
          {await (async () => {
            const safeHtml = sanitizeHtml(article.contentHtml);
            const inlineAds = await getActiveAdsForPosition("ARTICLE_INLINE");
            if (inlineAds.length === 0) {
              return (
                <div
                  className="editorial-content mt-6 text-[#1E293B] dark:text-[#E2E8F0]"
                  dangerouslySetInnerHTML={{ __html: safeHtml }}
                />
              );
            }

            const rawParts = safeHtml.split(/(<\/p>)/i);
            const paragraphs: string[] = [];
            for (let i = 0; i < rawParts.length; i += 2) {
              const content = rawParts[i] || "";
              const closeTag = rawParts[i + 1] || "";
              const chunk = content + closeTag;
              if (closeTag) {
                paragraphs.push(chunk);
              } else if (chunk.trim()) {
                if (paragraphs.length > 0) {
                  paragraphs[paragraphs.length - 1] += chunk;
                } else {
                  paragraphs.push(chunk);
                }
              }
            }

            const pCount = paragraphs.length;
            const adCount = inlineAds.length;

            // Single ad: keep existing placement (after 2nd paragraph if >= 3 paragraphs)
            if (adCount === 1) {
              if (pCount >= 3) {
                return (
                  <>
                    <div
                      className="editorial-content mt-6 text-[#1E293B] dark:text-[#E2E8F0]"
                      dangerouslySetInnerHTML={{ __html: paragraphs.slice(0, 2).join("") }}
                    />
                    <AdSlotCard ad={inlineAds[0]} className="no-print my-6" />
                    <div
                      className="editorial-content text-[#1E293B] dark:text-[#E2E8F0]"
                      dangerouslySetInnerHTML={{ __html: paragraphs.slice(2).join("") }}
                    />
                  </>
                );
              }
              return (
                <>
                  <div
                    className="editorial-content mt-6 text-[#1E293B] dark:text-[#E2E8F0]"
                    dangerouslySetInnerHTML={{ __html: safeHtml }}
                  />
                  <AdSlotCard ad={inlineAds[0]} className="no-print mt-6" />
                </>
              );
            }

            // Multiple ads: spread evenly with news paragraphs in between
            const insertAfter = new Map<number, typeof inlineAds>();
            const trailingAds: typeof inlineAds = [];

            if (pCount >= adCount + 1) {
              let prev = 0;
              for (let k = 0; k < adCount; k++) {
                let target = Math.round(((k + 1) * pCount) / (adCount + 1));
                const maxAllowed = pCount - (adCount - k);
                if (target <= prev) target = prev + 1;
                if (target > maxAllowed) target = maxAllowed;
                prev = target;
                const list = insertAfter.get(target) ?? [];
                list.push(inlineAds[k]);
                insertAfter.set(target, list);
              }
            } else {
              // Short article fallback: place 1 ad after each available paragraph, rest spaced at end
              inlineAds.forEach((ad, idx) => {
                const slotIdx = idx + 1;
                if (slotIdx < pCount) {
                  const list = insertAfter.get(slotIdx) ?? [];
                  list.push(ad);
                  insertAfter.set(slotIdx, list);
                } else {
                  trailingAds.push(ad);
                }
              });
            }

            const blocks: ReactNode[] = [];
            let buffer: string[] = [];
            let isFirstTextBlock = true;

            for (let i = 0; i < pCount; i++) {
              buffer.push(paragraphs[i]);
              const adsHere = insertAfter.get(i + 1);
              if (adsHere && adsHere.length > 0) {
                blocks.push(
                  <div
                    key={`p-block-${i}`}
                    className={`editorial-content ${isFirstTextBlock ? "mt-6" : ""} text-[#1E293B] dark:text-[#E2E8F0]`}
                    dangerouslySetInnerHTML={{ __html: buffer.join("") }}
                  />
                );
                isFirstTextBlock = false;
                buffer = [];
                adsHere.forEach((ad, j) => {
                  blocks.push(
                    <AdSlotCard key={`ad-${ad.id}-${j}`} ad={ad} className="no-print my-6" />
                  );
                });
              }
            }

            if (buffer.length > 0) {
              blocks.push(
                <div
                  key="p-block-end"
                  className={`editorial-content ${isFirstTextBlock ? "mt-6" : ""} text-[#1E293B] dark:text-[#E2E8F0]`}
                  dangerouslySetInnerHTML={{ __html: buffer.join("") }}
                />
              );
            }

            trailingAds.forEach((ad) => {
              blocks.push(
                <AdSlotCard key={`ad-tail-${ad.id}`} ad={ad} className="no-print mt-6" />
              );
            });

            return <>{blocks}</>;
          })()}

          {/* Tags */}
          {article.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-5 dark:border-[#1E293B]">
              <Tag className="h-4 w-4 text-[#DC2626]" />
              {article.tags.map(({ tag }) => (
                <Link
                  key={tag.id}
                  href={`/tag/${encodeURIComponent(tag.slug)}`}
                  className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#334155] transition hover:border-[#DC2626] hover:text-[#DC2626] dark:border-[#1E293B] dark:bg-[#111827] dark:text-[#CBD5E1]"
                >
                  #{tag.name}
                </Link>
              ))}
            </div>
          )}

          {/* Related News */}
          {related.length > 0 && (
            <section className="no-print mt-10">
              <h2 className="mb-4 flex items-center gap-2 border-b-2 border-[#0F172A] pb-2 text-xl font-bold text-[#0F172A] dark:border-[#334155] dark:text-white">
                <span className="h-5 w-1.5 rounded-full bg-[#DC2626]" />
                সম্পর্কিত সংবাদ
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {related.map((item) => (
                  <NewsCard key={item.id} article={item} variant="vertical" />
                ))}
              </div>
            </section>
          )}

          {/* Comments */}
          <CommentSection
            newsId={article.id}
            initialComments={article.comments.map((c) => ({
              ...c,
              createdAt: c.createdAt.toISOString(),
            }))}
            captchaProvider={captchaConfig.provider}
          />
        </article>

        {/* Sidebar */}
        <aside className="no-print space-y-6 lg:col-span-4">
          <LatestPopularTabs latest={latestNews} popular={popularNews} />
          <AdSlotBanner position="SIDEBAR_TOP" />
        </aside>
      </div>
    </div>
  );
}
