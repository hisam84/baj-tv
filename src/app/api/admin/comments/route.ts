import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth("comments");
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const status = new URL(req.url).searchParams.get("status");
  const where =
    status && ["PENDING", "APPROVED", "SPAM"].includes(status)
      ? { status }
      : {};

  const items = await prisma.comment.findMany({
    where,
    include: {
      news: { select: { id: true, title: true, slug: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ items });
}
