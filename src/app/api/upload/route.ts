import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { saveUploadedImage } from "@/lib/storage";
import { logActivity } from "@/lib/activity-log";

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth("media");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const title = String(formData.get("title") || "").trim();
    const altText = String(formData.get("altText") || "").trim();
    const showInGallery = String(formData.get("showInGallery") ?? "true") === "true";
    const watermarkRequested = String(formData.get("watermark") ?? "false") === "true";
    const clientWatermarked = String(formData.get("clientWatermarked") ?? "false") === "true";
    const preserveGif = String(formData.get("preserveGif") ?? "false") === "true";
    const rawOriginalSize = Number(formData.get("originalSize") || 0);
    const originalSize =
      Number.isFinite(rawOriginalSize) && rawOriginalSize > 0
        ? Math.round(rawOriginalSize)
        : undefined;

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided" }, { status: 400 });
    }

    const stored = await saveUploadedImage(file, {
      reportedOriginalBytes: originalSize,
      watermark: watermarkRequested && !clientWatermarked,
      preserveGif,
    });

    const item = showInGallery
      ? await prisma.mediaItem.create({
          data: {
            title: title || file.name.replace(/\.[^.]+$/, ""),
            type: "IMAGE",
            url: stored.url,
            mimeType: stored.mimeType,
            width: stored.width,
            height: stored.height,
            sizeBytes: stored.sizeBytes,
            altText: altText || title || file.name,
            showInGallery: true,
            uploadedById: auth.session.userId,
          },
        })
      : null;

    await logActivity({
      userId: auth.session.userId,
      action: "UPLOAD",
      entityType: showInGallery ? "MEDIA" : "NEWS_IMAGE",
      entityId: item?.id ?? undefined,
      details: `Uploaded ${stored.mimeType === "image/gif" ? "GIF" : "WebP"} ${stored.url.startsWith("data:") ? stored.filename : stored.url} (${stored.sizeBytes}B, saved ${stored.savedPercent}%)`,
    });

    return NextResponse.json(
      {
        item,
        url: stored.url,
        stats: {
          originalBytes: stored.originalBytes,
          sizeBytes: stored.sizeBytes,
          savedPercent: stored.savedPercent,
          width: stored.width,
          height: stored.height,
          mimeType: stored.mimeType,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
