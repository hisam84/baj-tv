import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireApiAuth } from "@/lib/auth";
import { userSchema } from "@/lib/validators";
import { logActivity } from "@/lib/activity-log";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth();
  if (!auth.session || auth.session.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await context.params;
  const body = await req.json();
  const parsed = userSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid data" },
      { status: 400 }
    );
  }
  const d = parsed.data;
  const data: Record<string, unknown> = {
    name: d.name.trim(),
    email: d.email.trim().toLowerCase(),
    roleId: d.roleId,
    bio: d.bio?.trim() || null,
    avatarUrl: d.avatarUrl?.trim() || null,
    isActive: d.isActive,
  };
  if (d.password && d.password.trim().length >= 6) {
    data.passwordHash = await hashPassword(d.password);
  }

  const updated = await prisma.user.update({
    where: { id },
    data,
    select: {
      id: true,
      name: true,
      email: true,
      isActive: true,
      role: { select: { id: true, name: true, label: true } },
    },
  });

  await logActivity({
    userId: auth.session.userId,
    action: "UPDATE",
    entityType: "USER",
    entityId: id,
    details: `Updated user ${updated.email}`,
  });

  return NextResponse.json({ item: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth();
  if (!auth.session || auth.session.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await context.params;
  if (id === auth.session.userId) {
    return NextResponse.json(
      { error: "You cannot delete your own account." },
      { status: 400 }
    );
  }
  await prisma.user.delete({ where: { id } });
  await logActivity({
    userId: auth.session.userId,
    action: "DELETE",
    entityType: "USER",
    entityId: id,
    details: `Deleted user ${id}`,
  });
  return NextResponse.json({ ok: true });
}
