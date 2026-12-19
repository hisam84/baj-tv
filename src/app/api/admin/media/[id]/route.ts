import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { deleteStoredImage } from "@/lib/storage";
import { logActivity } from "@/lib/activity-log";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth("media");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  const item = await prisma.mediaItem.findUnique({ where: { id } });
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (item.type === "IMAGE" && !item.url.startsWith("/uploads/seed/")) {
    await deleteStoredImage(item.url);
  }
  await prisma.mediaItem.delete({ where: { id } });
  await logActivity({
    userId: auth.session.userId,
    action: "DELETE",
    entityType: "MEDIA",
    entityId: id,
    details: `Deleted media "${item.title}"`,
  });
  return NextResponse.json({ ok: true });
}
