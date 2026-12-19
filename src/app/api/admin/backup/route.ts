import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activity-log";

export async function GET() {
  const auth = await requireApiAuth();
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (auth.session.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [
    categories,
    tags,
    reporters,
    news,
    mediaItems,
    comments,
    adSlots,
    menuItems,
    staticPages,
    siteSettings,
  ] = await Promise.all([
    prisma.category.findMany(),
    prisma.tag.findMany(),
    prisma.reporter.findMany(),
    prisma.news.findMany({ include: { tags: true } }),
    prisma.mediaItem.findMany(),
    prisma.comment.findMany(),
    prisma.adSlot.findMany(),
    prisma.menuItem.findMany(),
    prisma.staticPage.findMany(),
    prisma.siteSetting.findMany(),
  ]);

  const payload = {
    version: "1.0",
    exportedAt: new Date().toISOString(),
    data: {
      categories,
      tags,
      reporters,
      news,
      mediaItems,
      comments,
      adSlots,
      menuItems,
      staticPages,
      siteSettings,
    },
  };

  await logActivity({
    userId: auth.session.userId,
    action: "BACKUP_EXPORT",
    entityType: "SYSTEM",
    details: "Exported full JSON backup",
  });

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="bajtv-backup-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (auth.session.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = (await req.json()) as {
      data?: {
        siteSettings?: Array<{ key: string; value: string }>;
        staticPages?: Array<{
          title: string;
          slug: string;
          contentHtml: string;
          metaTitle?: string | null;
          metaDescription?: string | null;
          isPublished?: boolean;
        }>;
      };
    };

    if (!body?.data || typeof body.data !== "object") {
      return NextResponse.json(
        { error: "Invalid backup payload format" },
        { status: 400 }
      );
    }

    let restoredSettings = 0;
    if (Array.isArray(body.data.siteSettings)) {
      for (const s of body.data.siteSettings) {
        if (s.key && typeof s.value === "string") {
          await prisma.siteSetting.upsert({
            where: { key: s.key },
            update: { value: s.value },
            create: { key: s.key, value: s.value },
          });
          restoredSettings++;
        }
      }
    }

    let restoredPages = 0;
    if (Array.isArray(body.data.staticPages)) {
      for (const p of body.data.staticPages) {
        if (p.slug && p.title) {
          await prisma.staticPage.upsert({
            where: { slug: p.slug },
            update: {
              title: p.title,
              contentHtml: p.contentHtml || "",
              metaTitle: p.metaTitle ?? null,
              metaDescription: p.metaDescription ?? null,
              isPublished: p.isPublished !== false,
            },
            create: {
              title: p.title,
              slug: p.slug,
              contentHtml: p.contentHtml || "",
              metaTitle: p.metaTitle ?? null,
              metaDescription: p.metaDescription ?? null,
              isPublished: p.isPublished !== false,
            },
          });
          restoredPages++;
        }
      }
    }

    await logActivity({
      userId: auth.session.userId,
      action: "BACKUP_RESTORE",
      entityType: "SYSTEM",
      details: `Restored ${restoredSettings} settings, ${restoredPages} static pages`,
    });

    return NextResponse.json({
      ok: true,
      restored: { settings: restoredSettings, staticPages: restoredPages },
    });
  } catch (err) {
    console.error("Restore error:", err);
    return NextResponse.json({ error: "Restore failed" }, { status: 500 });
  }
}
