import { redirect } from "next/navigation";
import { GraduationCap } from "lucide-react";
import { getSession } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  const session = await getSession();

  if (session) {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="grid min-h-screen lg:grid-cols-[1fr_520px]">
        <section className="hidden bg-blue-700 px-12 py-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-lg bg-white/15">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <p className="text-lg font-semibold">EduAI Teacher Assistant</p>
              <p className="text-sm text-blue-100">Dashboard sekolah untuk guru dan admin</p>
            </div>
          </div>

          <div className="max-w-xl">
            <p className="text-4xl font-semibold leading-tight">
              Kelola materi, tugas, absensi QR, dan insight kelas dari satu dashboard.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-4 text-sm text-blue-50">
              <div className="rounded-lg border border-white/15 bg-white/10 p-4">
                AI mock siap demo
              </div>
              <div className="rounded-lg border border-white/15 bg-white/10 p-4">
                QR attendance
              </div>
              <div className="rounded-lg border border-white/15 bg-white/10 p-4">
                Grading sederhana
              </div>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-6 py-10">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-blue-600 text-white">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold">EduAI Teacher Assistant</p>
                <p className="text-xs text-slate-500">MVP dashboard sekolah</p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-7 shadow-sm">
              <div className="mb-6">
                <h1 className="text-2xl font-semibold text-slate-950">Login</h1>
                <p className="mt-2 text-sm text-slate-500">
                  Gunakan akun demo admin atau guru untuk masuk.
                </p>
              </div>

              <LoginForm />

              <div className="mt-6 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
                <p className="font-medium text-slate-800">Akun demo</p>
                <p>admin@example.com / password123</p>
                <p>guru@example.com / password123</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
