import { jsonError, jsonOk, requireApiSession } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { generateQuestions } from "@/services/ai";

export async function POST(request: Request) {
  const { session, response } = await requireApiSession();

  if (response) {
    return response;
  }

  const body = await request.json().catch(() => null);
  const assignmentId = String(body?.assignmentId || "");
  const kind = String(body?.kind || "mcq") as "mcq" | "essay";

  if (!assignmentId) {
    return jsonError("assignmentId wajib diisi.", 422);
  }

  if (kind !== "mcq" && kind !== "essay") {
    return jsonError("kind harus mcq atau essay.", 422);
  }

  if (session.role === "TEACHER" && session.teacherId) {
    const assignment = await prisma.assignment.findFirst({
      where: { id: assignmentId, teacherId: session.teacherId },
    });

    if (!assignment) {
      return jsonError("Tugas tidak ditemukan.", 404);
    }
  }

  const output = await generateQuestions(assignmentId, kind, session.userId);

  return jsonOk({ output });
}
