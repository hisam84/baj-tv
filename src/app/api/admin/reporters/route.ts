import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { reporterSchema } from "@/lib/validators";
import { generateSlug } from "@/lib/slug";
import { logActivity } from "@/lib/activity-log";

export async function GET() {
  const auth = await requireApiAuth("reporters");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const items = await prisma.reporter.findMany({
    include: { _count: { select: { news: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth("reporters");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const body = await req.json();
  const parsed = reporterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid reporter data" },
      { status: 400 }
    );
  }
  const d = parsed.data;
  const baseSlug = generateSlug(d.slug?.trim() || d.name);
  let slug = baseSlug;
  let i = 1;
  while (await prisma.reporter.findUnique({ where: { slug }, select: { id: true } })) {
    slug = `${baseSlug}-${i++}`;
  }

  const item = await prisma.reporter.create({
    data: {
      name: d.name.trim(),
      slug,
      designation: d.designation?.trim() || null,
      bio: d.bio?.trim() || null,
      avatarUrl: d.avatarUrl?.trim() || null,
      email: d.email?.trim() || null,
      phone: d.phone?.trim() || null,
      isActive: d.isActive,
    },
  });
  await logActivity({
    userId: auth.session.userId,
    action: "CREATE",
    entityType: "REPORTER",
    entityId: item.id,
    details: `Created reporter "${item.name}"`,
  });
  return NextResponse.json({ item }, { status: 201 });
}
