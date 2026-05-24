import { jsonError, jsonOk, requireApiSession } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const { session, response } = await requireApiSession();

  if (response) {
    return response;
  }

  const body = await request.json().catch(() => null);
  const title = String(body?.title || "").trim();
  const description = String(body?.description || "").trim();
  const classId = String(body?.classId || "");
  const subjectId = String(body?.subjectId || "");
  const teacherId =
    session.role === "TEACHER" ? session.teacherId : String(body?.teacherId || "").trim();
  const type = String(body?.type || "TASK") as "TASK" | "QUIZ" | "ESSAY";
  const dueDate = body?.dueDate ? new Date(body.dueDate) : null;

  if (!title || !description || !classId || !subjectId || !teacherId) {
    return jsonError("Data tugas belum lengkap.", 422);
  }

  const assignment = await prisma.assignment.create({
    data: {
      title,
      description,
      classId,
      subjectId,
      teacherId,
      type,
      dueDate,
    },
  });

  return jsonOk({ assignment }, 201);
}
