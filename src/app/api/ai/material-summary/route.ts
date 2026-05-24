import { jsonError, jsonOk, requireApiSession } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { generateMaterialSummary, generateSimpleExplanation } from "@/services/ai";

export async function POST(request: Request) {
  const { session, response } = await requireApiSession();

  if (response) {
    return response;
  }

  const body = await request.json().catch(() => null);
  const materialId = String(body?.materialId || "");
  const mode = String(body?.mode || "summary");

  if (!materialId) {
    return jsonError("materialId wajib diisi.", 422);
  }

  if (session.role === "TEACHER" && session.teacherId) {
    const material = await prisma.material.findFirst({
      where: { id: materialId, teacherId: session.teacherId },
    });

    if (!material) {
      return jsonError("Materi tidak ditemukan.", 404);
    }
  }

  const output =
    mode === "simple"
      ? await generateSimpleExplanation(materialId, session.userId)
      : await generateMaterialSummary(materialId, session.userId);

  return jsonOk({ output });
}
