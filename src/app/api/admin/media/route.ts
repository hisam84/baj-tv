import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { videoMediaSchema } from "@/lib/validators";
import { logActivity } from "@/lib/activity-log";

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth("media");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const type = new URL(req.url).searchParams.get("type");
  const where = type === "IMAGE" || type === "VIDEO" ? { type } : {};
  const items = await prisma.mediaItem.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth("media");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const body = await req.json();
  const parsed = videoMediaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid video data" },
      { status: 400 }
    );
  }
  const d = parsed.data;
  const item = await prisma.mediaItem.create({
    data: {
      title: d.title.trim(),
      type: "VIDEO",
      url: d.videoUrl,
      videoPlatform: d.videoPlatform,
      videoUrl: d.videoUrl,
      thumbnailUrl: d.thumbnailUrl?.trim() || "/uploads/seed/lead-1.webp",
      description: d.description?.trim() || null,
      showInGallery: d.showInGallery,
      uploadedById: auth.session.userId,
    },
  });
  await logActivity({
    userId: auth.session.userId,
    action: "CREATE",
    entityType: "MEDIA",
    entityId: item.id,
    details: `Added video "${item.title}"`,
  });
  return NextResponse.json({ item }, { status: 201 });
}
