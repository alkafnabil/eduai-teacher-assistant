import { AIQuestionGenerator } from "@/components/AIQuestionGenerator";
import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AIToolsPage() {
  const session = await requireAuth();

  const assignments = await prisma.assignment.findMany({
    where: session.role === "TEACHER" && session.teacherId ? { teacherId: session.teacherId } : {},
    include: {
      class: true,
      subject: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <DashboardShell session={session}>
      <PageHeader
        title="AI Question Generator Page"
        description="Generate soal pilihan ganda atau essay dengan provider mock."
      />

      <SectionCard title="Generator Soal AI">
        {assignments.length ? (
          <AIQuestionGenerator
            assignments={assignments.map((assignment) => ({
              id: assignment.id,
              title: assignment.title,
              className: assignment.class.name,
              subjectName: assignment.subject.name,
            }))}
          />
        ) : (
          <EmptyState title="Belum ada tugas" description="Buat tugas sebelum generate soal." />
        )}
      </SectionCard>
    </DashboardShell>
  );
}
