import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { newsId?: string };
    if (!body.newsId || typeof body.newsId !== "string") {
      return NextResponse.json({ error: "newsId required" }, { status: 400 });
    }
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const rate = checkRateLimit(`view:${ip}:${body.newsId}`, 1, 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json({ ok: true, throttled: true }, { status: 200 });
    }
    const updated = await prisma.news.update({
      where: { id: body.newsId },
      data: { viewCount: { increment: 1 } },
      select: { viewCount: true },
    });
    return NextResponse.json({ viewCount: updated.viewCount });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
