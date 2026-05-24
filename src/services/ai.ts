import { createHash } from "node:crypto";
import type { AIResultType } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { getTodayDateOnly } from "@/lib/dates";

type CacheInput = {
  type: AIResultType;
  userId?: string;
  relatedType?: string;
  relatedId?: string;
  input: unknown;
  generate: () => Promise<string> | string;
};

function resolveProvider() {
  const provider = (process.env.AI_PROVIDER || "mock").toLowerCase();

  if (provider === "gemini" && process.env.GEMINI_API_KEY) {
    return "gemini-ready";
  }

  if (provider === "groq" && process.env.GROQ_API_KEY) {
    return "groq-ready";
  }

  return "mock";
}

function hashInput(input: unknown) {
  return createHash("sha256").update(JSON.stringify(input)).digest("hex");
}

async function cachedAIResult({
  type,
  userId,
  relatedType,
  relatedId,
  input,
  generate,
}: CacheInput) {
  const inputHash = hashInput(input);
  const existing = await prisma.aIResult.findUnique({
    where: {
      type_inputHash: {
        type,
        inputHash,
      },
    },
  });

  if (existing) {
    return existing.output;
  }

  const provider = resolveProvider();
  const output = await generate();

  await prisma.aIResult.create({
    data: {
      type,
      userId,
      provider,
      inputHash,
      relatedType,
      relatedId,
      output,
      metadata: {
        cached: false,
        providerMode: provider,
      },
    },
  });

  return output;
}

export async function generateMaterialSummary(materialId: string, userId?: string) {
  const material = await prisma.material.findUnique({
    where: { id: materialId },
    include: { subject: true, class: true },
  });

  if (!material) {
    throw new Error("Materi tidak ditemukan");
  }

  const output = await cachedAIResult({
    type: "MATERIAL_SUMMARY",
    userId,
    relatedType: "Material",
    relatedId: material.id,
    input: {
      materialId: material.id,
      updatedAt: material.updatedAt,
      title: material.title,
      content: material.content,
    },
    generate: () =>
      `Ringkasan ${material.title}: materi ${material.subject.name} untuk ${material.class.name} membahas inti konsep, contoh penerapan, dan latihan singkat. Siswa perlu memahami definisi utama, mengikuti langkah penyelesaian, lalu mencoba soal kontekstual agar konsep lebih melekat.`,
  });

  await prisma.material.update({
    where: { id: material.id },
    data: { summary: output },
  });

  return output;
}

export async function generateSimpleExplanation(materialId: string, userId?: string) {
  const material = await prisma.material.findUnique({
    where: { id: materialId },
    include: { subject: true, class: true },
  });

  if (!material) {
    throw new Error("Materi tidak ditemukan");
  }

  const output = await cachedAIResult({
    type: "MATERIAL_SIMPLE_EXPLANATION",
    userId,
    relatedType: "Material",
    relatedId: material.id,
    input: {
      materialId: material.id,
      updatedAt: material.updatedAt,
      title: material.title,
      content: material.content,
    },
    generate: () =>
      `Penjelasan sederhana: bayangkan ${material.title.toLowerCase()} sebagai langkah kecil yang bisa dipelajari satu per satu. Pertama pahami istilahnya, lalu lihat contoh dari kehidupan sehari-hari, setelah itu kerjakan latihan dengan urutan yang sama seperti contoh guru.`,
  });

  await prisma.material.update({
    where: { id: material.id },
    data: { simpleExplanation: output },
  });

  return output;
}

export async function generateQuestions(
  assignmentId: string,
  kind: "mcq" | "essay",
  userId?: string,
) {
  const assignment = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    include: { subject: true, class: true },
  });

  if (!assignment) {
    throw new Error("Tugas tidak ditemukan");
  }

  const type: AIResultType = kind === "mcq" ? "MCQ_QUESTIONS" : "ESSAY_QUESTIONS";

  const output = await cachedAIResult({
    type,
    userId,
    relatedType: "Assignment",
    relatedId: assignment.id,
    input: {
      assignmentId: assignment.id,
      updatedAt: assignment.updatedAt,
      kind,
      title: assignment.title,
      description: assignment.description,
    },
    generate: () => {
      if (kind === "mcq") {
        return [
          `1. Apa fokus utama dari "${assignment.title}"?`,
          "A. Menghafal tanpa latihan",
          "B. Memahami konsep dan menerapkannya",
          "C. Mengabaikan contoh",
          "D. Menyalin jawaban teman",
          "Kunci: B",
          "",
          "2. Langkah belajar yang paling tepat adalah?",
          "A. Membaca tujuan, melihat contoh, lalu berlatih",
          "B. Langsung mengumpulkan tugas",
          "C. Melewati bagian sulit",
          "D. Hanya membaca judul",
          "Kunci: A",
          "",
          "3. Mengapa latihan diperlukan?",
          "A. Agar guru memberi tugas lebih banyak",
          "B. Agar konsep dapat dipakai dalam situasi baru",
          "C. Agar tidak perlu memahami materi",
          "D. Agar waktu belajar habis",
          "Kunci: B",
        ].join("\n");
      }

      return [
        `1. Jelaskan dengan kata-katamu sendiri inti dari "${assignment.title}".`,
        "2. Berikan satu contoh penerapan materi dalam kehidupan sehari-hari.",
        "3. Tuliskan langkah penyelesaian yang menurutmu paling mudah dipahami.",
        "4. Bagian mana yang masih sulit dan pertanyaan apa yang ingin kamu ajukan?",
      ].join("\n");
    },
  });

  await prisma.assignment.update({
    where: { id: assignment.id },
    data: {
      questions: output.split("\n").filter(Boolean),
    },
  });

  return output;
}

export async function generateClassInsight(classId: string, userId?: string) {
  const [classData, todayAttendance, submissions, grades] = await Promise.all([
    prisma.class.findUnique({
      where: { id: classId },
      include: {
        teacher: true,
        students: true,
        assignments: true,
      },
    }),
    prisma.attendance.count({
      where: {
        classId,
        date: getTodayDateOnly(),
      },
    }),
    prisma.submission.count({
      where: {
        assignment: {
          classId,
        },
      },
    }),
    prisma.grade.findMany({
      where: {
        submission: {
          assignment: {
            classId,
          },
        },
      },
      select: { score: true },
    }),
  ]);

  if (!classData) {
    throw new Error("Kelas tidak ditemukan");
  }

  const averageScore = grades.length
    ? Math.round(grades.reduce((total, grade) => total + grade.score, 0) / grades.length)
    : 0;

  return cachedAIResult({
    type: "CLASS_INSIGHT",
    userId,
    relatedType: "Class",
    relatedId: classData.id,
    input: {
      classId,
      studentCount: classData.students.length,
      assignmentCount: classData.assignments.length,
      todayAttendance,
      submissions,
      averageScore,
    },
    generate: () =>
      [
        `Insight ${classData.name}: terdapat ${classData.students.length} siswa dengan ${todayAttendance} siswa sudah absen hari ini.`,
        `Total submission tercatat ${submissions}, dan rata-rata nilai yang sudah dinilai adalah ${averageScore || "belum tersedia"}.`,
        "Rekomendasi: prioritaskan siswa yang belum mengumpulkan tugas, gunakan latihan singkat di awal kelas, dan lakukan tindak lanjut untuk siswa yang sering absen.",
      ].join("\n"),
  });
}
