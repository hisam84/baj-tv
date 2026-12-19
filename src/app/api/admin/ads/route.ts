import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { adSlotSchema } from "@/lib/validators";
import { logActivity } from "@/lib/activity-log";

export async function GET() {
  const auth = await requireApiAuth("ads");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const items = await prisma.adSlot.findMany({
    orderBy: [{ position: "asc" }, { order: "asc" }],
  });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth("ads");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const body = await req.json();
  const parsed = adSlotSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid ad slot" },
      { status: 400 }
    );
  }
  const d = parsed.data;
  const item = await prisma.adSlot.create({
    data: {
      name: d.name.trim(),
      position: d.position,
      type: d.type,
      imageUrl: d.imageUrl?.trim() || null,
      linkUrl: d.linkUrl?.trim() || null,
      htmlCode: d.htmlCode?.trim() || null,
      isActive: d.isActive,
      order: d.order,
    },
  });
  await logActivity({
    userId: auth.session.userId,
    action: "CREATE",
    entityType: "AD",
    entityId: item.id,
    details: `Created ad slot "${item.name}" (${item.position})`,
  });
  return NextResponse.json({ item }, { status: 201 });
}
