import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { getAdDisplaySettings, DEFAULT_AD_DISPLAY_SETTINGS } from "@/lib/settings";
import { logActivity } from "@/lib/activity-log";

const adDisplaySettingsSchema = z.object({
  HEADER_BANNER: z.coerce.number().int().min(1).max(10).default(1),
  SIDEBAR_TOP: z.coerce.number().int().min(1).max(10).default(1),
  SIDEBAR_MID: z.coerce.number().int().min(1).max(10).default(1),
  HOME_MID: z.coerce.number().int().min(1).max(10).default(1),
  ARTICLE_INLINE: z.coerce.number().int().min(1).max(10).default(1),
  FOOTER_BANNER: z.coerce.number().int().min(1).max(10).default(1),
  PHOTOCARD_BOTTOM: z.coerce.number().int().min(1).max(50).default(10),
});

export async function GET() {
  const auth = await requireApiAuth("ads");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const settings = await getAdDisplaySettings();
  return NextResponse.json({ settings });
}

export async function PUT(req: NextRequest) {
  const auth = await requireApiAuth("ads");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const body = await req.json();
  const parsed = adDisplaySettingsSchema.safeParse({
    ...DEFAULT_AD_DISPLAY_SETTINGS,
    ...(typeof body === "object" && body !== null ? body : {}),
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid ad display settings" },
      { status: 400 }
    );
  }

  await prisma.siteSetting.upsert({
    where: { key: "ads_display" },
    update: { value: JSON.stringify(parsed.data) },
    create: { key: "ads_display", value: JSON.stringify(parsed.data) },
  });

  await logActivity({
    userId: auth.session.userId,
    action: "UPDATE",
    entityType: "SETTING",
    entityId: "ads_display",
    details: "Updated ad display limits per position",
  });

  return NextResponse.json({ settings: parsed.data });
}
