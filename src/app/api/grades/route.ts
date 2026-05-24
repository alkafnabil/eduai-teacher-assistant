import { jsonError, jsonOk, requireApiSession } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const { session, response } = await requireApiSession(["TEACHER"]);

  if (response) {
    return response;
  }

  const body = await request.json().catch(() => null);
  const submissionId = String(body?.submissionId || "");
  const score = Number(body?.score);
  const feedback = String(body?.feedback || "").trim();

  if (!session.teacherId || !submissionId || Number.isNaN(score)) {
    return jsonError("Data nilai belum lengkap.", 422);
  }

  const submission = await prisma.submission.findFirst({
    where: {
      id: submissionId,
      assignment: {
        teacherId: session.teacherId,
      },
    },
  });

  if (!submission) {
    return jsonError("Submission tidak ditemukan.", 404);
  }

  const grade = await prisma.grade.upsert({
    where: { submissionId },
    create: {
      submissionId,
      teacherId: session.teacherId,
      score,
      feedback,
    },
    update: {
      score,
      feedback,
    },
  });

  await prisma.submission.update({
    where: { id: submissionId },
    data: { status: "GRADED" },
  });

  return jsonOk({ grade });
}
