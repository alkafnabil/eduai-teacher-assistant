import { prisma } from "@/lib/prisma";
import { getTodayDateOnly } from "@/lib/dates";
import type { SessionUser } from "@/types/auth";

export async function getDashboardStats(session: SessionUser) {
  const teacherFilter =
    session.role === "TEACHER" && session.teacherId ? { teacherId: session.teacherId } : {};

  const studentWhere =
    session.role === "TEACHER" && session.teacherId
      ? { class: { teacherId: session.teacherId } }
      : {};

  const assignmentWhere =
    session.role === "TEACHER" && session.teacherId ? { teacherId: session.teacherId } : {};

  const submissionWhere =
    session.role === "TEACHER" && session.teacherId
      ? { assignment: { teacherId: session.teacherId } }
      : {};

  const [teachers, students, classes, subjects, materials, assignments, submissions, attendance] =
    await Promise.all([
      prisma.teacher.count(),
      prisma.student.count({ where: studentWhere }),
      prisma.class.count({ where: teacherFilter }),
      prisma.subject.count(),
      prisma.material.count({ where: teacherFilter }),
      prisma.assignment.count({ where: assignmentWhere }),
      prisma.submission.count({ where: submissionWhere }),
      prisma.attendance.count({
        where: {
          date: getTodayDateOnly(),
          ...(session.role === "TEACHER" && session.teacherId
            ? { class: { teacherId: session.teacherId } }
            : {}),
        },
      }),
    ]);

  const gradeAggregate = await prisma.grade.aggregate({
    where:
      session.role === "TEACHER" && session.teacherId
        ? { submission: { assignment: { teacherId: session.teacherId } } }
        : {},
    _avg: {
      score: true,
    },
  });

  return {
    teachers,
    students,
    classes,
    subjects,
    materials,
    assignments,
    submissions,
    attendanceToday: attendance,
    averageScore: Math.round(gradeAggregate._avg.score || 0),
  };
}
