import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activity-log";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth("comments");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  const body = (await req.json()) as { status?: string };
  if (!body.status || !["PENDING", "APPROVED", "SPAM"].includes(body.status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  const item = await prisma.comment.update({
    where: { id },
    data: { status: body.status },
  });
  await logActivity({
    userId: auth.session.userId,
    action: "MODERATE",
    entityType: "COMMENT",
    entityId: id,
    details: `Set comment status to ${body.status}`,
  });
  return NextResponse.json({ item });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth("comments");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  await prisma.comment.delete({ where: { id } });
  await logActivity({
    userId: auth.session.userId,
    action: "DELETE",
    entityType: "COMMENT",
    entityId: id,
    details: `Deleted comment ${id}`,
  });
  return NextResponse.json({ ok: true });
}
