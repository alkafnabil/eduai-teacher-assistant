import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";
import { requireAuth } from "@/lib/auth";
import { formatDate, formatDateTime } from "@/lib/dates";
import { prisma } from "@/lib/prisma";

export default async function AttendanceReportPage() {
  const session = await requireAuth();

  const attendance = await prisma.attendance.findMany({
    where:
      session.role === "TEACHER" && session.teacherId
        ? { class: { teacherId: session.teacherId } }
        : {},
    include: {
      student: true,
      class: true,
      teacher: true,
    },
    orderBy: [{ date: "desc" }, { scannedAt: "desc" }],
    take: 100,
  });

  return (
    <DashboardShell session={session}>
      <PageHeader
        title="Attendance Report Page"
        description="Rekap absensi QR terbaru untuk admin dan guru."
      />

      <SectionCard title="Rekap Absensi">
        {attendance.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-3 pr-4 font-medium">Tanggal</th>
                  <th className="py-3 pr-4 font-medium">Siswa</th>
                  <th className="py-3 pr-4 font-medium">Kelas</th>
                  <th className="py-3 pr-4 font-medium">Guru</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 pr-4 font-medium">Waktu Scan</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100">
                    <td className="py-3 pr-4 text-slate-600">{formatDate(item.date)}</td>
                    <td className="py-3 pr-4 font-medium text-slate-900">{item.student.name}</td>
                    <td className="py-3 pr-4 text-slate-600">{item.class.name}</td>
                    <td className="py-3 pr-4 text-slate-600">{item.teacher?.name || "-"}</td>
                    <td className="py-3 pr-4 text-slate-600">{item.status}</td>
                    <td className="py-3 pr-4 text-slate-600">{formatDateTime(item.scannedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="Belum ada absensi" />
        )}
      </SectionCard>
    </DashboardShell>
  );
}
