import Link from "next/link";
import { ArrowRight, Camera, Video } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { NewsCard } from "@/components/frontend/NewsCard";
import { LatestPopularTabs } from "@/components/frontend/LatestPopularTabs";
import { AdSlotBanner } from "@/components/frontend/AdSlotBanner";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    leadCandidates,
    latestNews,
    popularNews,
    homeCategories,
    photos,
    videos,
  ] = await Promise.all([
    prisma.news.findMany({
      where: { status: "PUBLISHED" },
      include: { category: { select: { name: true, slug: true } } },
      orderBy: [{ isLead: "desc" }, { publishedAt: "desc" }],
      take: 5,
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
    prisma.category.findMany({
      where: { isActive: true, showOnHome: true, parentId: null },
      orderBy: { order: "asc" },
      take: 6,
      include: {
        primaryNews: {
          where: { status: "PUBLISHED" },
          orderBy: { publishedAt: "desc" },
          take: 4,
          include: { category: { select: { name: true, slug: true } } },
        },
      },
    }),
    prisma.mediaItem.findMany({
      where: { type: "IMAGE", showInGallery: true },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    prisma.mediaItem.findMany({
      where: { type: "VIDEO", showInGallery: true },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
  ]);

  const lead = leadCandidates[0];
  const subLeads = leadCandidates.slice(1, 5);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8 space-y-10">
      {/* Header Ad Banner */}
      <AdSlotBanner position="HEADER_BANNER" />

      {/* Top Editorial Grid: 8-col Lead + 4-col Latest/Popular Tabs */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          {lead ? (
            <NewsCard article={lead} variant="lead" />
          ) : (
            <div className="rounded-xl border border-dashed border-[#E2E8F0] p-12 text-center text-[#64748B]">
              এখনো কোনো সংবাদ প্রকাশিত হয়নি।
            </div>
          )}

          {subLeads.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {subLeads.map((item) => (
                <NewsCard key={item.id} article={item} variant="horizontal" />
              ))}
            </div>
          )}
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <LatestPopularTabs latest={latestNews} popular={popularNews} />
          <AdSlotBanner position="SIDEBAR_TOP" />
        </aside>
      </section>

      {/* Mid Banner Ad */}
      <AdSlotBanner position="HOME_MID" />

      {/* Category Editorial Blocks */}
      <div className="space-y-10">
        {homeCategories
          .filter((cat) => cat.primaryNews.length > 0)
          .map((cat) => (
            <section key={cat.id}>
              <div className="mb-4 flex items-center justify-between border-b-2 border-[#0F172A] pb-2 dark:border-[#334155]">
                <h2 className="flex items-center gap-2 text-xl font-bold text-[#0F172A] dark:text-white">
                  <span className="h-5 w-1.5 rounded-full bg-[#DC2626]" />
                  {cat.name}
                </h2>
                <Link
                  href={`/category/${encodeURIComponent(cat.slug)}`}
                  className="inline-flex items-center gap-1 text-sm font-medium text-[#DC2626] hover:underline"
                >
                  সব দেখুন
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {cat.primaryNews.map((item) => (
                  <NewsCard key={item.id} article={item} variant="vertical" />
                ))}
              </div>
            </section>
          ))}
      </div>

      {/* Photo Gallery Strip */}
      {photos.length > 0 && (
        <section className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6 dark:border-[#1E293B] dark:bg-[#111827]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-xl font-bold text-[#0F172A] dark:text-white">
              <Camera className="h-5 w-5 text-[#DC2626]" />
              ছবি গ্যালারি
            </h2>
            <Link
              href="/photos"
              className="inline-flex items-center gap-1 text-sm font-medium text-[#DC2626] hover:underline"
            >
              আরও ছবি
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {photos.map((photo) => (
              <Link
                key={photo.id}
                href="/photos"
                className="group overflow-hidden rounded-xl border border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#0B1120]"
              >
                <div className="aspect-[3/2] overflow-hidden">
                  <img
                    src={photo.url}
                    alt={photo.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <p className="line-clamp-2 p-3 text-sm font-medium text-[#0F172A] group-hover:text-[#DC2626] dark:text-[#F1F5F9]">
                  {photo.title}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Video News Strip */}
      {videos.length > 0 && (
        <section>
          <div className="mb-4 flex items-center justify-between border-b-2 border-[#0F172A] pb-2 dark:border-[#334155]">
            <h2 className="flex items-center gap-2 text-xl font-bold text-[#0F172A] dark:text-white">
              <Video className="h-5 w-5 text-[#DC2626]" />
              ভিডিও সংবাদ
            </h2>
            <Link
              href="/videos"
              className="inline-flex items-center gap-1 text-sm font-medium text-[#DC2626] hover:underline"
            >
              সব ভিডিও
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {videos.map((v) => (
              <Link
                key={v.id}
                href="/videos"
                className="group overflow-hidden rounded-xl border border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#111827]"
              >
                <div className="relative aspect-video overflow-hidden bg-[#0F172A]">
                  {v.thumbnailUrl && (
                    <img
                      src={v.thumbnailUrl}
                      alt={v.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#DC2626] text-white shadow">
                      <Video className="h-5 w-5" />
                    </span>
                  </div>
                </div>
                <p className="line-clamp-2 p-3.5 text-sm font-semibold text-[#0F172A] group-hover:text-[#DC2626] dark:text-[#F1F5F9]">
                  {v.title}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
