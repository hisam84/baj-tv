import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { menuItemSchema } from "@/lib/validators";
import { logActivity } from "@/lib/activity-log";

export async function GET() {
  const auth = await requireApiAuth("menus");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const items = await prisma.menuItem.findMany({
    orderBy: [{ location: "asc" }, { order: "asc" }],
  });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth("menus");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const body = await req.json();
  const parsed = menuItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid menu item" },
      { status: 400 }
    );
  }
  const d = parsed.data;
  const item = await prisma.menuItem.create({
    data: {
      location: d.location,
      label: d.label.trim(),
      href: d.href.trim(),
      parentId: d.parentId || null,
      order: d.order,
      isActive: d.isActive,
    },
  });
  await logActivity({
    userId: auth.session.userId,
    action: "CREATE",
    entityType: "MENU",
    entityId: item.id,
    details: `Created menu "${item.label}" (${item.location})`,
  });
  return NextResponse.json({ item }, { status: 201 });
}
