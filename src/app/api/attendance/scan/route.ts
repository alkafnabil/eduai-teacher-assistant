import { jsonError, jsonOk, requireApiSession } from "@/lib/api";
import { getTodayDateOnly } from "@/lib/dates";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const { session, response } = await requireApiSession();

  if (response) {
    return response;
  }

  const body = await request.json().catch(() => null);
  const token = String(body?.token || body?.studentId || "").trim();

  if (!token) {
    return jsonError("Token QR wajib diisi.", 422);
  }

  const student = await prisma.student.findFirst({
    where: {
      OR: [{ id: token }, { qrToken: token }],
    },
    include: {
      class: true,
    },
  });

  if (!student) {
    return jsonError("Siswa tidak ditemukan.", 404);
  }

  if (session.role === "TEACHER" && session.teacherId && student.class.teacherId !== session.teacherId) {
    return jsonError("Siswa bukan bagian dari kelas yang diajar.", 403);
  }

  const today = getTodayDateOnly();
  const existingAttendance = await prisma.attendance.findUnique({
    where: {
      studentId_date: {
        studentId: student.id,
        date: today,
      },
    },
  });

  if (existingAttendance) {
    return jsonOk({
      message: "Siswa sudah absen hari ini",
      student: {
        name: student.name,
        className: student.class.name,
      },
      attendance: existingAttendance,
    });
  }

  const attendance = await prisma.attendance.create({
    data: {
      studentId: student.id,
      classId: student.classId,
      teacherId: session.teacherId,
      date: today,
    },
  });

  return jsonOk({
    message: "Absensi berhasil disimpan",
    student: {
      name: student.name,
      className: student.class.name,
    },
    attendance,
  });
}
