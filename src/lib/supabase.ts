import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/supabase-config";

const { url, publicKey } = getSupabaseConfig();
export const supabase = createClient(url, publicKey);