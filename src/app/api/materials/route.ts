import { jsonError, jsonOk, requireApiSession } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const { session, response } = await requireApiSession();

  if (response) {
    return response;
  }

  const body = await request.json().catch(() => null);
  const title = String(body?.title || "").trim();
  const content = String(body?.content || "").trim();
  const classId = String(body?.classId || "");
  const subjectId = String(body?.subjectId || "");
  const teacherId =
    session.role === "TEACHER" ? session.teacherId : String(body?.teacherId || "").trim();

  if (!title || !content || !classId || !subjectId || !teacherId) {
    return jsonError("Data materi belum lengkap.", 422);
  }

  const material = await prisma.material.create({
    data: {
      title,
      content,
      classId,
      subjectId,
      teacherId,
    },
  });

  return jsonOk({ material }, 201);
}
