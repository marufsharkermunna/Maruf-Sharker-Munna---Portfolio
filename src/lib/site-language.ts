import { cookies } from "next/headers";
import { normalizeSiteLanguage } from "@/lib/i18n";

export async function getSiteLanguage() {
  const cookieStore = await cookies();
  return normalizeSiteLanguage(cookieStore.get("site-language")?.value);
}
