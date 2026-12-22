import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

export const SESSION_COOKIE_NAME = "bajtv_session";

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET environment variable must be set in production.");
    }
    return new TextEncoder().encode("baj-tv-local-dev-only-secret");
  }
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: string;
  permissions: Record<string, boolean>;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.userId || !payload.email || !payload.role) return null;
    return {
      userId: String(payload.userId),
      email: String(payload.email),
      name: String(payload.name ?? ""),
      role: String(payload.role),
      permissions:
        typeof payload.permissions === "object" && payload.permissions
          ? (payload.permissions as Record<string, boolean>)
          : {},
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      slug: true,
      email: true,
      avatarUrl: true,
      bio: true,
      isActive: true,
      role: {
        select: { id: true, name: true, label: true, permissions: true },
      },
    },
  });
  if (!user || !user.isActive) return null;
  return user;
}

export function hasPermission(
  session: SessionPayload | null,
  permission: string
): boolean {
  if (!session) return false;
  if (session.role === "SUPER_ADMIN") return true;
  if (session.permissions["*"]) return true;
  return Boolean(session.permissions[permission]);
}

export async function requireApiAuth(permission?: string) {
  const session = await getSession();
  if (!session) {
    return { session: null, error: "Unauthorized", status: 401 as const };
  }

  // Re-verify active status and fresh role/permissions from DB so revocations take effect immediately
  const dbUser = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      email: true,
      name: true,
      isActive: true,
      role: { select: { name: true, permissions: true } },
    },
  });

  if (!dbUser || !dbUser.isActive) {
    return { session: null, error: "Unauthorized", status: 401 as const };
  }

  let freshPermissions: Record<string, boolean> = {};
  try {
    freshPermissions = JSON.parse(dbUser.role.permissions) as Record<string, boolean>;
  } catch {
    freshPermissions = {};
  }

  const freshSession: SessionPayload = {
    userId: dbUser.id,
    email: dbUser.email,
    name: dbUser.name,
    role: dbUser.role.name,
    permissions: freshPermissions,
  };

  if (permission && !hasPermission(freshSession, permission)) {
    return { session: null, error: "Forbidden", status: 403 as const };
  }
  return { session: freshSession, error: null, status: 200 as const };
}
