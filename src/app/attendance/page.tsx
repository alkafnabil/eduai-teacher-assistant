import { AttendanceScanner } from "@/components/AttendanceScanner";
import { DashboardShell } from "@/components/DashboardShell";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AttendancePage() {
  const session = await requireAuth();
  const sampleStudents = await prisma.student.findMany({
    where:
      session.role === "TEACHER" && session.teacherId
        ? { class: { teacherId: session.teacherId } }
        : {},
    include: { class: true },
    orderBy: { name: "asc" },
    take: 5,
  });

  return (
    <DashboardShell session={session}>
      <PageHeader
        title="Attendance QR Scanner Page"
        description="Scan QR siswa melalui kamera web, atau input token manual untuk demo."
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <SectionCard title="Scanner Kamera">
          <AttendanceScanner />
        </SectionCard>

        <SectionCard title="Token Demo" description="Gunakan token ini jika kamera tidak tersedia.">
          <div className="space-y-3">
            {sampleStudents.map((student) => (
              <div key={student.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <p className="font-medium text-slate-900">{student.name}</p>
                <p className="text-sm text-slate-500">{student.class.name}</p>
                <p className="mt-2 break-all rounded bg-white px-2 py-1 font-mono text-xs text-slate-700">
                  {student.qrToken}
                </p>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </DashboardShell>
  );
}
