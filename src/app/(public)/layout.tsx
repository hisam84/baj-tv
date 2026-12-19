import { prisma } from "@/lib/prisma";
import { formatHeaderDates } from "@/lib/bangla-date";
import { getGeneralSettings } from "@/lib/settings";
import { PublicHeader } from "@/components/frontend/PublicHeader";
import { BreakingTicker } from "@/components/frontend/BreakingTicker";
import { PublicFooter } from "@/components/frontend/PublicFooter";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, headerMenu, footerMenu, categories, breakingNews] =
    await Promise.all([
      getGeneralSettings(),
      prisma.menuItem.findMany({
        where: { location: "HEADER", isActive: true, parentId: null },
        orderBy: { order: "asc" },
      }),
      prisma.menuItem.findMany({
        where: { location: "FOOTER", isActive: true, parentId: null },
        orderBy: { order: "asc" },
      }),
      prisma.category.findMany({
        where: { isActive: true, parentId: null },
        include: {
          children: {
            where: { isActive: true },
            select: { id: true, name: true, slug: true },
            orderBy: { order: "asc" },
          },
        },
      }),
      prisma.news.findMany({
        where: { status: "PUBLISHED", isBreaking: true },
        select: { id: true, title: true, slug: true },
        orderBy: { publishedAt: "desc" },
        take: 10,
      }),
    ]);

  const navItems = headerMenu.map((m) => {
    const matchedCat = categories.find(
      (c) => m.href === `/category/${c.slug}` || m.label === c.name
    );
    return {
      id: m.id,
      label: m.label,
      href: m.href.startsWith("/category/")
        ? `/category/${encodeURIComponent(m.href.replace("/category/", ""))}`
        : m.href.startsWith("/page/")
        ? `/page/${encodeURIComponent(m.href.replace("/page/", ""))}`
        : m.href,
      children: matchedCat?.children ?? [],
    };
  });

  const footerLinks = footerMenu.map((m) => ({
    id: m.id,
    label: m.label,
    href: m.href.startsWith("/page/")
      ? `/page/${encodeURIComponent(m.href.replace("/page/", ""))}`
      : m.href,
  }));

  const { banglaDate, englishDate } = formatHeaderDates(new Date());

  return (
    <div className="font-solaiman flex min-h-screen flex-col bg-white text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F1F5F9]">
      <PublicHeader
        siteName={settings.siteName}
        tagline={settings.tagline}
        banglaDate={banglaDate}
        englishDate={englishDate}
        navItems={navItems}
      />
      {settings.breakingEnabled && breakingNews.length > 0 && (
        <BreakingTicker label={settings.breakingLabel} items={breakingNews} />
      )}
      <main className="flex-1">{children}</main>
      <PublicFooter settings={settings} links={footerLinks} />
    </div>
  );
}
