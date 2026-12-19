import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { newsSchema } from "@/lib/validators";
import { generateSlug } from "@/lib/slug";
import { sanitizeHtml } from "@/lib/settings";
import { deleteStoredImage } from "@/lib/storage";
import { logActivity } from "@/lib/activity-log";

async function cleanupUnusedNewsImage(url: string | null | undefined, currentNewsId: string) {
  if (!url) return;
  const clean = url.trim();
  if (!clean) return;

  // Remove any legacy non-gallery MediaItem rows for this URL
  await prisma.mediaItem.deleteMany({
    where: { url: clean, showInGallery: false },
  });

  if (!clean.startsWith("/uploads/") || clean.startsWith("/uploads/seed/")) return;

  // Only delete the physical file if no other news or gallery item references it
  const [otherNewsCount, galleryCount] = await Promise.all([
    prisma.news.count({ where: { id: { not: currentNewsId }, featuredImage: clean } }),
    prisma.mediaItem.count({ where: { url: clean, showInGallery: true } }),
  ]);

  if (otherNewsCount === 0 && galleryCount === 0) {
    await deleteStoredImage(clean);
  }
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth("news");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  const item = await prisma.news.findUnique({
    where: { id },
    include: { tags: { include: { tag: true } } },
  });
  if (!item) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ item });
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth("news");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;

  try {
    const existing = await prisma.news.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = newsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation error" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const baseSlug = generateSlug(d.slug?.trim() || existing.slug || d.title);
    let slug = baseSlug;
    let suffix = 1;
    while (true) {
      const collision = await prisma.news.findUnique({
        where: { slug },
        select: { id: true },
      });
      if (!collision || collision.id === id) break;
      slug = `${baseSlug}-${suffix++}`;
    }

    const tagIds: string[] = [];
    for (const raw of d.tags || []) {
      const name = raw.trim();
      if (!name) continue;
      const tSlug = generateSlug(name);
      const tag = await prisma.tag.upsert({
        where: { slug: tSlug },
        update: {},
        create: { name, slug: tSlug },
      });
      tagIds.push(tag.id);
    }

    const publishedAt =
      d.status === "PUBLISHED"
        ? d.publishedAt
          ? new Date(d.publishedAt)
          : existing.publishedAt ?? new Date()
        : d.publishedAt
        ? new Date(d.publishedAt)
        : existing.publishedAt;

    await prisma.newsTag.deleteMany({ where: { newsId: id } });

    const nextFeaturedImage = d.featuredImage?.trim() || null;

    const updated = await prisma.news.update({
      where: { id },
      data: {
        title: d.title.trim(),
        subTitle: d.subTitle?.trim() || null,
        slug,
        excerpt: d.excerpt?.trim() || null,
        contentHtml: sanitizeHtml(d.contentHtml),
        featuredImage: nextFeaturedImage,
        imageCaption: d.imageCaption?.trim() || null,
        status: d.status,
        isBreaking: d.isBreaking,
        isLead: d.isLead,
        isFeatured: d.isFeatured,
        publishedAt,
        metaTitle: d.metaTitle?.trim() || d.title.trim(),
        metaDescription: d.metaDescription?.trim() || d.excerpt?.trim() || null,
        categoryId: d.categoryId,
        subCategoryId: d.subCategoryId || null,
        reporterId: d.reporterId || null,
        tags: {
          create: tagIds.map((tagId) => ({ tagId })),
        },
      },
    });

    if (existing.featuredImage && existing.featuredImage !== nextFeaturedImage) {
      await cleanupUnusedNewsImage(existing.featuredImage, id);
    }

    await logActivity({
      userId: auth.session.userId,
      action: "UPDATE",
      entityType: "NEWS",
      entityId: updated.id,
      details: `Updated news "${updated.title}" (${updated.status})`,
    });

    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error("Update news error:", err);
    return NextResponse.json({ error: "Failed to update news" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth("news");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  const existing = await prisma.news.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  await prisma.news.delete({ where: { id } });
  await cleanupUnusedNewsImage(existing.featuredImage, id);
  await logActivity({
    userId: auth.session.userId,
    action: "DELETE",
    entityType: "NEWS",
    entityId: id,
    details: `Deleted news "${existing.title}"`,
  });
  return NextResponse.json({ ok: true });
}
