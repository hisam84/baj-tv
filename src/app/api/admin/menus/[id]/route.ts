import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { menuItemSchema } from "@/lib/validators";
import { logActivity } from "@/lib/activity-log";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth("menus");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  const body = await req.json();
  const parsed = menuItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid menu item" },
      { status: 400 }
    );
  }
  const d = parsed.data;
  const item = await prisma.menuItem.update({
    where: { id },
    data: {
      location: d.location,
      label: d.label.trim(),
      href: d.href.trim(),
      parentId: d.parentId && d.parentId !== id ? d.parentId : null,
      order: d.order,
      isActive: d.isActive,
    },
  });
  return NextResponse.json({ item });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth("menus");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  await prisma.menuItem.delete({ where: { id } });
  await logActivity({
    userId: auth.session.userId,
    action: "DELETE",
    entityType: "MENU",
    entityId: id,
    details: `Deleted menu item ${id}`,
  });
  return NextResponse.json({ ok: true });
}
