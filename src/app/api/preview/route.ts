import { isAdmin } from "@/lib/admin-check";

export async function POST(req: Request) {
  if (!(await isAdmin())) return Response.json({ error: "Not allowed" }, { status: 401 });
  const { url } = await req.json();
  if (!/^https?:\/\//i.test(url ?? "")) return Response.json({ error: "Bad link" }, { status: 400 });
  try {
    const html = await (await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(8000) })).text();
    const meta = (name: string) =>
      (html.match(new RegExp(`<meta[^>]+(?:property|name)=["']og:${name}["'][^>]+content=["']([^"']*)`, "i")) ??
        html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+(?:property|name)=["']og:${name}["']`, "i")))?.[1]?.replace(/&amp;/g, "&");
    return Response.json({
      title: meta("title") ?? html.match(/<title>([^<]*)/i)?.[1] ?? "",
      description: meta("description") ?? "",
      image_url: meta("image") ?? "",
    });
  } catch {
    return Response.json({ error: "Could not read that link" }, { status: 502 });
  }
}
