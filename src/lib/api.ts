import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import type { AppRole } from "@/types/auth";

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function requireApiSession(roles?: AppRole[]) {
  const session = await getSession();

  if (!session) {
    return { session: null, response: jsonError("Unauthorized", 401) };
  }

  if (roles?.length && !roles.includes(session.role)) {
    return { session: null, response: jsonError("Forbidden", 403) };
  }

  return { session, response: null };
}
