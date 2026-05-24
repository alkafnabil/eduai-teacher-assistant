import { revalidatePath } from "next/cache";
import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { QrCodeBadge } from "@/components/QrCodeBadge";
import { SectionCard } from "@/components/SectionCard";
import { SubmitButton } from "@/components/SubmitButton";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function StudentsPage() {
  const session = await requireAuth();

  async function createStudent(formData: FormData) {
    "use server";

    const auth = await requireAuth();
    const name = String(formData.get("name") || "").trim();
    const nis = String(formData.get("nis") || "").trim();
    const email = String(formData.get("email") || "").trim() || null;
    const classId = String(formData.get("classId") || "");
    const qrToken = String(formData.get("qrToken") || "").trim() || `EDUAI-${nis}-${Date.now()}`;

    if (!name || !nis || !classId) {
      return;
    }

    if (auth.role === "TEACHER" && auth.teacherId) {
      const classData = await prisma.class.findFirst({
        where: { id: classId, teacherId: auth.teacherId },
      });

      if (!classData) {
        return;
      }
    }

    await prisma.student.create({
      data: { name, nis, email, classId, qrToken },
    });

    revalidatePath("/students");
  }

  const [students, classes] = await Promise.all([
    prisma.student.findMany({
      where:
        session.role === "TEACHER" && session.teacherId
          ? { class: { teacherId: session.teacherId } }
          : {},
      include: { class: true },
      orderBy: { name: "asc" },
    }),
    prisma.class.findMany({
      where: session.role === "TEACHER" && session.teacherId ? { teacherId: session.teacherId } : {},
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <DashboardShell session={session}>
      <PageHeader title="Students Management" description="Data siswa dan token QR unik." />

      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <SectionCard title="Tambah Siswa" description="QR token dapat diisi manual atau otomatis.">
          <form action={createStudent} className="space-y-4">
            <input
              name="name"
              placeholder="Nama siswa"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
            />
            <input
              name="nis"
              placeholder="NIS"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
            />
            <input
              name="email"
              type="email"
              placeholder="Email opsional"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
            />
            <select
              name="classId"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
              defaultValue=""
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
            <input
              name="qrToken"
              placeholder="QR token opsional"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
            />
            <SubmitButton>Tambah Siswa</SubmitButton>
          </form>
        </SectionCard>

        <SectionCard title="Daftar Siswa">
          {students.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-3 pr-4 font-medium">Nama</th>
                    <th className="py-3 pr-4 font-medium">NIS</th>
                    <th className="py-3 pr-4 font-medium">Kelas</th>
                    <th className="py-3 pr-4 font-medium">Token</th>
                    <th className="py-3 pr-4 font-medium">QR</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id} className="border-b border-slate-100 align-top">
                      <td className="py-3 pr-4 font-medium text-slate-900">{student.name}</td>
                      <td className="py-3 pr-4 text-slate-600">{student.nis}</td>
                      <td className="py-3 pr-4 text-slate-600">{student.class.name}</td>
                      <td className="py-3 pr-4 text-slate-600">{student.qrToken}</td>
                      <td className="py-3 pr-4">
                        <QrCodeBadge value={student.qrToken} label={student.name} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState title="Belum ada siswa" />
          )}
        </SectionCard>
      </div>
    </DashboardShell>
  );
}
