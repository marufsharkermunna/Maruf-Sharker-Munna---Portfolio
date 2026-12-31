import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import AdminSidebar from "@/components/admin/AdminSidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const { data: authorized, error: authorizationError } = await supabase.rpc("is_admin");
  if (authorizationError) {
    throw new Error(`Could not verify admin permissions: ${authorizationError.message}`);
  }

  if (authorized !== true) {
    redirect("/admin/login?error=not-admin");
  }

  return (
    <div className="min-h-screen bg-neutral-50 md:flex">
      <AdminSidebar />
      <div className="min-w-0 flex-1 pb-20 md:pb-0">{children}</div>
    </div>
  );
}