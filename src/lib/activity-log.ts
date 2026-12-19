import { prisma } from "./prisma";

export async function logActivity(params: {
  userId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: string | null;
}) {
  try {
    await prisma.activityLog.create({
      data: {
        userId: params.userId ?? null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        details: params.details ?? null,
      },
    });
  } catch {
    // Never break the primary operation because of audit logging
  }
}

export async function logLoginAttempt(params: {
  userId?: string | null;
  email: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  status: "SUCCESS" | "FAILED";
}) {
  try {
    await prisma.loginHistory.create({
      data: {
        userId: params.userId ?? null,
        email: params.email,
        ipAddress: params.ipAddress ?? null,
        userAgent: params.userAgent ?? null,
        status: params.status,
      },
    });
  } catch {
    // ignore audit error
  }
}
