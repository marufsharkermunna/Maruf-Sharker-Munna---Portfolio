import { createClient } from "@/lib/supabase-server";
import {
  FolderKanban,
  Wrench,
  Briefcase,
  Award,
} from "lucide-react";

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const sources = [
    { table: "projects", label: "Projects" },
    { table: "skills", label: "Skills" },
    { table: "experience", label: "Experience" },
    { table: "education", label: "Education" },
    { table: "research", label: "Research" },
    { table: "certifications", label: "Certifications" },
    { table: "films", label: "Films" },
    { table: "news", label: "News" },
    { table: "events", label: "Events" },
    { table: "posts", label: "Books, writing & posts" },
  ] as const;
  const results = await Promise.all(sources.map(async ({ table, label }) => {
    const { count, error } = await supabase.from(table).select("*", { count: "exact", head: true });
    return { table, label, count: count ?? 0, error };
  }));
  const errors = results.filter((result) => result.error);
  const getCount = (table: typeof sources[number]["table"]) =>
    results.find((result) => result.table === table)?.count ?? 0;

  const stats = [
    { label: "Projects", count: getCount("projects"), icon: FolderKanban },
    { label: "Skills", count: getCount("skills"), icon: Wrench },
    { label: "Experience", count: getCount("experience"), icon: Briefcase },
    { label: "Certifications", count: getCount("certifications"), icon: Award },
  ];
  const totalRecords = results.reduce((total, result) => total + result.count, 0);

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

      <section className="mt-8 rounded-2xl border border-neutral-200 bg-white p-5 md:p-7" aria-labelledby="analytics-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">Portfolio analysis</p>
            <h2 id="analytics-heading" className="mt-1 font-heading text-xl font-bold text-neutral-900">Content overview</h2>
          </div>
          <p className="text-sm text-neutral-500">{totalRecords} records across {sources.length} categories</p>
        </div>

        {errors.length > 0 && (
          <p role="alert" className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            Could not load counts for {errors.map((result) => result.label).join(", ")}: {errors.map((result) => result.error?.message).join("; ")}
          </p>
        )}

        <div className="mt-6 grid gap-x-8 gap-y-5 md:grid-cols-2">
          {results.map((result) => {
            const percentage = totalRecords > 0 ? (result.count / totalRecords) * 100 : 0;
            return (
              <div key={result.table} aria-label={`${result.label}: ${result.count}`}>
                <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium text-neutral-700">{result.label}</span>
                  <span className="font-semibold tabular-nums text-neutral-900">{result.count}</span>
                </div>
                <div
                  className="h-2.5 overflow-hidden rounded-full bg-neutral-100"
                  role="progressbar"
                  aria-label={`${result.label} share`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Number(percentage.toFixed(1))}
                >
                  <div className="h-full rounded-full bg-teal-600 transition-[width]" style={{ width: `${percentage}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}