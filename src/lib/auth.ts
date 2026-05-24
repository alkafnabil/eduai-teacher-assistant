import "server-only";

import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { AppRole, SessionUser } from "@/types/auth";

const SESSION_COOKIE = "eduai_session";
const MAX_AGE = 60 * 60 * 24 * 7;

function getSecret() {
  return process.env.JWT_SECRET || "dev-secret-change-me";
}

export async function createSession(session: SessionUser) {
  const token = jwt.sign(session, getSecret(), { expiresIn: MAX_AGE });
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (!token) {
    return null;
  }

  try {
    const payload = jwt.verify(token, getSecret()) as SessionUser;
    if (!payload.userId || !payload.email || !payload.role) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export async function requireAuth(roles?: AppRole[]) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (roles?.length && !roles.includes(session.role)) {
    redirect("/dashboard");
  }

  return session;
}
