import Link from "next/link";
import { BookOpen, ClipboardList, ScanLine, TrendingUp, Users } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";
import { StatCard } from "@/components/StatCard";
import { requireAuth } from "@/lib/auth";
import { formatDate } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { getDashboardStats } from "@/services/dashboard";

export default async function DashboardPage() {
  const session = await requireAuth();
  const stats = await getDashboardStats(session);

  const [recentMaterials, recentAssignments] = await Promise.all([
    prisma.material.findMany({
      where:
        session.role === "TEACHER" && session.teacherId ? { teacherId: session.teacherId } : {},
      include: { class: true, subject: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.assignment.findMany({
      where:
        session.role === "TEACHER" && session.teacherId ? { teacherId: session.teacherId } : {},
      include: { class: true, subject: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  return (
    <DashboardShell session={session}>
      <PageHeader
        title={session.role === "ADMIN" ? "Dashboard Admin" : "Dashboard Guru"}
        description="Ringkasan operasional sekolah untuk demo MVP EduAI."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Kelas" value={stats.classes} icon={<Users className="h-5 w-5" />} />
        <StatCard
          label="Siswa"
          value={stats.students}
          hint={session.role === "TEACHER" ? "Dalam kelas yang diajar" : "Total data siswa"}
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Tugas"
          value={stats.assignments}
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <StatCard
          label="Absen Hari Ini"
          value={stats.attendanceToday}
          icon={<ScanLine className="h-5 w-5" />}
        />
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {session.role === "ADMIN" ? (
          <>
            <StatCard label="Guru" value={stats.teachers} icon={<Users className="h-5 w-5" />} />
            <StatCard
              label="Mapel"
              value={stats.subjects}
              icon={<BookOpen className="h-5 w-5" />}
            />
          </>
        ) : null}
        <StatCard label="Materi" value={stats.materials} icon={<BookOpen className="h-5 w-5" />} />
        <StatCard
          label="Rata-rata Nilai"
          value={stats.averageScore || "-"}
          icon={<TrendingUp className="h-5 w-5" />}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <SectionCard title="Materi Terbaru" description="Materi yang baru dibuat oleh guru.">
          <div className="space-y-3">
            {recentMaterials.map((material) => (
              <div
                key={material.id}
                className="flex items-start justify-between gap-4 rounded-lg border border-slate-100 bg-slate-50 p-3"
              >
                <div>
                  <p className="font-medium text-slate-950">{material.title}</p>
                  <p className="text-sm text-slate-500">
                    {material.subject.name} - {material.class.name}
                  </p>
                </div>
                <span className="text-xs text-slate-500">{formatDate(material.createdAt)}</span>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Tugas Terbaru" description="Daftar tugas aktif untuk kelas.">
          <div className="space-y-3">
            {recentAssignments.map((assignment) => (
              <div
                key={assignment.id}
                className="flex items-start justify-between gap-4 rounded-lg border border-slate-100 bg-slate-50 p-3"
              >
                <div>
                  <p className="font-medium text-slate-950">{assignment.title}</p>
                  <p className="text-sm text-slate-500">
                    {assignment.subject.name} - {assignment.class.name}
                  </p>
                </div>
                <span className="text-xs text-slate-500">{formatDate(assignment.dueDate)}</span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="mt-6 rounded-lg border border-blue-100 bg-blue-50 p-5">
        <p className="font-semibold text-blue-950">Alur demo cepat</p>
        <div className="mt-3 flex flex-wrap gap-3">
          <Link className="rounded-lg bg-white px-3 py-2 text-sm font-medium text-blue-700" href="/materials/create">
            Buat Materi
          </Link>
          <Link className="rounded-lg bg-white px-3 py-2 text-sm font-medium text-blue-700" href="/assignments/create">
            Buat Tugas
          </Link>
          <Link className="rounded-lg bg-white px-3 py-2 text-sm font-medium text-blue-700" href="/attendance">
            Scan Absensi
          </Link>
          <Link className="rounded-lg bg-white px-3 py-2 text-sm font-medium text-blue-700" href="/classes/insight">
            Insight Kelas
          </Link>
        </div>
      </div>
    </DashboardShell>
  );
}
