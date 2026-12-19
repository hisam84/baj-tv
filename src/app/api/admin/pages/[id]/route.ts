import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { staticPageSchema } from "@/lib/validators";
import { generateSlug } from "@/lib/slug";
import { sanitizeHtml } from "@/lib/settings";
import { logActivity } from "@/lib/activity-log";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth("pages");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  const body = await req.json();
  const parsed = staticPageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid page data" },
      { status: 400 }
    );
  }
  const d = parsed.data;
  const item = await prisma.staticPage.update({
    where: { id },
    data: {
      title: d.title.trim(),
      slug: generateSlug(d.slug?.trim() || d.title),
      contentHtml: sanitizeHtml(d.contentHtml),
      metaTitle: d.metaTitle?.trim() || d.title.trim(),
      metaDescription: d.metaDescription?.trim() || null,
      isPublished: d.isPublished,
    },
  });
  await logActivity({
    userId: auth.session.userId,
    action: "UPDATE",
    entityType: "PAGE",
    entityId: id,
    details: `Updated static page "${item.title}"`,
  });
  return NextResponse.json({ item });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth("pages");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  await prisma.staticPage.delete({ where: { id } });
  await logActivity({
    userId: auth.session.userId,
    action: "DELETE",
    entityType: "PAGE",
    entityId: id,
    details: `Deleted static page ${id}`,
  });
  return NextResponse.json({ ok: true });
}
