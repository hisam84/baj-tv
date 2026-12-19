import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { newsSchema } from "@/lib/validators";
import { generateSlug } from "@/lib/slug";
import { sanitizeHtml } from "@/lib/settings";
import { logActivity } from "@/lib/activity-log";

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth("news");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";
  const status = searchParams.get("status")?.trim() || "";
  const categoryId = searchParams.get("categoryId")?.trim() || "";
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const pageSize = Math.min(50, Math.max(1, Number(searchParams.get("pageSize") || 15)));

  const where: Record<string, unknown> = {};
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { slug: { contains: q } },
      { excerpt: { contains: q } },
    ];
  }
  if (status && status !== "ALL") where.status = status;
  if (categoryId && categoryId !== "ALL") where.categoryId = categoryId;

  const [items, total] = await Promise.all([
    prisma.news.findMany({
      where,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        reporter: { select: { id: true, name: true } },
        author: { select: { id: true, name: true } },
        _count: { select: { comments: true } },
      },
      orderBy: [{ createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.news.count({ where }),
  ]);

  return NextResponse.json({
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth("news");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = newsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation error" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const baseSlug = generateSlug(d.slug?.trim() || d.title);
    let slug = baseSlug;
    let suffix = 1;
    while (await prisma.news.findUnique({ where: { slug }, select: { id: true } })) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const tagRecords: string[] = [];
    for (const raw of d.tags || []) {
      const name = raw.trim();
      if (!name) continue;
      const tSlug = generateSlug(name);
      const tag = await prisma.tag.upsert({
        where: { slug: tSlug },
        update: {},
        create: { name, slug: tSlug },
      });
      tagRecords.push(tag.id);
    }

    const publishedAt =
      d.status === "PUBLISHED"
        ? d.publishedAt
          ? new Date(d.publishedAt)
          : new Date()
        : d.publishedAt
        ? new Date(d.publishedAt)
        : null;

    const created = await prisma.news.create({
      data: {
        title: d.title.trim(),
        subTitle: d.subTitle?.trim() || null,
        slug,
        excerpt: d.excerpt?.trim() || null,
        contentHtml: sanitizeHtml(d.contentHtml),
        featuredImage: d.featuredImage?.trim() || null,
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
        authorId: auth.session.userId,
        tags: {
          create: tagRecords.map((tagId) => ({ tagId })),
        },
      },
    });

    await logActivity({
      userId: auth.session.userId,
      action: "CREATE",
      entityType: "NEWS",
      entityId: created.id,
      details: `Created news "${created.title}" (${created.status})`,
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("Create news error:", err);
    return NextResponse.json({ error: "Failed to create news" }, { status: 500 });
  }
}
