import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { adSlotSchema } from "@/lib/validators";
import { logActivity } from "@/lib/activity-log";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth("ads");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  const body = await req.json();
  const parsed = adSlotSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid ad slot" },
      { status: 400 }
    );
  }
  const d = parsed.data;
  const item = await prisma.adSlot.update({
    where: { id },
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
    action: "UPDATE",
    entityType: "AD",
    entityId: id,
    details: `Updated ad slot "${item.name}"`,
  });
  return NextResponse.json({ item });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth("ads");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  const body = (await req.json()) as { isActive?: unknown; order?: unknown };
  const data: { isActive?: boolean; order?: number } = {};

  if (typeof body.isActive === "boolean") {
    data.isActive = body.isActive;
  }
  if (body.order !== undefined) {
    const parsedOrder = Number(body.order);
    if (!Number.isFinite(parsedOrder) || !Number.isInteger(parsedOrder) || parsedOrder < 0) {
      return NextResponse.json({ error: "Order must be a non-negative integer" }, { status: 400 });
    }
    data.order = parsedOrder;
  }
  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "No valid fields provided" }, { status: 400 });
  }

  const item = await prisma.adSlot.update({
    where: { id },
    data,
  });
  await logActivity({
    userId: auth.session.userId,
    action: "UPDATE",
    entityType: "AD",
    entityId: id,
    details: `Updated ad slot "${item.name}" (${Object.entries(data)
      .map(([k, v]) => `${k}=${v}`)
      .join(", ")})`,
  });
  return NextResponse.json({ item });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth("ads");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  await prisma.adSlot.delete({ where: { id } });
  await logActivity({
    userId: auth.session.userId,
    action: "DELETE",
    entityType: "AD",
    entityId: id,
    details: `Deleted ad slot ${id}`,
  });
  return NextResponse.json({ ok: true });
}
