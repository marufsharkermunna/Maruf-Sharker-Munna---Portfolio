import { createClient } from "@/lib/supabase-server";
import { FolderKanban, Wrench, Briefcase, Award } from "lucide-react";

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  const [
    { count: projectCount },
    { count: skillCount },
    { count: experienceCount },
    { count: certificationCount },
  ] = await Promise.all([
    supabase.from("projects").select("*", { count: "exact", head: true }),
    supabase.from("skills").select("*", { count: "exact", head: true }),
    supabase.from("experience").select("*", { count: "exact", head: true }),
    supabase.from("certifications").select("*", { count: "exact", head: true }),
  ]);

  const stats = [
    { label: "Projects", count: projectCount ?? 0, icon: FolderKanban },
    { label: "Skills", count: skillCount ?? 0, icon: Wrench },
    { label: "Experience", count: experienceCount ?? 0, icon: Briefcase },
    { label: "Certifications", count: certificationCount ?? 0, icon: Award },
  ];

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="relative overflow-hidden rounded-[2rem] bg-neutral-950 p-7 text-white md:p-9">
        <div className="dashboard-orb" />
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-300">Portfolio control</p>
        <h1 className="mt-3 font-heading text-3xl font-bold md:text-4xl">Welcome back</h1>
        <p className="mt-2 text-sm text-neutral-300">{user?.email}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white border border-neutral-200 rounded-xl p-5"
            >
              <Icon className="w-5 h-5 text-neutral-400" />
              <p className="text-2xl font-bold text-neutral-900 mt-3">
                {stat.count}
              </p>
              <p className="text-sm text-neutral-500">{stat.label}</p>
            </div>
          );
        })}
      </div>
    </main>
  );
}