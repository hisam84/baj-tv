import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { categorySchema } from "@/lib/validators";
import { generateSlug } from "@/lib/slug";
import { logActivity } from "@/lib/activity-log";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth("categories");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  const body = await req.json();
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid category" },
      { status: 400 }
    );
  }
  const d = parsed.data;
  const slug = generateSlug(d.slug?.trim() || d.name);
  const item = await prisma.category.update({
    where: { id },
    data: {
      name: d.name.trim(),
      slug,
      description: d.description?.trim() || null,
      parentId: d.parentId && d.parentId !== id ? d.parentId : null,
      order: d.order,
      showInNav: d.showInNav,
      showOnHome: d.showOnHome,
      isActive: d.isActive,
    },
  });
  await logActivity({
    userId: auth.session.userId,
    action: "UPDATE",
    entityType: "CATEGORY",
    entityId: id,
    details: `Updated category "${item.name}"`,
  });
  return NextResponse.json({ item });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth("categories");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  const newsCount = await prisma.news.count({ where: { categoryId: id } });
  if (newsCount > 0) {
    return NextResponse.json(
      { error: `Cannot delete category with ${newsCount} assigned news article(s).` },
      { status: 400 }
    );
  }
  await prisma.category.delete({ where: { id } });
  await logActivity({
    userId: auth.session.userId,
    action: "DELETE",
    entityType: "CATEGORY",
    entityId: id,
    details: `Deleted category ${id}`,
  });
  return NextResponse.json({ ok: true });
}
