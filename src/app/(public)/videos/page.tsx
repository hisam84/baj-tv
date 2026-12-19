import { Video } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { extractYouTubeEmbedUrl } from "@/lib/settings";
import { VideoGalleryClient } from "@/components/frontend/VideoGalleryClient";

export const dynamic = "force-dynamic";

export default async function VideosPage() {
  const rows = await prisma.mediaItem.findMany({
    where: { type: "VIDEO", showInGallery: true },
    orderBy: { createdAt: "desc" },
    take: 36,
  });

  const videos = rows.map((v) => ({
    id: v.id,
    title: v.title,
    videoUrl: v.videoUrl || v.url,
    embedUrl: extractYouTubeEmbedUrl(v.videoUrl || v.url),
    thumbnailUrl: v.thumbnailUrl || "/uploads/seed/lead-1.webp",
    description: v.description,
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <div className="mb-6 border-b-2 border-[#0F172A] pb-3 dark:border-[#334155]">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[#0F172A] sm:text-3xl dark:text-white">
          <Video className="h-6 w-6 text-[#DC2626]" />
          ভিডিও সংবাদ
        </h1>
        <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
          বাজ টিভির বিশেষ প্রতিবেদন, সাক্ষাৎকার ও সর্বশেষ ভিডিও সংবাদ।
        </p>
      </div>

      {videos.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E2E8F0] p-12 text-center text-[#64748B]">
          এখনো কোনো ভিডিও যুক্ত করা হয়নি।
        </div>
      ) : (
        <VideoGalleryClient videos={videos} />
      )}
    </div>
  );
}
