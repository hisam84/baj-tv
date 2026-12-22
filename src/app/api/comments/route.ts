import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { commentSubmitSchema } from "@/lib/validators";
import { verifyCaptchaToken } from "@/lib/captcha";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = commentSubmitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "সঠিক তথ্য দিন।" },
        { status: 400 }
      );
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";

    const rate = checkRateLimit(`comment:${ip}`, 5, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "অনেক দ্রুত মন্তব্য জমা দিচ্ছেন। কিছুক্ষণ পর আবার চেষ্টা করুন।" },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const captcha = await verifyCaptchaToken(parsed.data.captchaToken, ip);
    if (!captcha.ok) {
      return NextResponse.json(
        { error: "নিরাপত্তা যাচাইকরণ ব্যর্থ হয়েছে। আবার চেষ্টা করুন।" },
        { status: 400 }
      );
    }

    const news = await prisma.news.findUnique({
      where: { id: parsed.data.newsId },
      select: { id: true, status: true },
    });
    if (!news || news.status !== "PUBLISHED") {
      return NextResponse.json(
        { error: "সংবাদটি পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    const comment = await prisma.comment.create({
      data: {
        newsId: news.id,
        authorName: parsed.data.authorName.trim(),
        authorEmail: parsed.data.authorEmail.trim().toLowerCase(),
        content: parsed.data.content.trim(),
        status: "PENDING",
        ipAddress: ip,
      },
      select: {
        id: true,
        authorName: true,
        content: true,
        status: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        comment,
        message: "আপনার মন্তব্য জমা হয়েছে। সম্পাদকের অনুমোদনের পর তা প্রকাশিত হবে।",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Comment submit error:", err);
    return NextResponse.json(
      { error: "মন্তব্য জমা দিতে সমস্যা হয়েছে।" },
      { status: 500 }
    );
  }
}
