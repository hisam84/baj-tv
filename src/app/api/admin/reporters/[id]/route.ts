import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { reporterSchema } from "@/lib/validators";
import { generateSlug } from "@/lib/slug";
import { logActivity } from "@/lib/activity-log";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth("reporters");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  const body = await req.json();
  const parsed = reporterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid data" },
      { status: 400 }
    );
  }
  const d = parsed.data;
  const item = await prisma.reporter.update({
    where: { id },
    data: {
      name: d.name.trim(),
      slug: generateSlug(d.slug?.trim() || d.name),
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
    action: "UPDATE",
    entityType: "REPORTER",
    entityId: id,
    details: `Updated reporter "${item.name}"`,
  });
  return NextResponse.json({ item });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth("reporters");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  await prisma.reporter.delete({ where: { id } });
  await logActivity({
    userId: auth.session.userId,
    action: "DELETE",
    entityType: "REPORTER",
    entityId: id,
    details: `Deleted reporter ${id}`,
  });
  return NextResponse.json({ ok: true });
}
