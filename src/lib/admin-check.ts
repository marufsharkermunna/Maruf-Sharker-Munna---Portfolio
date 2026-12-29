import { createClient } from "@/lib/supabase-server";

export async function isAdmin() {
  const { data } = await (await createClient()).rpc("is_admin");
  return data === true;
}
