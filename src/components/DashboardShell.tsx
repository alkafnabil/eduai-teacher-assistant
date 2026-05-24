import { LogOut, Sparkles } from "lucide-react";
import { logoutAction } from "@/app/actions";
import { SidebarNav } from "@/components/SidebarNav";
import type { SessionUser } from "@/types/auth";

export function DashboardShell({
  session,
  children,
}: {
  session: SessionUser;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-72 border-r border-slate-200 bg-white px-4 py-5 lg:block">
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-blue-600 text-white">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-slate-950">EduAI Teacher</p>
            <p className="text-xs text-slate-500">School dashboard</p>
          </div>
        </div>
        <SidebarNav role={session.role} />
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-950">{session.name}</p>
              <p className="text-xs text-slate-500">
                {session.role === "ADMIN" ? "Admin Sekolah" : "Guru"}
              </p>
            </div>

            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </form>
          </div>

          <div className="mt-3 lg:hidden">
            <SidebarNav role={session.role} />
          </div>
        </header>

        <main className="px-4 py-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
