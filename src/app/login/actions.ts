"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { createSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { LoginState } from "@/types/auth";

export async function loginAction(_: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") || "").toLowerCase().trim();
  const password = String(formData.get("password") || "");

  if (!email || !password) {
    return { error: "Email dan password wajib diisi." };
  }

  const user = await prisma.user.findUnique({
    where: { email },
    include: { teacher: true },
  });

  if (!user) {
    return { error: "Email atau password salah." };
  }

  const passwordValid = await bcrypt.compare(password, user.passwordHash);

  if (!passwordValid) {
    return { error: "Email atau password salah." };
  }

  await createSession({
    userId: user.id,
    teacherId: user.teacher?.id,
    name: user.name,
    email: user.email,
    role: user.role,
  });

  redirect("/dashboard");
}
