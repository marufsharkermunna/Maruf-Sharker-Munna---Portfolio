import { createClient } from "@/lib/supabase-server";

export default async function MessagesPage() {
  const { data } = await (await createClient()).from("messages").select("*").order("created_at", { ascending: false });
  return (
    <main className="mx-auto max-w-3xl space-y-3 px-6 py-10 text-neutral-900">
      <h1 className="text-2xl font-semibold">Messages</h1>
      {(data ?? []).map((m) => (
        <div key={m.id} className="rounded-md border p-3 text-sm">
          <p className="font-medium">{m.name} · {m.email}</p>
          <p className="whitespace-pre-wrap">{m.body}</p>
          <p>{new Date(m.created_at).toLocaleString("en-US", { timeZone: "Asia/Dhaka", hour12: true })}</p>
        </div>
      ))}
    </main>
  );
}
