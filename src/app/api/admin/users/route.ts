import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireApiAuth } from "@/lib/auth";
import { userSchema } from "@/lib/validators";
import { generateSlug } from "@/lib/slug";
import { logActivity } from "@/lib/activity-log";

export async function GET() {
  const auth = await requireApiAuth();
  if (!auth.session) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (auth.session.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const [users, roles] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        email: true,
        avatarUrl: true,
        bio: true,
        isActive: true,
        roleId: true,
        role: { select: { id: true, name: true, label: true } },
        createdAt: true,
        _count: { select: { news: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ]);
  return NextResponse.json({ items: users, roles });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.session || auth.session.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json();
  const parsed = userSchema.safeParse(body);
  if (!parsed.success || !parsed.data.password) {
    return NextResponse.json(
      { error: parsed.success ? "Password is required for new users" : parsed.error.issues[0]?.message },
      { status: 400 }
    );
  }
  const d = parsed.data;
  const email = d.email.trim().toLowerCase();
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    return NextResponse.json({ error: "Email already exists" }, { status: 409 });
  }

  const baseSlug = generateSlug(d.name);
  let slug = baseSlug;
  let i = 1;
  while (await prisma.user.findUnique({ where: { slug }, select: { id: true } })) {
    slug = `${baseSlug}-${i++}`;
  }

  const created = await prisma.user.create({
    data: {
      name: d.name.trim(),
      slug,
      email,
      passwordHash: await hashPassword(d.password!),
      roleId: d.roleId,
      bio: d.bio?.trim() || null,
      avatarUrl: d.avatarUrl?.trim() || null,
      isActive: d.isActive,
    },
    select: {
      id: true,
      name: true,
      email: true,
      slug: true,
      isActive: true,
      role: { select: { id: true, name: true, label: true } },
    },
  });

  await logActivity({
    userId: auth.session.userId,
    action: "CREATE",
    entityType: "USER",
    entityId: created.id,
    details: `Created user ${created.email}`,
  });

  return NextResponse.json({ item: created }, { status: 201 });
}
