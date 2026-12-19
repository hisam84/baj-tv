import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { categorySchema } from "@/lib/validators";
import { generateSlug } from "@/lib/slug";
import { logActivity } from "@/lib/activity-log";

export async function GET() {
  const auth = await requireApiAuth("categories");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const items = await prisma.category.findMany({
    include: {
      parent: { select: { id: true, name: true } },
      _count: { select: { primaryNews: true, children: true } },
    },
    orderBy: [{ order: "asc" }, { name: "asc" }],
  });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth("categories");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  try {
    const body = await req.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid category" },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const baseSlug = generateSlug(d.slug?.trim() || d.name);
    let slug = baseSlug;
    let i = 1;
    while (await prisma.category.findUnique({ where: { slug }, select: { id: true } })) {
      slug = `${baseSlug}-${i++}`;
    }

    const item = await prisma.category.create({
      data: {
        name: d.name.trim(),
        slug,
        description: d.description?.trim() || null,
        parentId: d.parentId || null,
        order: d.order,
        showInNav: d.showInNav,
        showOnHome: d.showOnHome,
        isActive: d.isActive,
      },
    });
    await logActivity({
      userId: auth.session.userId,
      action: "CREATE",
      entityType: "CATEGORY",
      entityId: item.id,
      details: `Created category "${item.name}"`,
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}
