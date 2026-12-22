import { prisma } from "@/lib/prisma";
import { formatBanglaDateShort } from "@/lib/bangla-date";
import { getGeneralSettings } from "@/lib/settings";
import { PhotocardStudio } from "@/components/admin/PhotocardStudio";

export const dynamic = "force-dynamic";

export default async function AdminPhotocardsPage() {
  const [newsRows, settings, adRows] = await Promise.all([
    prisma.news.findMany({
      include: { category: { select: { name: true } } },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 60,
    }),
    getGeneralSettings(),
    prisma.adSlot.findMany({
      where: { position: "PHOTOCARD_BOTTOM", isActive: true, imageUrl: { not: null } },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      select: { id: true, name: true, imageUrl: true },
    }),
  ]);

  const newsList = newsRows.map((n) => ({
    id: n.id,
    title: n.title,
    categoryName: n.category.name,
    dateText: formatBanglaDateShort(n.publishedAt ?? n.createdAt),
    featuredImage: n.featuredImage || "",
  }));

  const adOptions = adRows
    .filter((a): a is { id: string; name: string; imageUrl: string } => Boolean(a.imageUrl))
    .map((a) => ({
      id: a.id,
      name: a.name,
      imageUrl: a.imageUrl,
    }));

  return (
    <PhotocardStudio
      newsList={newsList}
      adOptions={adOptions}
      defaultDate={formatBanglaDateShort(new Date())}
      defaultBrand={settings.siteName || "বাজ টিভি"}
    />
  );
}
