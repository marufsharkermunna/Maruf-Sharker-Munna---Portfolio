"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";
import {
  LayoutDashboard,
  FolderKanban,
  Wrench,
  Briefcase,
  GraduationCap,
  FlaskConical,
  Award,
  User,
  LogOut,
  Newspaper,
  ShieldCheck,
  PanelsTopLeft,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Projects", href: "/admin/projects", icon: FolderKanban },
    { label: "Profile", href: "/admin/profile", icon: User },
  { label: "Skills", href: "/admin/skills", icon: Wrench },
  { label: "Experience", href: "/admin/experience", icon: Briefcase },
  { label: "Education", href: "/admin/education", icon: GraduationCap },
  { label: "Research", href: "/admin/research", icon: FlaskConical },
  { label: "Certifications", href: "/admin/certifications", icon: Award },
  { label: "Content", href: "/admin/content", icon: Newspaper },
  { label: "Messages", href: "/admin/messages", icon: User },
  { label: "Theme", href: "/admin/theme", icon: Wrench },
  { label: "Sections", href: "/admin/sections", icon: PanelsTopLeft },
  { label: "Admins", href: "/admin/admins", icon: ShieldCheck },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="fixed bottom-0 left-0 right-0 z-50 h-16 border-t border-neutral-200 bg-white/95 backdrop-blur md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col md:border-r md:border-t-0">
      <div className="hidden px-6 py-5 border-b border-neutral-200 md:block">
        <span className="font-semibold text-neutral-900">Admin Panel</span>
      </div>

      <nav className="flex h-full items-center gap-1 overflow-x-auto px-2 md:flex-1 md:flex-col md:items-stretch md:overflow-y-auto md:space-y-1 md:px-3 md:py-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-w-[4.25rem] flex-col items-center justify-center gap-1 rounded-lg px-2 py-2 text-[10px] transition md:min-w-0 md:flex-row md:justify-start md:gap-3 md:px-3 md:py-2 md:text-sm ${
                isActive
                  ? "bg-neutral-900 text-white"
                  : "text-neutral-600 hover:bg-neutral-100"
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-w-[4.25rem] flex-col items-center justify-center gap-1 rounded-lg px-2 py-2 text-[10px] text-red-500 transition hover:bg-red-50 md:min-w-0 md:flex-row md:justify-start md:gap-3 md:px-3 md:py-2 md:text-sm"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </nav>
    </aside>
  );
}