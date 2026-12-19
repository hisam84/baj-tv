import { prisma } from "@/lib/prisma";
import { formatBanglaDateShort } from "@/lib/bangla-date";
import { getGeneralSettings } from "@/lib/settings";
import { PhotocardStudio } from "@/components/admin/PhotocardStudio";

export const dynamic = "force-dynamic";

export default async function AdminPhotocardsPage() {
  const [newsRows, settings] = await Promise.all([
    prisma.news.findMany({
      include: { category: { select: { name: true } } },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 60,
    }),
    getGeneralSettings(),
  ]);

  const newsList = newsRows.map((n) => ({
    id: n.id,
    title: n.title,
    categoryName: n.category.name,
    dateText: formatBanglaDateShort(n.publishedAt ?? n.createdAt),
    featuredImage: n.featuredImage || "/uploads/seed/lead-1.webp",
  }));

  return (
    <PhotocardStudio
      newsList={newsList}
      defaultDate={formatBanglaDateShort(new Date())}
      defaultBrand={settings.siteName || "বাজ টিভি"}
    />
  );
}
