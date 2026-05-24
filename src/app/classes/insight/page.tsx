import { ClassInsightGenerator } from "@/components/ClassInsightGenerator";
import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function ClassInsightPage() {
  const session = await requireAuth();

  const classes = await prisma.class.findMany({
    where: session.role === "TEACHER" && session.teacherId ? { teacherId: session.teacherId } : {},
    include: {
      students: true,
    },
    orderBy: { name: "asc" },
  });

  return (
    <DashboardShell session={session}>
      <PageHeader
        title="Class Insight Page"
        description="Insight sederhana berdasarkan absensi, submission, dan nilai."
      />

      <SectionCard title="Insight Kelas AI">
        {classes.length ? (
          <ClassInsightGenerator
            classes={classes.map((classData) => ({
              id: classData.id,
              name: classData.name,
              studentCount: classData.students.length,
            }))}
          />
        ) : (
          <EmptyState title="Belum ada kelas" />
        )}
      </SectionCard>
    </DashboardShell>
  );
}
