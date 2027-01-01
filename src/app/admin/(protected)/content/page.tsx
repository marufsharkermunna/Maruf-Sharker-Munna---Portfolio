"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState, useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase-browser";
import ImageUpload from "@/components/admin/ImageUpload";
import FileUpload from "@/components/admin/FileUpload";
import TranslationFields from "@/components/admin/TranslationFields";

const CATS = ["news", "book", "writing", "free_book", "film", "event", "award", "certificate", "document"];
const empty = { category: "news", title: "", description: "", image_url: "", link_url: "", video_url: "", file_url: "", award: "", publisher: "", work_type: "", status: "", sort_order: 0, featured: false };
type Form = typeof empty;
type Row = Form & { id: string; translations?: { bn?: Record<string, string> } };
const SEARCH_KEYWORDS_KEY = "portfolio-search-keywords";
const SEARCH_KEYWORDS_EVENT = "portfolio-search-keywords-change";
const DEFAULT_SEARCH_KEYWORDS: string[] = [];
const DEFAULT_SEARCH_KEYWORDS_JSON = JSON.stringify(DEFAULT_SEARCH_KEYWORDS);

function subscribeSearchKeywords(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(SEARCH_KEYWORDS_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(SEARCH_KEYWORDS_EVENT, onChange);
  };
}

function getSearchKeywordsSnapshot() {
  try {
    return localStorage.getItem(SEARCH_KEYWORDS_KEY) ?? DEFAULT_SEARCH_KEYWORDS_JSON;
  } catch {
    return DEFAULT_SEARCH_KEYWORDS_JSON;
  }
}

function getSearchKeywordsServerSnapshot() {
  return DEFAULT_SEARCH_KEYWORDS_JSON;
}

function parseSearchKeywords(snapshot: string) {
  try {
    const saved: unknown = JSON.parse(snapshot);
    return Array.isArray(saved)
      ? saved
        .filter((item): item is string => typeof item === "string")
        .filter((item) => !["maruf sharker munna", "মারুফ শার্কার মুন্না", "মারুফ সরকার মুন্না"].includes(item.trim().toLocaleLowerCase()))
        .slice(0, 20)
      : DEFAULT_SEARCH_KEYWORDS;
  } catch {
    return DEFAULT_SEARCH_KEYWORDS;
  }
}

function saveSearchKeywords(values: string[]) {
  try {
    localStorage.setItem(SEARCH_KEYWORDS_KEY, JSON.stringify(values));
    window.dispatchEvent(new Event(SEARCH_KEYWORDS_EVENT));
    return true;
  } catch {
    return false;
  }
}

// First page of a PDF becomes its picture.
async function pdfCover(url: string) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
  const page = await (await pdfjs.getDocument({ url }).promise).getPage(1);
  const viewport = page.getViewport({ scale: 1.2 });
  const canvas = Object.assign(document.createElement("canvas"), { width: viewport.width, height: viewport.height });
  await page.render({ canvas, canvasContext: canvas.getContext("2d")!, viewport }).promise;
  const blob = await new Promise<Blob>((ok) => canvas.toBlob((b) => ok(b!), "image/jpeg", 0.85));
  const storage = createClient().storage.from("portfolio-media");
  const name = `covers/${crypto.randomUUID()}.jpg`;
  const { error } = await storage.upload(name, blob);
  if (error) throw error;
  return storage.getPublicUrl(name).data.publicUrl;
}

export default function ContentPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState<Form>(empty);
  const [editId, setEditId] = useState("");
  const [msg, setMsg] = useState("");
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<Partial<Form>[]>([]);
  const [searchMessage, setSearchMessage] = useState("");
  const [searching, setSearching] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [translations, setTranslations] = useState<Record<string, string>>({});
  const keywordSnapshot = useSyncExternalStore(subscribeSearchKeywords, getSearchKeywordsSnapshot, getSearchKeywordsServerSnapshot);
  const keywords = parseSearchKeywords(keywordSnapshot);

  function saveKeyword() {
    const clean = keyword.trim();
    if (!clean || keywords.some((item) => item.toLowerCase() === clean.toLowerCase())) return;
    const next = [clean, ...keywords].slice(0, 20);
    if (!saveSearchKeywords(next)) {
      setMsg("Could not save search keywords in this browser.");
      return;
    }
    setKeyword("");
  }

  function removeKeyword(value: string) {
    const next = keywords.filter((item) => item !== value);
    if (!saveSearchKeywords(next)) setMsg("Could not save search keywords in this browser.");
  }

  const set = (k: keyof Form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function fetchRows() {
    return createClient().from("posts").select("*").order("published_at", { ascending: false });
  }

  async function refreshRows() {
    const { data, error } = await fetchRows();
    if (error) {
      setMsg(error.message);
      return;
    }
    setRows((data ?? []) as Row[]);
  }

  useEffect(() => {
    let active = true;
    void Promise.resolve(createClient().from("posts").select("*").order("published_at", { ascending: false }))
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setMsg(error.message);
        else setRows((data ?? []) as Row[]);
      })
      .catch((error: unknown) => {
        if (active) setMsg(error instanceof Error ? error.message : "Could not load content.");
      });

    return () => { active = false; };
  }, []);

  async function post(path: string, body: object, onError?: (message: string) => void) {
    setMsg("Working...");
    try {
      const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      const errorMessage = data.error ?? "The request failed.";
      setMsg(res.ok ? "" : errorMessage);
      if (!res.ok) onError?.(errorMessage);
      return res.ok ? data : null;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "The request failed.";
      setMsg(errorMessage);
      onError?.(errorMessage);
      return null;
    }
  }

  async function preview() {
    const d = await post("/api/preview", { url: form.link_url });
    if (d) setForm((f) => ({ ...f, title: f.title || d.title, description: f.description || d.description, image_url: f.image_url || d.image_url }));
  }

  async function search() {
    if (!query.trim()) {
      setSearchMessage("Enter a topic keyword or the portfolio owner's name.");
      return;
    }
    setSearching(true);
    setSearchMessage("Searching the web…");
    setFound([]);
    try {
      const d = await post("/api/search", { query }, setSearchMessage);
      if (d) {
        setFound(d.items ?? []);
        setSearchMessage(d.items?.length
          ? `${d.items.length} result(s) found. Review before publishing.`
          : d.message ?? "No relevant results were found.");
      }
    } finally {
      setSearching(false);
    }
  }

  async function onFile(url: string) {
    set("file_url", url);
    if (url.toLowerCase().endsWith(".pdf") && !form.image_url) {
      try { set("image_url", await pdfCover(url)); } catch { setMsg("Could not make a PDF cover. Upload a picture."); }
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const hasReadingLink = (value: string) => /^(https?:\/\/|\/)/i.test(value.trim());
    if (form.category === "free_book" && !hasReadingLink(form.file_url) && !hasReadingLink(form.link_url)) {
      setMsg("Add a PDF file or public reading link before publishing a free book.");
      return;
    }
    const table = createClient().from("posts");
    const payload = { ...form, translations: { bn: translations } };
    const { error } = editId ? await table.update(payload).eq("id", editId) : await table.insert(payload);
    if (error) return setMsg(error.message);
    setForm(empty); setTranslations({}); setEditId(""); setMsg("Saved"); void refreshRows();
  }

  async function remove(id: string) {
    if (!confirm("Delete this item?")) return;
    const { error } = await createClient().from("posts").delete().eq("id", id);
    if (error) return setMsg(error.message);
    void refreshRows();
  }

  const btn = "rounded-md border px-3 py-2 text-sm";
  return (
    <main className="mx-auto max-w-3xl space-y-8 px-6 py-10 text-neutral-900">
      <section className="space-y-3">
        <h1 className="text-2xl font-semibold">Web search</h1>
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-neutral-500">Saved keywords</p>
          <div className="mb-3 flex flex-wrap gap-2">
            {keywords.map((item) => (
              <span key={item} className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs">
                <button type="button" onClick={() => { setQuery(item); }} className="font-medium">{item}</button>
                <button type="button" onClick={() => removeKeyword(item)} aria-label={`Remove ${item}`} className="ml-1 text-neutral-400 hover:text-red-500">×</button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              className="input"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); saveKeyword(); } }}
              placeholder="Save a new search keyword"
            />
            <button type="button" onClick={saveKeyword} className={btn}>Save</button>
          </div>
        </div>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void search(); }}>
          <input
            className="input"
            aria-label="Topic keyword"
            placeholder="Topic keyword (e.g. film festival)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className={btn} disabled={searching}>{searching ? "Searching…" : "Search"}</button>
        </form>
        <p className="text-xs text-neutral-500">Search “Maruf Sharker Munna” or a topic. Review results before publishing them.</p>
        {searchMessage && <p role="status" className="text-sm text-neutral-700">{searchMessage}</p>}
        {found.map((f, i) => (
          <div key={i} className="rounded-md border p-3 text-sm">
            <p className="font-medium">{f.title}</p>
            <p>{f.description}</p>
            {/^https?:/.test(f.link_url ?? "") && <a className="underline break-all" href={f.link_url} target="_blank" rel="noopener noreferrer">{f.link_url}</a>}
            <div className="mt-2 flex gap-2">
              <button className={btn} onClick={() => { setForm({ ...empty, ...f }); setTranslations({}); setEditId(""); setFound(found.filter((_, j) => j !== i)); }}>Review &amp; approve</button>
              <button className={btn} onClick={() => setFound(found.filter((_, j) => j !== i))}>Reject</button>
            </div>
          </div>
        ))}
      </section>
      <form onSubmit={save} className="space-y-3">
        <h2 className="text-xl font-semibold">{editId ? "Edit" : "Add"} content</h2>
        <select className="input" value={form.category} onChange={(e) => set("category", e.target.value)}>
          {CATS.map((c) => <option key={c} value={c}>{c === "free_book" ? "Free book — public reading" : c}</option>)}
        </select>
        {form.category === "free_book" && <p className="text-sm text-neutral-500">A public PDF or reading link is required before publishing.</p>}
        <div className="flex gap-2">
          <input className="input" placeholder="Link" value={form.link_url ?? ""} onChange={(e) => set("link_url", e.target.value)} />
          <button type="button" onClick={preview} className={btn}>Fetch</button>
        </div>
        <input className="input" placeholder="Title" required value={form.title} onChange={(e) => set("title", e.target.value)} />
        <textarea className="input" placeholder="Description" value={form.description ?? ""} onChange={(e) => set("description", e.target.value)} />
        {(form.category === "book" || form.category === "writing") && (
          <div className="grid gap-3 md:grid-cols-2">
            {form.category === "book" && (
              <>
                <input className="input" placeholder="Publisher" value={form.publisher ?? ""} onChange={(e) => set("publisher", e.target.value)} />
                <input className="input" placeholder="Book type (e.g. Poetry collection)" value={form.work_type ?? ""} onChange={(e) => set("work_type", e.target.value)} />
                <input className="input" placeholder="Status (Published in 2026)" value={form.status ?? ""} onChange={(e) => set("status", e.target.value)} />
              </>
            )}
            <input className="input" type="number" min="0" placeholder="Display order" value={form.sort_order ?? 0} onChange={(e) => setForm((f) => ({ ...f, sort_order: Number(e.target.value) }))} />
          </div>
        )}
        <TranslationFields
          fields={[
            { key: "title", label: "Title" },
            { key: "description", label: "Description", multiline: true },
            { key: "award", label: "Award / honour" },
          ]}
          value={translations}
          onChange={setTranslations}
        />
        <input className="input" placeholder="YouTube link" value={form.video_url ?? ""} onChange={(e) => set("video_url", e.target.value)} />
        {form.category === "award" && (
          <input className="input" placeholder="Award / honour name" value={form.award ?? ""} onChange={(e) => set("award", e.target.value)} />
        )}
        <label className="flex items-center gap-2 rounded-lg border border-neutral-200 p-3 text-sm">
          <input type="checkbox" checked={form.featured} onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))} />
          <span><strong>Featured</strong><span className="ml-1 text-neutral-500">— show this item first</span></span>
        </label>
        <p className="text-sm">Picture (optional)</p>
        <ImageUpload folder="posts" value={form.image_url ?? ""} onChange={(u) => set("image_url", u)} />
        {form.image_url && <img src={form.image_url} alt="" className="h-24" />}
        <p className="text-sm">PDF or video file (optional)</p>
        <FileUpload folder="files" accept={form.category === "free_book" ? "application/pdf,.pdf" : "application/pdf,video/*"} value={form.file_url ?? ""} onChange={onFile} />
        {msg && <p className="text-sm">{msg}</p>}
        <button className="rounded-md bg-neutral-900 px-4 py-2 text-sm text-white">{editId ? "Save" : "Publish"}</button>
      </form>
      <ul className="divide-y">
        {rows.map((r) => (
          <li key={r.id} className="flex justify-between gap-3 py-3 text-sm">
            <span>[{r.category}] {r.title}</span>
            <span className="flex gap-3">
              <button onClick={() => { const { id, ...rest } = r; setEditId(id); setForm(Object.fromEntries(Object.keys(empty).map((k) => [k, rest[k as keyof Form] ?? ""])) as Form); setTranslations(r.translations?.bn ?? {}); }}>Edit</button>
              <button onClick={() => remove(r.id)} className="text-red-500">Delete</button>
            </span>
          </li>
        ))}
      </ul>
    </main>
  );
}
