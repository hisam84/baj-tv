import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activity-log";

const ALLOWED_SETTING_KEYS = new Set(["general", "seo", "captcha", "ads_display"]);

const backupRestoreSchema = z.object({
  data: z.object({
    siteSettings: z
      .array(
        z.object({
          key: z.string().min(1).max(64),
          value: z.string().max(50_000),
        })
      )
      .max(50)
      .optional(),
    staticPages: z
      .array(
        z.object({
          title: z.string().min(1).max(300),
          slug: z.string().min(1).max(200),
          contentHtml: z.string().max(200_000).optional(),
          metaTitle: z.string().max(300).optional().nullable(),
          metaDescription: z.string().max(500).optional().nullable(),
          isPublished: z.boolean().optional(),
        })
      )
      .max(100)
      .optional(),
  }),
});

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
    const rawBody = await req.json();
    const parsed = backupRestoreSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid backup payload format" },
        { status: 400 }
      );
    }

    const body = parsed.data;
    let restoredSettings = 0;
    if (Array.isArray(body.data.siteSettings)) {
      for (const s of body.data.siteSettings) {
        if (!ALLOWED_SETTING_KEYS.has(s.key)) continue;
        try {
          JSON.parse(s.value);
        } catch {
          continue;
        }
        await prisma.siteSetting.upsert({
          where: { key: s.key },
          update: { value: s.value },
          create: { key: s.key, value: s.value },
        });
        restoredSettings++;
      }
    }

    let restoredPages = 0;
    if (Array.isArray(body.data.staticPages)) {
      for (const p of body.data.staticPages) {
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
