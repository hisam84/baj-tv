import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteBaseUrl, resolveAbsoluteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const baseUrl = getSiteBaseUrl();

  const article = await prisma.news.findUnique({
    where: { id },
    select: { featuredImage: true, status: true },
  });

  const img = article?.status === "PUBLISHED" ? article.featuredImage?.trim() : null;

  if (!img) {
    return NextResponse.redirect(resolveAbsoluteUrl("/logo.png", baseUrl), 307);
  }

  const dataMatch = img.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (dataMatch) {
    const mimeType = dataMatch[1];
    const buffer = Buffer.from(dataMatch[2], "base64");
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": mimeType,
        "Content-Length": String(buffer.length),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }

  return NextResponse.redirect(resolveAbsoluteUrl(img, baseUrl), 307);
}
