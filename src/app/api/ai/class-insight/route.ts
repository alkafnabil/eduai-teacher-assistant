import { jsonError, jsonOk, requireApiSession } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { generateClassInsight } from "@/services/ai";

export async function POST(request: Request) {
  const { session, response } = await requireApiSession();

  if (response) {
    return response;
  }

  const body = await request.json().catch(() => null);
  const classId = String(body?.classId || "");

  if (!classId) {
    return jsonError("classId wajib diisi.", 422);
  }

  if (session.role === "TEACHER" && session.teacherId) {
    const classData = await prisma.class.findFirst({
      where: { id: classId, teacherId: session.teacherId },
    });

    if (!classData) {
      return jsonError("Kelas tidak ditemukan.", 404);
    }
  }

  const output = await generateClassInsight(classId, session.userId);

  return jsonOk({ output });
}
