/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CalendarDays } from "lucide-react";
import { createClient } from "@/lib/supabase-server";
import DetailPager from "@/components/DetailPager";
import { localizeRecord, t, type SiteLanguage } from "@/lib/i18n";
import { getSiteLanguage } from "@/lib/site-language";

const TABLES = {
  project: "projects",
  experience: "experience",
  education: "education",
  research: "research",
  certification: "certifications",
  film: "films",
  post: "posts",
  news: "news",
  event: "events",
} as const;

type DetailPageProps = {
  params: Promise<{ type: string; id: string }>;
  searchParams: Promise<{ scope?: string }>;
};

const safe = (value?: string) => value && /^(https?:\/\/|\/)/i.test(value) ? value : undefined;
const prettyDate = (value: string | undefined, language: SiteLanguage) => value
  ? new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString(language === "bn" ? "bn-BD" : "en-US", { month: "long", day: "numeric", year: "numeric" })
  : undefined;
type RawRecord = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
type NavigationItem = { id: string; type: string; title: string; href: string; orderDate: string; featured: boolean; sortOrder: number };
const sectionForType: Record<string, string> = {
  project: "projects",
  experience: "experience",
  education: "education",
  research: "research",
  certification: "certifications",
  film: "films",
  post: "writing",
  news: "news",
  event: "news",
};

function isFilmRecord(record: RawRecord) {
  return /film|movie|short/i.test(`${record.title ?? ""} ${record.kind ?? ""}`);
}

function titleOf(record: RawRecord) {
  return record.title ?? record.position ?? record.degree ?? "Portfolio detail";
}

function navigationItem(record: RawRecord, type: string, scope?: string, dateOverride?: string): NavigationItem | null {
  if (!record.id) return null;
  return {
    id: `${record.id}`,
    type,
    title: `${titleOf(record)}`,
    href: `/details/${type}/${record.id}${scope ? `?scope=${scope}` : ""}`,
    orderDate: dateOverride ?? `${record.published_at ?? record.event_date ?? record.issue_date ?? record.publication_date ?? record.award_date ?? record.start_date ?? record.created_at ?? ""}`,
    featured: Boolean(record.featured),
    sortOrder: Number(record.sort_order ?? 0),
  };
}

function sortNewest(items: NavigationItem[]) {
  return items.sort((a, b) => Number(b.featured) - Number(a.featured) || b.orderDate.localeCompare(a.orderDate));
}

async function loadRows(supabase: Awaited<ReturnType<typeof createClient>>, table: string, language: SiteLanguage) {
  const { data, error } = await supabase.from(table).select("*");
  if (error) {
    console.error(`[detail-navigation:${table}] ${error.message}`);
    return [];
  }
  return ((data ?? []) as RawRecord[]).map((record) => localizeRecord(record, language));
}

async function getNavigationItems(
  supabase: Awaited<ReturnType<typeof createClient>>,
  table: string,
  type: string,
  scope: string | undefined,
  current: RawRecord,
  language: SiteLanguage,
) {
  let items: NavigationItem[] = [];

  if (scope === "films" || scope === "writing" || scope === "awards") {
    const [posts, films] = await Promise.all([loadRows(supabase, "posts", language), loadRows(supabase, "films", language)]);
    if (scope === "films") {
      items = sortNewest([
        ...posts.filter((record) => record.category === "film").map((record) => navigationItem(record, "post", scope)).filter((entry): entry is NavigationItem => Boolean(entry)),
        ...films.filter(isFilmRecord).map((record) => navigationItem(record, "film", scope)).filter((entry): entry is NavigationItem => Boolean(entry)),
      ]);
    } else if (scope === "writing") {
      const books = sortNewest(posts.filter((record) => record.category === "book" || record.category === "free_book").map((record) => navigationItem(record, "post", scope)).filter((entry): entry is NavigationItem => Boolean(entry)));
      const nonFilms = sortNewest(films.filter((record) => !isFilmRecord(record)).map((record) => navigationItem(record, "film", scope)).filter((entry): entry is NavigationItem => Boolean(entry)));
      items = [...books, ...nonFilms];
    } else {
      items = sortNewest([
        ...posts.filter((record) => record.category === "award").map((record) => navigationItem(record, "post", scope, `${record.published_at ?? ""}`)).filter((entry): entry is NavigationItem => Boolean(entry)),
        ...films.filter((record) => Boolean(record.award)).map((record) => navigationItem(record, "film", scope, `${record.award_date ?? ""}`)).filter((entry): entry is NavigationItem => Boolean(entry)),
      ]);
    }
  } else if (scope === "news") {
    const [news, events, posts] = await Promise.all([loadRows(supabase, "news", language), loadRows(supabase, "events", language), loadRows(supabase, "posts", language)]);
    items = sortNewest([
      ...news.map((record) => navigationItem(record, "news", scope, `${record.published_at ?? ""}`)).filter((entry): entry is NavigationItem => Boolean(entry)),
      ...events.map((record) => navigationItem(record, "event", scope, `${record.event_date ?? ""}`)).filter((entry): entry is NavigationItem => Boolean(entry)),
      ...posts.filter((record) => record.category === "news" || record.category === "event").map((record) => navigationItem(record, "post", scope, `${record.published_at ?? ""}`)).filter((entry): entry is NavigationItem => Boolean(entry)),
    ]);
  } else {
    const rows = await loadRows(supabase, table, language);
    const sameCategory = type === "post"
      ? rows.filter((record) => record.category === current.category)
      : rows;
    items = sameCategory
      .map((record) => navigationItem(record, type))
      .filter((entry): entry is NavigationItem => Boolean(entry));
    if (type === "project") {
      items.sort((a, b) => Number(b.featured) - Number(a.featured) || a.sortOrder - b.sortOrder || b.orderDate.localeCompare(a.orderDate));
    } else if (type === "experience" || type === "education" || type === "research" || type === "certification") {
      items.sort((a, b) => b.orderDate.localeCompare(a.orderDate));
    } else {
      sortNewest(items);
    }
  }

  if (!items.some((entry) => entry.type === type && entry.id === `${current.id}`)) {
    const currentItem = navigationItem(current, type, scope);
    if (currentItem) items.push(currentItem);
  }
  return items;
}

export default async function DetailPage({ params, searchParams }: DetailPageProps) {
  const [{ type, id }, query] = await Promise.all([params, searchParams]);
  const language = await getSiteLanguage();
  if (!Object.hasOwn(TABLES, type)) notFound();

  const table = TABLES[type as keyof typeof TABLES];
  const supabase = await createClient();
  const { data: rawItem, error } = await supabase.from(table).select("*").eq("id", id).maybeSingle();
  if (error) {
    console.error(`[detail:${table}] ${error.message}`);
    notFound();
  }
  if (!rawItem) notFound();
  const item = localizeRecord(rawItem as RawRecord, language);

  const scope = ["films", "writing", "awards", "news"].includes(query.scope ?? "") ? query.scope : undefined;
  const sequence = await getNavigationItems(supabase, table, type, scope, item, language);
  const currentIndex = sequence.findIndex((entry) => entry.type === type && entry.id === `${item.id}`);
  const previous = currentIndex > 0 ? sequence[currentIndex - 1] : undefined;
  const next = currentIndex >= 0 && currentIndex < sequence.length - 1 ? sequence[currentIndex + 1] : undefined;
  const sectionHref = `/#${scope ?? sectionForType[type] ?? "top"}`;

  const title = item.title ?? item.position ?? item.degree ?? t(language, "Portfolio detail");
  const subtitle = item.organization ?? item.institution ?? item.issuer ?? item.publication_type ?? (item.category ? t(language, item.category) : "");
  const description = item.description ?? item.short_description ?? "";
  const image = safe(item.image_url);
  const video = safe(item.video_url);
  const youtubeId = video?.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/)?.[1];
  const links = [
    { href: safe(item.live_url), label: t(language, "Visit live project") },
    { href: safe(item.github_url), label: t(language, "View source code") },
    { href: safe(item.paper_url), label: t(language, "Read publication") },
    { href: safe(item.credential_url), label: t(language, "View credential") },
    { href: safe(item.link_url), label: t(language, "Open original link") },
    { href: safe(item.pdf_url ?? item.file_url), label: t(language, "Open attached file") },
  ].filter((link): link is { href: string; label: string } => Boolean(link.href));
  const tags = Array.isArray(item.technologies) ? item.technologies.filter((tag: unknown): tag is string => typeof tag === "string") : [];

  return (
    <main id="main-content" tabIndex={-1} className="mx-auto min-h-[70vh] max-w-5xl px-6 py-12 md:py-20">
      <Link href="/#top" className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-soft transition hover:text-ink">
        <ArrowLeft className="h-4 w-4" />{t(language, "Back to portfolio")}
      </Link>
      <DetailPager previous={previous} next={next} sectionHref={sectionHref} language={language}>
      <article className="overflow-hidden rounded-[2rem] border border-line bg-card shadow-xl shadow-black/[0.04]">
        {image && <img src={image} alt={title} className="max-h-[34rem] w-full object-cover" />}
        {!image && youtubeId && (
          <div className="aspect-video">
            <iframe
              className="h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}
        {!image && !youtubeId && video && /\.(mp4|webm|mov)$/i.test(video) && (
          <video src={video} controls playsInline className="max-h-[34rem] w-full bg-black" />
        )}
        <div className="p-6 md:p-12">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            {subtitle && <span className="rounded-full bg-[var(--c1)]/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[var(--c1)]">{subtitle}</span>}
            {item.featured && <span className="rounded-full bg-[var(--c2)]/15 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[var(--c2)]">{t(language, "Featured")}</span>}
            {item.award && <span className="rounded-full bg-[var(--c2)]/15 px-3 py-1.5 text-xs font-bold text-[var(--c2)]">{item.award}</span>}
          </div>
          <h1 className="max-w-4xl font-heading text-4xl font-bold leading-tight tracking-tight text-ink md:text-6xl">{title}</h1>
          {item.organization && item.institution && <p className="mt-4 text-lg font-semibold text-soft">{item.institution}</p>}
          {(prettyDate(item.published_at ?? item.publication_date ?? item.issue_date ?? item.event_date ?? item.award_date ?? item.start_date, language)) && (
            <p className="mt-5 inline-flex items-center gap-2 text-sm text-soft">
              <CalendarDays className="h-4 w-4 text-[var(--c1)]" />
              {prettyDate(item.published_at ?? item.publication_date ?? item.issue_date ?? item.event_date ?? item.award_date ?? item.start_date, language)}
            </p>
          )}
          {description && <p className="mt-8 max-w-3xl whitespace-pre-line text-base leading-8 text-soft md:text-lg">{description}</p>}
          {item.location && <p className="mt-5 text-sm font-semibold text-soft">{item.location}</p>}
          {tags.length > 0 && (
            <div className="mt-7 flex flex-wrap gap-2">
              {tags.map((tag: string) => <span key={tag} className="rounded-full bg-page px-3 py-1.5 text-xs font-bold text-soft">{tag}</span>)}
            </div>
          )}
          {links.length > 0 && (
            <div className="mt-9 flex flex-wrap gap-3 border-t border-line pt-7">
              {links.map((link) => (
                <a key={`${link.href}-${link.label}`} href={link.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[var(--c1)] px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5">
                  {link.label}<ArrowUpRight className="h-4 w-4" />
                </a>
              ))}
            </div>
          )}
        </div>
      </article>
      </DetailPager>
    </main>
  );
}
