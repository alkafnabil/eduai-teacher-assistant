import { revalidatePath } from "next/cache";
import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";
import { SubmitButton } from "@/components/SubmitButton";
import { requireAuth } from "@/lib/auth";
import { formatDateTime } from "@/lib/dates";
import { prisma } from "@/lib/prisma";

export default async function SubmissionsPage() {
  const session = await requireAuth();

  async function gradeSubmission(formData: FormData) {
    "use server";

    const auth = await requireAuth(["TEACHER"]);
    const submissionId = String(formData.get("submissionId") || "");
    const score = Number(formData.get("score") || 0);
    const feedback = String(formData.get("feedback") || "").trim();

    if (!auth.teacherId || !submissionId || Number.isNaN(score)) {
      return;
    }

    const submission = await prisma.submission.findFirst({
      where: {
        id: submissionId,
        assignment: {
          teacherId: auth.teacherId,
        },
      },
    });

    if (!submission) {
      return;
    }

    await prisma.grade.upsert({
      where: { submissionId },
      create: {
        submissionId,
        teacherId: auth.teacherId,
        score,
        feedback,
      },
      update: {
        score,
        feedback,
      },
    });

    await prisma.submission.update({
      where: { id: submissionId },
      data: { status: "GRADED" },
    });

    revalidatePath("/submissions");
  }

  const submissions = await prisma.submission.findMany({
    where:
      session.role === "TEACHER" && session.teacherId
        ? { assignment: { teacherId: session.teacherId } }
        : {},
    include: {
      student: { include: { class: true } },
      assignment: { include: { subject: true, class: true } },
      grade: true,
    },
    orderBy: { submittedAt: "desc" },
  });

  return (
    <DashboardShell session={session}>
      <PageHeader
        title="Submissions Page"
        description="Lihat jawaban siswa dan berikan nilai untuk submission."
      />

      <SectionCard title="Daftar Submission">
        {submissions.length ? (
          <div className="space-y-4">
            {submissions.map((submission) => (
              <article
                key={submission.id}
                className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-950">
                      {submission.assignment.title}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      {submission.student.name} - {submission.student.class.name} -{" "}
                      {formatDateTime(submission.submittedAt)}
                    </p>
                  </div>
                  <span
                    className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                      submission.status === "GRADED"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {submission.status}
                  </span>
                </div>

                <p className="mt-4 rounded-lg bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                  {submission.content}
                </p>

                {submission.grade ? (
                  <div className="mt-4 rounded-lg bg-blue-50 p-4 text-sm text-blue-950">
                    <p className="font-semibold">Nilai: {submission.grade.score}</p>
                    <p className="mt-1">{submission.grade.feedback || "Tidak ada feedback."}</p>
                  </div>
                ) : null}

                {session.role === "TEACHER" ? (
                  <form action={gradeSubmission} className="mt-4 grid gap-3 md:grid-cols-[120px_1fr_auto]">
                    <input type="hidden" name="submissionId" value={submission.id} />
                    <input
                      name="score"
                      type="number"
                      min="0"
                      max="100"
                      defaultValue={submission.grade?.score || 80}
                      className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                    />
                    <input
                      name="feedback"
                      defaultValue={submission.grade?.feedback || ""}
                      placeholder="Feedback"
                      className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                    />
                    <SubmitButton pendingText="Menilai...">Simpan Nilai</SubmitButton>
                  </form>
                ) : null}
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="Belum ada submission" />
        )}
      </SectionCard>
    </DashboardShell>
  );
}
