import { prisma } from "@/lib/prisma";
import { sanitizeHtml } from "@/lib/settings";

export async function AdSlotBanner({
  position,
  className = "",
}: {
  position: string;
  className?: string;
}) {
  const ad = await prisma.adSlot.findFirst({
    where: { position, isActive: true },
    orderBy: { order: "asc" },
  });

  if (!ad) return null;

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
    <div className={`overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] dark:border-[#1E293B] dark:bg-[#111827] ${className}`}>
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
      <a href={ad.linkUrl} target="_self" rel="noopener noreferrer" className="block">
        {content}
      </a>
    );
  }

  return content;
}
