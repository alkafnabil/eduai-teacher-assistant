import bcrypt from "bcryptjs";
import { createSession } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = String(body?.email || "").toLowerCase().trim();
  const password = String(body?.password || "");

  if (!email || !password) {
    return jsonError("Email dan password wajib diisi.", 422);
  }

  const user = await prisma.user.findUnique({
    where: { email },
    include: { teacher: true },
  });

  if (!user) {
    return jsonError("Email atau password salah.", 401);
  }

  const passwordValid = await bcrypt.compare(password, user.passwordHash);

  if (!passwordValid) {
    return jsonError("Email atau password salah.", 401);
  }

  await createSession({
    userId: user.id,
    teacherId: user.teacher?.id,
    name: user.name,
    email: user.email,
    role: user.role,
  });

  return jsonOk({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
}
