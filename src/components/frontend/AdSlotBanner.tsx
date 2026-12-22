import { prisma } from "@/lib/prisma";
import {
  getAdDisplaySettings,
  sanitizeHtml,
  type AdDisplayPosition,
} from "@/lib/settings";
import { isSafeHref } from "@/lib/validators";

export async function getActiveAdsForPosition(position: string) {
  const displaySettings = await getAdDisplaySettings();
  const rawLimit = displaySettings[position as AdDisplayPosition];
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 10) : 1;

  return prisma.adSlot.findMany({
    where: { position, isActive: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    take: limit,
  });
}

type AdSlotRecord = Awaited<ReturnType<typeof getActiveAdsForPosition>>[number];

export function AdSlotCard({
  ad,
  className = "",
}: {
  ad: AdSlotRecord;
  className?: string;
}) {
  if (ad.type === "HTML" && ad.htmlCode) {
    return (
      <div
        className={`overflow-hidden rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] ${className}`}
        dangerouslySetInnerHTML={{ __html: sanitizeHtml(ad.htmlCode) }}
      />
    );
  }

  if (!ad.imageUrl) return null;

  const content = (
    <div
      className={`overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] dark:border-[#1E293B] dark:bg-[#111827] ${className}`}
    >
      <div className="px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#94A3B8] text-right">
        বিজ্ঞাপন
      </div>
      <img
        src={ad.imageUrl}
        alt={ad.name}
        loading="lazy"
        decoding="async"
        className="w-full h-auto object-cover"
      />
    </div>
  );

  if (ad.linkUrl && isSafeHref(ad.linkUrl)) {
    return (
      <a href={ad.linkUrl} target="_self" rel="noopener noreferrer" className="block">
        {content}
      </a>
    );
  }

  return content;
}

export async function AdSlotBanner({
  position,
  className = "",
}: {
  position: string;
  className?: string;
}) {
  const ads = await getActiveAdsForPosition(position);

  if (ads.length === 0) return null;

  if (ads.length === 1) {
    return <AdSlotCard ad={ads[0]} className={className} />;
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {ads.map((ad) => (
        <AdSlotCard key={ad.id} ad={ad} />
      ))}
    </div>
  );
}
