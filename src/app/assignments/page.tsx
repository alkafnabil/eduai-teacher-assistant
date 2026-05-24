import Link from "next/link";
import { revalidatePath } from "next/cache";
import { Plus } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";
import { SubmitButton } from "@/components/SubmitButton";
import { requireAuth } from "@/lib/auth";
import { formatDate } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { generateQuestions } from "@/services/ai";

export default async function AssignmentsPage() {
  const session = await requireAuth();

  async function generateQuestionsAction(formData: FormData) {
    "use server";

    const auth = await requireAuth();
    const assignmentId = String(formData.get("assignmentId") || "");
    const kind = String(formData.get("kind") || "mcq") as "mcq" | "essay";

    if (!assignmentId) {
      return;
    }

    if (auth.role === "TEACHER" && auth.teacherId) {
      const assignment = await prisma.assignment.findFirst({
        where: { id: assignmentId, teacherId: auth.teacherId },
      });

      if (!assignment) {
        return;
      }
    }

    await generateQuestions(assignmentId, kind, auth.userId);
    revalidatePath("/assignments");
  }

  const assignments = await prisma.assignment.findMany({
    where: session.role === "TEACHER" && session.teacherId ? { teacherId: session.teacherId } : {},
    include: {
      teacher: true,
      class: true,
      subject: true,
      submissions: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <DashboardShell session={session}>
      <PageHeader
        title="Assignments Page"
        description="Buat tugas, generate soal, dan pantau submission."
        action={
          <Link
            href="/assignments/create"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Buat Tugas
          </Link>
        }
      />

      <SectionCard title="Daftar Tugas">
        {assignments.length ? (
          <div className="space-y-4">
            {assignments.map((assignment) => (
              <article
                key={assignment.id}
                className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-950">{assignment.title}</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      {assignment.subject.name} - {assignment.class.name} - Deadline{" "}
                      {formatDate(assignment.dueDate)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <form action={generateQuestionsAction}>
                      <input type="hidden" name="assignmentId" value={assignment.id} />
                      <input type="hidden" name="kind" value="mcq" />
                      <SubmitButton pendingText="Generate...">Soal PG</SubmitButton>
                    </form>
                    <form action={generateQuestionsAction}>
                      <input type="hidden" name="assignmentId" value={assignment.id} />
                      <input type="hidden" name="kind" value="essay" />
                      <button
                        type="submit"
                        className="rounded-lg border border-blue-200 bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 shadow-sm hover:bg-blue-50"
                      >
                        Soal Essay
                      </button>
                    </form>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-6 text-slate-700">{assignment.description}</p>

                <div className="mt-4 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">
                    {assignment.type}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">
                    {assignment.submissions.length} submission
                  </span>
                </div>

                {assignment.questions ? (
                  <pre className="mt-4 whitespace-pre-wrap rounded-lg bg-slate-950 p-4 text-sm leading-6 text-white">
                    {Array.isArray(assignment.questions)
                      ? assignment.questions.join("\n")
                      : JSON.stringify(assignment.questions, null, 2)}
                  </pre>
                ) : null}
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="Belum ada tugas" description="Buat tugas pertama untuk kelas." />
        )}
      </SectionCard>
    </DashboardShell>
  );
}
