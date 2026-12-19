import { Camera } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PhotoGalleryClient } from "@/components/frontend/PhotoGalleryClient";

export const dynamic = "force-dynamic";

export default async function PhotosPage() {
  const photos = await prisma.mediaItem.findMany({
    where: { type: "IMAGE", showInGallery: true },
    orderBy: { createdAt: "desc" },
    take: 48,
    select: { id: true, title: true, url: true, description: true },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <div className="mb-6 border-b-2 border-[#0F172A] pb-3 dark:border-[#334155]">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[#0F172A] sm:text-3xl dark:text-white">
          <Camera className="h-6 w-6 text-[#DC2626]" />
          ছবি গ্যালারি
        </h1>
        <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
          বাজ টিভির নির্বাচিত ও সাম্প্রতিক ছবির সংগ্রহ। বড় করে দেখতে যেকোনো ছবিতে ক্লিক করুন।
        </p>
      </div>

      {photos.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E2E8F0] p-12 text-center text-[#64748B]">
          এখনো কোনো ছবি যুক্ত করা হয়নি।
        </div>
      ) : (
        <PhotoGalleryClient photos={photos} />
      )}
    </div>
  );
}
