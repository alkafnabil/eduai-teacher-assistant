import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";
import { SubmitButton } from "@/components/SubmitButton";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function TeachersPage() {
  const session = await requireAuth(["ADMIN"]);

  async function createTeacher(formData: FormData) {
    "use server";

    await requireAuth(["ADMIN"]);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").toLowerCase().trim();
    const nip = String(formData.get("nip") || "").trim() || null;
    const phone = String(formData.get("phone") || "").trim() || null;
    const password = String(formData.get("password") || "password123");

    if (!name || !email) {
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "TEACHER",
        teacher: {
          create: {
            name,
            nip,
            phone,
          },
        },
      },
    });

    revalidatePath("/teachers");
  }

  const teachers = await prisma.teacher.findMany({
    include: {
      user: true,
      classes: true,
    },
    orderBy: { name: "asc" },
  });

  return (
    <DashboardShell session={session}>
      <PageHeader title="Teachers Management" description="Kelola akun guru untuk dashboard." />

      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <SectionCard title="Tambah Guru" description="Password default bisa memakai password123.">
          <form action={createTeacher} className="space-y-4">
            <input
              name="name"
              placeholder="Nama guru"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
            />
            <input
              name="email"
              type="email"
              placeholder="Email"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
            />
            <input
              name="nip"
              placeholder="NIP opsional"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
            />
            <input
              name="phone"
              placeholder="No. HP opsional"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
            />
            <input
              name="password"
              type="password"
              defaultValue="password123"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
            />
            <SubmitButton>Tambah Guru</SubmitButton>
          </form>
        </SectionCard>

        <SectionCard title="Daftar Guru">
          {teachers.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-3 pr-4 font-medium">Nama</th>
                    <th className="py-3 pr-4 font-medium">Email</th>
                    <th className="py-3 pr-4 font-medium">NIP</th>
                    <th className="py-3 pr-4 font-medium">Kelas</th>
                    <th className="py-3 pr-4 font-medium">HP</th>
                  </tr>
                </thead>
                <tbody>
                  {teachers.map((teacher) => (
                    <tr key={teacher.id} className="border-b border-slate-100">
                      <td className="py-3 pr-4 font-medium text-slate-900">{teacher.name}</td>
                      <td className="py-3 pr-4 text-slate-600">{teacher.user.email}</td>
                      <td className="py-3 pr-4 text-slate-600">{teacher.nip || "-"}</td>
                      <td className="py-3 pr-4 text-slate-600">{teacher.classes.length}</td>
                      <td className="py-3 pr-4 text-slate-600">{teacher.phone || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState title="Belum ada guru" />
          )}
        </SectionCard>
      </div>
    </DashboardShell>
  );
}
