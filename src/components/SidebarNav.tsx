"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  FileQuestion,
  GraduationCap,
  LayoutDashboard,
  LibraryBig,
  ScanQrCode,
  School,
  Send,
  Users,
  UserRoundCog,
} from "lucide-react";
import type { AppRole } from "@/types/auth";

const commonItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/classes", label: "Kelas", icon: School },
  { href: "/students", label: "Siswa", icon: Users },
  { href: "/materials", label: "Materi", icon: BookOpen },
  { href: "/assignments", label: "Tugas", icon: LibraryBig },
  { href: "/submissions", label: "Submission", icon: Send },
  { href: "/attendance", label: "Absensi QR", icon: ScanQrCode },
  { href: "/attendance/report", label: "Rekap Absensi", icon: ClipboardCheck },
  { href: "/ai-tools", label: "AI Tools", icon: FileQuestion },
  { href: "/classes/insight", label: "Insight Kelas", icon: BarChart3 },
];

const adminItems = [
  { href: "/teachers", label: "Guru", icon: UserRoundCog },
  { href: "/subjects", label: "Mapel", icon: GraduationCap },
];

export function SidebarNav({ role }: { role: AppRole }) {
  const pathname = usePathname();
  const items = role === "ADMIN" ? [...commonItems, ...adminItems] : commonItems;

  return (
    <nav className="space-y-1">
      {items.map((item) => {
        const Icon = item.icon;
        const active =
          pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              active
                ? "bg-blue-50 text-blue-700"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
