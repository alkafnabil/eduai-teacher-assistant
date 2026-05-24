import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/DashboardShell";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";
import { SubmitButton } from "@/components/SubmitButton";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function CreateMaterialPage() {
  const session = await requireAuth();

  async function createMaterial(formData: FormData) {
    "use server";

    const auth = await requireAuth();
    const title = String(formData.get("title") || "").trim();
    const content = String(formData.get("content") || "").trim();
    const classId = String(formData.get("classId") || "");
    const subjectId = String(formData.get("subjectId") || "");
    const selectedTeacherId = String(formData.get("teacherId") || "");

    if (!title || !content || !classId || !subjectId) {
      return;
    }

    const teacherId = auth.role === "TEACHER" ? auth.teacherId : selectedTeacherId;

    if (!teacherId) {
      return;
    }

    await prisma.material.create({
      data: {
        title,
        content,
        classId,
        subjectId,
        teacherId,
      },
    });

    redirect("/materials");
  }

  const [classes, subjects, teachers] = await Promise.all([
    prisma.class.findMany({
      where: session.role === "TEACHER" && session.teacherId ? { teacherId: session.teacherId } : {},
      orderBy: { name: "asc" },
    }),
    prisma.subject.findMany({ orderBy: { name: "asc" } }),
    prisma.teacher.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <DashboardShell session={session}>
      <PageHeader title="Create Material Page" description="Form sederhana untuk materi pembelajaran." />

      <SectionCard title="Materi Baru">
        <form action={createMaterial} className="grid gap-4 xl:grid-cols-2">
          <div className="xl:col-span-2">
            <label className="text-sm font-medium text-slate-700">Judul Materi</label>
            <input
              name="title"
              placeholder="Contoh: Pecahan dan Operasi Dasar"
              className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">Kelas</label>
            <select
              name="classId"
              defaultValue=""
              className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
            >
              <option value="" disabled>
                Pilih kelas
              </option>
              {classes.map((classData) => (
                <option key={classData.id} value={classData.id}>
                  {classData.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">Mata Pelajaran</label>
            <select
              name="subjectId"
              defaultValue=""
              className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
            >
              <option value="" disabled>
                Pilih mapel
              </option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </div>

          {session.role === "ADMIN" ? (
            <div className="xl:col-span-2">
              <label className="text-sm font-medium text-slate-700">Guru</label>
              <select
                name="teacherId"
                defaultValue=""
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
              >
                <option value="" disabled>
                  Pilih guru
                </option>
                {teachers.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.name}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div className="xl:col-span-2">
            <label className="text-sm font-medium text-slate-700">Isi Materi</label>
            <textarea
              name="content"
              rows={10}
              placeholder="Tulis isi materi pembelajaran..."
              className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm leading-6"
            />
          </div>

          <div className="xl:col-span-2">
            <SubmitButton>Simpan Materi</SubmitButton>
          </div>
        </form>
      </SectionCard>
    </DashboardShell>
  );
}
