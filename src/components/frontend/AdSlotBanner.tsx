import { prisma } from "@/lib/prisma";
import {
  getAdDisplaySettings,
  sanitizeHtml,
  type AdDisplayPosition,
} from "@/lib/settings";

export async function AdSlotBanner({
  position,
  className = "",
}: {
  position: string;
  className?: string;
}) {
  const displaySettings = await getAdDisplaySettings();
  const rawLimit = displaySettings[position as AdDisplayPosition];
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 10) : 1;

  const ads = await prisma.adSlot.findMany({
    where: { position, isActive: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    take: limit,
  });

  if (ads.length === 0) return null;

  const renderAd = (ad: (typeof ads)[number], extraClass = "") => {
    if (ad.type === "HTML" && ad.htmlCode) {
      return (
        <div
          key={ad.id}
          className={`overflow-hidden rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] ${extraClass}`}
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(ad.htmlCode) }}
        />
      );
    }

    if (!ad.imageUrl) return null;

    const content = (
      <div
        className={`overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] dark:border-[#1E293B] dark:bg-[#111827] ${extraClass}`}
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

    if (ad.linkUrl) {
      return (
        <a key={ad.id} href={ad.linkUrl} target="_self" rel="noopener noreferrer" className="block">
          {content}
        </a>
      );
    }

    return <div key={ad.id}>{content}</div>;
  };

  if (ads.length === 1) {
    return renderAd(ads[0], className);
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {ads.map((ad) => renderAd(ad))}
    </div>
  );
}
