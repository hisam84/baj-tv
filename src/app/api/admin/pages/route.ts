import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { staticPageSchema } from "@/lib/validators";
import { generateSlug } from "@/lib/slug";
import { sanitizeHtml } from "@/lib/settings";
import { logActivity } from "@/lib/activity-log";

export async function GET() {
  const auth = await requireApiAuth("pages");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const items = await prisma.staticPage.findMany({ orderBy: { updatedAt: "desc" } });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth("pages");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const body = await req.json();
  const parsed = staticPageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid page data" },
      { status: 400 }
    );
  }
  const d = parsed.data;
  const baseSlug = generateSlug(d.slug?.trim() || d.title);
  let slug = baseSlug;
  let i = 1;
  while (await prisma.staticPage.findUnique({ where: { slug }, select: { id: true } })) {
    slug = `${baseSlug}-${i++}`;
  }
  const item = await prisma.staticPage.create({
    data: {
      title: d.title.trim(),
      slug,
      contentHtml: sanitizeHtml(d.contentHtml),
      metaTitle: d.metaTitle?.trim() || d.title.trim(),
      metaDescription: d.metaDescription?.trim() || null,
      isPublished: d.isPublished,
    },
  });
  await logActivity({
    userId: auth.session.userId,
    action: "CREATE",
    entityType: "PAGE",
    entityId: item.id,
    details: `Created static page "${item.title}"`,
  });
  return NextResponse.json({ item }, { status: 201 });
}
