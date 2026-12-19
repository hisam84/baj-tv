import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activity-log";

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const key = new URL(req.url).searchParams.get("key");
  if (key) {
    const row = await prisma.siteSetting.findUnique({ where: { key } });
    return NextResponse.json({
      key,
      value: row?.value ? JSON.parse(row.value) : {},
    });
  }
  const rows = await prisma.siteSetting.findMany();
  const map: Record<string, unknown> = {};
  for (const r of rows) {
    try {
      map[r.key] = JSON.parse(r.value);
    } catch {
      map[r.key] = {};
    }
  }
  return NextResponse.json({ settings: map });
}

export async function PUT(req: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const body = (await req.json()) as { key?: string; value?: unknown };
  if (!body.key || !["general", "seo", "captcha"].includes(body.key)) {
    return NextResponse.json({ error: "Invalid setting key" }, { status: 400 });
  }
  if (body.key === "general" || body.key === "captcha") {
    if (auth.session.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  await prisma.siteSetting.upsert({
    where: { key: body.key },
    update: { value: JSON.stringify(body.value ?? {}) },
    create: { key: body.key, value: JSON.stringify(body.value ?? {}) },
  });

  await logActivity({
    userId: auth.session.userId,
    action: "UPDATE",
    entityType: "SETTING",
    entityId: body.key,
    details: `Updated ${body.key} settings`,
  });

  return NextResponse.json({ ok: true });
}
