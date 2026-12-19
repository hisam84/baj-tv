import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { newsId?: string };
    if (!body.newsId) {
      return NextResponse.json({ error: "newsId required" }, { status: 400 });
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
