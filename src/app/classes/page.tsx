import { revalidatePath } from "next/cache";
import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";
import { SubmitButton } from "@/components/SubmitButton";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function ClassesPage() {
  const session = await requireAuth();

  async function createClass(formData: FormData) {
    "use server";

    await requireAuth(["ADMIN"]);
    const name = String(formData.get("name") || "").trim();
    const gradeLevel = String(formData.get("gradeLevel") || "").trim();
    const academicYear = String(formData.get("academicYear") || "").trim();
    const teacherId = String(formData.get("teacherId") || "") || null;

    if (!name || !gradeLevel || !academicYear) {
      return;
    }

    await prisma.class.create({
      data: { name, gradeLevel, academicYear, teacherId },
    });

    revalidatePath("/classes");
  }

  const [classes, teachers] = await Promise.all([
    prisma.class.findMany({
      where: session.role === "TEACHER" && session.teacherId ? { teacherId: session.teacherId } : {},
      include: {
        teacher: true,
        students: true,
        assignments: true,
      },
      orderBy: { name: "asc" },
    }),
    prisma.teacher.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <DashboardShell session={session}>
      <PageHeader
        title="Classes Management"
        description={
          session.role === "ADMIN"
            ? "Kelola kelas dan wali/guru pengampu."
            : "Daftar kelas yang diajar."
        }
      />

      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        {session.role === "ADMIN" ? (
          <SectionCard title="Tambah Kelas">
            <form action={createClass} className="space-y-4">
              <input
                name="name"
                placeholder="Nama kelas"
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
              />
              <input
                name="gradeLevel"
                placeholder="Tingkat, contoh: 7"
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
              />
              <input
                name="academicYear"
                placeholder="Tahun ajaran, contoh: 2025/2026"
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
              />
              <select
                name="teacherId"
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                defaultValue=""
              >
                <option value="">Tanpa guru</option>
                {teachers.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.name}
                  </option>
                ))}
              </select>
              <SubmitButton>Tambah Kelas</SubmitButton>
            </form>
          </SectionCard>
        ) : null}

        <SectionCard title="Daftar Kelas">
          {classes.length ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {classes.map((classData) => (
                <div
                  key={classData.id}
                  className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <p className="text-lg font-semibold text-slate-950">{classData.name}</p>
                  <p className="text-sm text-slate-500">
                    Tingkat {classData.gradeLevel} - {classData.academicYear}
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-lg bg-slate-50 p-3">
                      <p className="text-slate-500">Siswa</p>
                      <p className="text-xl font-semibold">{classData.students.length}</p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-3">
                      <p className="text-slate-500">Tugas</p>
                      <p className="text-xl font-semibold">{classData.assignments.length}</p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm text-slate-600">
                    Guru: {classData.teacher?.name || "-"}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="Belum ada kelas" />
          )}
        </SectionCard>
      </div>
    </DashboardShell>
  );
}
