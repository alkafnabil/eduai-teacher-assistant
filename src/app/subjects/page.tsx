import { revalidatePath } from "next/cache";
import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";
import { SubmitButton } from "@/components/SubmitButton";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function SubjectsPage() {
  const session = await requireAuth(["ADMIN"]);

  async function createSubject(formData: FormData) {
    "use server";

    await requireAuth(["ADMIN"]);
    const name = String(formData.get("name") || "").trim();
    const code = String(formData.get("code") || "").trim().toUpperCase();

    if (!name || !code) {
      return;
    }

    await prisma.subject.create({
      data: { name, code },
    });

    revalidatePath("/subjects");
  }

  const subjects = await prisma.subject.findMany({
    include: {
      materials: true,
      assignments: true,
    },
    orderBy: { name: "asc" },
  });

  return (
    <DashboardShell session={session}>
      <PageHeader title="Kelola Mata Pelajaran" description="Data subject untuk materi dan tugas." />

      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <SectionCard title="Tambah Mapel">
          <form action={createSubject} className="space-y-4">
            <input
              name="name"
              placeholder="Nama mapel"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
            />
            <input
              name="code"
              placeholder="Kode, contoh: MTK"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
            />
            <SubmitButton>Tambah Mapel</SubmitButton>
          </form>
        </SectionCard>

        <SectionCard title="Daftar Mapel">
          {subjects.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-3 pr-4 font-medium">Kode</th>
                    <th className="py-3 pr-4 font-medium">Nama</th>
                    <th className="py-3 pr-4 font-medium">Materi</th>
                    <th className="py-3 pr-4 font-medium">Tugas</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((subject) => (
                    <tr key={subject.id} className="border-b border-slate-100">
                      <td className="py-3 pr-4 font-semibold text-slate-900">{subject.code}</td>
                      <td className="py-3 pr-4 text-slate-600">{subject.name}</td>
                      <td className="py-3 pr-4 text-slate-600">{subject.materials.length}</td>
                      <td className="py-3 pr-4 text-slate-600">{subject.assignments.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState title="Belum ada mata pelajaran" />
          )}
        </SectionCard>
      </div>
    </DashboardShell>
  );
}
