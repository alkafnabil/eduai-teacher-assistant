import Link from "next/link";
import { revalidatePath } from "next/cache";
import { Plus, Sparkles } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";
import { SubmitButton } from "@/components/SubmitButton";
import { requireAuth } from "@/lib/auth";
import { formatDate } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { generateMaterialSummary, generateSimpleExplanation } from "@/services/ai";

export default async function MaterialsPage() {
  const session = await requireAuth();

  async function generateSummaryAction(formData: FormData) {
    "use server";

    const auth = await requireAuth();
    const materialId = String(formData.get("materialId") || "");

    if (!materialId) {
      return;
    }

    if (auth.role === "TEACHER" && auth.teacherId) {
      const material = await prisma.material.findFirst({
        where: { id: materialId, teacherId: auth.teacherId },
      });

      if (!material) {
        return;
      }
    }

    await generateMaterialSummary(materialId, auth.userId);
    revalidatePath("/materials");
  }

  async function generateSimpleAction(formData: FormData) {
    "use server";

    const auth = await requireAuth();
    const materialId = String(formData.get("materialId") || "");

    if (!materialId) {
      return;
    }

    if (auth.role === "TEACHER" && auth.teacherId) {
      const material = await prisma.material.findFirst({
        where: { id: materialId, teacherId: auth.teacherId },
      });

      if (!material) {
        return;
      }
    }

    await generateSimpleExplanation(materialId, auth.userId);
    revalidatePath("/materials");
  }

  const materials = await prisma.material.findMany({
    where: session.role === "TEACHER" && session.teacherId ? { teacherId: session.teacherId } : {},
    include: {
      teacher: true,
      class: true,
      subject: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <DashboardShell session={session}>
      <PageHeader
        title="Materials Page"
        description="Buat materi dan generate ringkasan dengan AI mock."
        action={
          <Link
            href="/materials/create"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Buat Materi
          </Link>
        }
      />

      <SectionCard title="Daftar Materi">
        {materials.length ? (
          <div className="space-y-4">
            {materials.map((material) => (
              <article
                key={material.id}
                className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-950">{material.title}</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      {material.subject.name} - {material.class.name} - {material.teacher.name} -{" "}
                      {formatDate(material.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <form action={generateSummaryAction}>
                      <input type="hidden" name="materialId" value={material.id} />
                      <SubmitButton pendingText="Generate...">Ringkasan AI</SubmitButton>
                    </form>
                    <form action={generateSimpleAction}>
                      <input type="hidden" name="materialId" value={material.id} />
                      <button
                        type="submit"
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-blue-200 bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 shadow-sm hover:bg-blue-50"
                      >
                        <Sparkles className="h-4 w-4" />
                        Penjelasan
                      </button>
                    </form>
                  </div>
                </div>

                <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-700">
                  {material.content}
                </p>

                {material.summary ? (
                  <div className="mt-4 rounded-lg bg-blue-50 p-4 text-sm text-blue-950">
                    <p className="font-semibold">Ringkasan AI</p>
                    <p className="mt-1 leading-6">{material.summary}</p>
                  </div>
                ) : null}

                {material.simpleExplanation ? (
                  <div className="mt-3 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-950">
                    <p className="font-semibold">Penjelasan Sederhana</p>
                    <p className="mt-1 leading-6">{material.simpleExplanation}</p>
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="Belum ada materi" description="Buat materi pertama untuk kelas." />
        )}
      </SectionCard>
    </DashboardShell>
  );
}
