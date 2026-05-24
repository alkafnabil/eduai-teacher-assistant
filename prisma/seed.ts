import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

function dayOnly(date = new Date()) {
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
}

async function main() {
  const passwordHash = await bcrypt.hash("password123", 10);

  await prisma.aIResult.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.grade.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.material.deleteMany();
  await prisma.student.deleteMany();
  await prisma.class.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.teacher.deleteMany();
  await prisma.user.deleteMany();

  const admin = await prisma.user.create({
    data: {
      name: "Admin Sekolah",
      email: "admin@example.com",
      passwordHash,
      role: "ADMIN",
    },
  });

  const guruUser = await prisma.user.create({
    data: {
      name: "Budi Santoso",
      email: "guru@example.com",
      passwordHash,
      role: "TEACHER",
    },
  });

  const guruUserTwo = await prisma.user.create({
    data: {
      name: "Siti Rahma",
      email: "siti.guru@example.com",
      passwordHash,
      role: "TEACHER",
    },
  });

  const teacher = await prisma.teacher.create({
    data: {
      userId: guruUser.id,
      nip: "198801012020011001",
      name: "Budi Santoso",
      phone: "081234567890",
    },
  });

  const teacherTwo = await prisma.teacher.create({
    data: {
      userId: guruUserTwo.id,
      nip: "199002022020012002",
      name: "Siti Rahma",
      phone: "081987654321",
    },
  });

  const math = await prisma.subject.create({
    data: {
      name: "Matematika",
      code: "MTK",
    },
  });

  const science = await prisma.subject.create({
    data: {
      name: "IPA",
      code: "IPA",
    },
  });

  const classSevenA = await prisma.class.create({
    data: {
      name: "Kelas 7A",
      gradeLevel: "7",
      academicYear: "2025/2026",
      teacherId: teacher.id,
    },
  });

  const classSevenB = await prisma.class.create({
    data: {
      name: "Kelas 7B",
      gradeLevel: "7",
      academicYear: "2025/2026",
      teacherId: teacherTwo.id,
    },
  });

  const studentNames = [
    "Alya Putri",
    "Bagas Pratama",
    "Citra Lestari",
    "Dimas Saputra",
    "Eka Wulandari",
    "Farhan Akbar",
    "Gita Maharani",
    "Hendra Wijaya",
    "Intan Permata",
    "Joko Nugroho",
  ];

  const students = await Promise.all(
    studentNames.map((name, index) =>
      prisma.student.create({
        data: {
          name,
          nis: `2026${String(index + 1).padStart(3, "0")}`,
          email: `${name.toLowerCase().replaceAll(" ", ".")}@student.example.com`,
          qrToken: `EDUAI-STUDENT-${String(index + 1).padStart(3, "0")}`,
          classId: index < 5 ? classSevenA.id : classSevenB.id,
        },
      }),
    ),
  );

  const materialOne = await prisma.material.create({
    data: {
      title: "Pecahan dan Operasi Dasar",
      content:
        "Materi ini membahas konsep pecahan, penyederhanaan pecahan, penjumlahan, pengurangan, perkalian, dan pembagian pecahan dalam konteks sehari-hari.",
      teacherId: teacher.id,
      classId: classSevenA.id,
      subjectId: math.id,
      summary: "Pecahan adalah bagian dari keseluruhan dan dapat dioperasikan dengan aturan tertentu.",
    },
  });

  await prisma.material.createMany({
    data: [
      {
        title: "Perbandingan Senilai",
        content:
          "Perbandingan senilai terjadi ketika dua besaran berubah dengan rasio yang sama. Contohnya harga barang dan jumlah barang.",
        teacherId: teacher.id,
        classId: classSevenA.id,
        subjectId: math.id,
      },
      {
        title: "Sistem Organisasi Kehidupan",
        content:
          "Makhluk hidup tersusun dari sel, jaringan, organ, sistem organ, dan organisme. Setiap tingkat memiliki fungsi khusus.",
        teacherId: teacherTwo.id,
        classId: classSevenB.id,
        subjectId: science.id,
      },
    ],
  });

  const assignmentOne = await prisma.assignment.create({
    data: {
      title: "Latihan Pecahan",
      description: "Kerjakan lima soal pecahan dan sertakan langkah penyelesaian.",
      type: "TASK",
      dueDate: new Date("2026-06-10T16:00:00.000Z"),
      teacherId: teacher.id,
      classId: classSevenA.id,
      subjectId: math.id,
      questions: [
        "Sederhanakan 12/18.",
        "Hitung 1/2 + 1/3.",
        "Hitung 3/4 x 2/5.",
      ],
    },
  });

  const assignmentTwo = await prisma.assignment.create({
    data: {
      title: "Essay Organisasi Kehidupan",
      description: "Jelaskan urutan organisasi kehidupan dari sel sampai organisme.",
      type: "ESSAY",
      dueDate: new Date("2026-06-12T16:00:00.000Z"),
      teacherId: teacherTwo.id,
      classId: classSevenB.id,
      subjectId: science.id,
    },
  });

  const submissionOne = await prisma.submission.create({
    data: {
      assignmentId: assignmentOne.id,
      studentId: students[0].id,
      content:
        "12/18 disederhanakan menjadi 2/3. 1/2 + 1/3 = 5/6. 3/4 x 2/5 = 3/10.",
    },
  });

  await prisma.submission.create({
    data: {
      assignmentId: assignmentOne.id,
      studentId: students[1].id,
      content: "Saya mengerjakan soal pecahan dengan menyamakan penyebut terlebih dahulu.",
    },
  });

  await prisma.submission.create({
    data: {
      assignmentId: assignmentTwo.id,
      studentId: students[5].id,
      content:
        "Urutan organisasi kehidupan adalah sel, jaringan, organ, sistem organ, lalu organisme.",
    },
  });

  await prisma.grade.create({
    data: {
      submissionId: submissionOne.id,
      teacherId: teacher.id,
      score: 90,
      feedback: "Jawaban lengkap dan langkah sudah jelas.",
    },
  });

  await prisma.submission.update({
    where: { id: submissionOne.id },
    data: { status: "GRADED" },
  });

  const today = dayOnly();
  const yesterday = dayOnly(new Date(Date.now() - 24 * 60 * 60 * 1000));

  await prisma.attendance.createMany({
    data: [
      {
        studentId: students[0].id,
        classId: classSevenA.id,
        teacherId: teacher.id,
        date: today,
      },
      {
        studentId: students[1].id,
        classId: classSevenA.id,
        teacherId: teacher.id,
        date: today,
      },
      {
        studentId: students[5].id,
        classId: classSevenB.id,
        teacherId: teacherTwo.id,
        date: yesterday,
      },
      {
        studentId: students[6].id,
        classId: classSevenB.id,
        teacherId: teacherTwo.id,
        date: yesterday,
      },
    ],
  });

  await prisma.aIResult.create({
    data: {
      userId: admin.id,
      type: "MATERIAL_SUMMARY",
      provider: "mock",
      inputHash: "seed-material-summary",
      relatedType: "Material",
      relatedId: materialOne.id,
      output:
        "Materi pecahan menjelaskan bagian dari keseluruhan, cara menyederhanakan pecahan, dan operasi hitung pecahan dengan contoh kehidupan sehari-hari.",
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
