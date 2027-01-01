/* eslint-disable @next/next/no-img-element */
import { createClient } from "@/lib/supabase-server";
import Link from "next/link";
import { ArrowUpRight, BookOpen, CalendarDays, Mail, MapPin } from "lucide-react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { AnimatedMetric, ContactForm, Entrance, PortraitFrame, Reveal, SkillChip, Typing } from "@/components/home/Widgets";
import Slider from "@/components/ui/Slider";
import ProjectVisualization from "@/components/home/ProjectVisualization";
import { localizeRecord, t, type SiteLanguage } from "@/lib/i18n";
import { getSiteLanguage } from "@/lib/site-language";
import {
  getPortfolioSections,
  isSafeContentUrl,
  type PortfolioSection,
  type SectionContentBlock,
  type SectionContentSource,
} from "@/lib/portfolio-sections";

export const dynamic = "force-dynamic";

type R = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const safe = (u?: string) => (u && /^(https?:\/\/|\/)/.test(u) ? u : undefined);
const safeBlockUrl = (u?: string) => isSafeContentUrl(u) ? u : undefined;
const externalUrl = (value?: string) => {
  try {
    const url = new URL(value ?? "");
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : undefined;
  } catch {
    return undefined;
  }
};
const detailHref = (type: string, id: string, scope?: string) =>
  `/details/${type}/${id}${scope ? `?scope=${scope}` : ""}`;
type SectionContentCard = {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  href?: string;
};
type SectionContentData = Record<SectionContentSource, SectionContentCard[]>;
type RenderedPortfolioSection = PortfolioSection & { contentBySource: SectionContentData };

function sectionCard(item: R, title: string, detailType?: string, scope?: string): SectionContentCard {
  const id = item.id === undefined || item.id === null ? "" : String(item.id);
  return {
    id: id || title,
    title,
    description: typeof item.short_description === "string"
      ? item.short_description
      : typeof item.description === "string" ? item.description : undefined,
    imageUrl: typeof item.image_url === "string" ? item.image_url : undefined,
    href: id && detailType ? detailHref(detailType, id, scope) : undefined,
  };
}

function blockAppearance(showCard: boolean, showBackground: boolean) {
  return [
    showCard ? "border border-line" : "",
    showBackground ? "bg-card" : "",
    showCard || showBackground ? "rounded-2xl" : "",
    showCard || showBackground ? "p-5" : "",
  ].filter(Boolean).join(" ");
}

function ContentBlock({ block, contentBySource }: { block: SectionContentBlock; contentBySource: SectionContentData }) {
  const heading = block.title ? <h4 className="mb-3 font-heading text-lg font-bold text-ink">{block.title}</h4> : null;
  const appearance = blockAppearance(block.showCard, block.showBackground);

  if (block.type === "text") {
    if (!block.text.trim()) return null;
    return <div className={appearance}>{heading}<p className="whitespace-pre-wrap text-sm leading-7 text-soft">{block.text}</p></div>;
  }

  if (block.type === "gallery") {
    const images = block.images.map((image) => safeBlockUrl(image)).filter((image): image is string => Boolean(image));
    if (!images.length) return null;
    return (
      <div className={appearance}>
        {heading}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image, index) => (
            <img key={`${block.id}-${index}`} src={image} alt={block.title || `Gallery image ${index + 1}`} className="aspect-[4/3] max-h-96 w-full rounded-xl bg-page object-contain" />
          ))}
        </div>
      </div>
    );
  }

  if (block.type === "pdf") {
    const url = safeBlockUrl(block.url);
    if (!url) return null;
    return (
      <div className={appearance}>
        {heading}
        <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-semibold text-ink transition hover:text-[var(--c1)]">
          <BookOpen className="h-4 w-4 text-[var(--c1)]" /> Open document <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
    );
  }

  if (block.type === "link") {
    const url = safeBlockUrl(block.url);
    if (!url) return null;
    const external = /^https?:\/\//.test(url);
    return (
      <div className={appearance}>
        {heading}
        <a href={url} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} className="inline-flex items-center gap-2 rounded-xl bg-[var(--c1)] px-4 py-2.5 text-sm font-bold text-white transition hover:opacity-90">
          {block.linkLabel || "Open link"} <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
    );
  }

  const items = contentBySource[block.source].slice(0, block.limit);
  if (!items.length) return null;
  return (
    <div>
      {heading}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => {
          const itemAppearance = blockAppearance(block.showCard, block.showBackground);
          const content = (
            <>
              {safe(item.imageUrl) && <img src={safe(item.imageUrl)} alt="" className="mb-3 aspect-video w-full rounded-xl bg-page object-cover" />}
              <h5 className="font-heading font-bold text-ink">{item.title}</h5>
              {item.description && <p className="mt-1 line-clamp-3 text-sm leading-6 text-soft">{item.description}</p>}
            </>
          );
          return item.href ? (
            <Link key={`${item.id}-${index}`} href={item.href} className={`${itemAppearance} block transition hover:-translate-y-0.5 hover:border-[var(--c1)]`}>
              {content}
            </Link>
          ) : (
            <article key={`${item.id}-${index}`} className={itemAppearance}>{content}</article>
          );
        })}
      </div>
    </div>
  );
}

function ConfiguredSubSections({ sections, contentBySource }: { sections: PortfolioSection["subSections"]; contentBySource: SectionContentData }) {
  const visible = sections.filter((section) => section.enabled && section.blocks.some((block) => {
    if (block.type === "text") return Boolean(block.text.trim());
    if (block.type === "gallery") return block.images.some((image) => safeBlockUrl(image));
    if (block.type === "pdf" || block.type === "link") return Boolean(safeBlockUrl(block.url));
    return contentBySource[block.source].length > 0;
  }));
  if (!visible.length) return null;
  return (
    <div className="mt-10 space-y-8 border-t border-line pt-8">
      {visible.map((subSection) => (
        <div key={subSection.id} id={subSection.id} className="scroll-mt-24">
          <h3 className="mb-4 font-heading text-2xl font-bold text-ink">{subSection.title}</h3>
          <div className="space-y-4">
            {subSection.blocks.map((block) => <ContentBlock key={block.id} block={block} contentBySource={contentBySource} />)}
          </div>
        </div>
      ))}
    </div>
  );
}

const date = (value: string | undefined, language: SiteLanguage) => value
  ? new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString(language === "bn" ? "bn-BD" : "en-US", { month: "short", year: "numeric" })
  : "";
const youtubeThumb = (u?: string) => u?.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/)?.[1]
  ? `https://i.ytimg.com/vi/${u!.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/)![1]}/hqdefault.jpg`
  : undefined;

function Section({ id, eyebrow, title, intro, language, children, section }: { id: string; eyebrow: string; title: string; intro?: string; language: SiteLanguage; children: React.ReactNode; section?: RenderedPortfolioSection }) {
  if (section && !section.enabled) return null;
  return (
    <section id={id} className="scroll-mt-24 py-16 md:py-20">
      <div className="mb-8 md:flex md:items-end md:justify-between">
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-[var(--c1)]">{t(language, eyebrow)}</p>
          <h2 className="font-heading text-4xl font-bold tracking-tight text-ink md:text-5xl">{section?.heading && section.heading !== title ? section.heading : t(language, title)}</h2>
        </div>
        {intro && <p className="mt-4 max-w-md text-sm leading-7 text-soft md:mt-0">{t(language, intro)}</p>}
      </div>
      {children}
      {section && <ConfiguredSubSections sections={section.subSections} contentBySource={section.contentBySource} />}
    </section>
  );
}

function CardIndex({ value }: { value: number }) {
  return (
    <>
      <div className="writing-index">{String(value).padStart(2, "0")}</div>
      <div className="writing-rule" />
    </>
  );
}

const CERTIFICATE_KEYWORD_STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "can", "completed", "course",
  "certificate", "certification", "for", "from", "had", "has", "have", "in", "into",
  "is", "it", "of", "on", "or", "successfully", "the", "this", "through", "to", "was",
  "were", "with",
]);

function certificateKeywords(description?: string | null) {
  const tokens = description?.normalize("NFKC").toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}+.#-]*/gu) ?? [];
  const keywords = new Set<string>();
  for (const token of tokens) {
    const keyword = token.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
    if (keyword.length < 2 || /^\d+$/.test(keyword) || CERTIFICATE_KEYWORD_STOP_WORDS.has(keyword)) continue;
    keywords.add(keyword);
    if (keywords.size === 3) break;
  }
  return [...keywords];
}

export default async function Home() {
  const language = await getSiteLanguage();
  const db = await createClient();
  const all = async (table: string) => {
    const { data, error } = await db.from(table).select("*");
    if (error) console.error(`[home:${table}] ${error.message}`);
    return (data ?? []) as R[];
  };
  const records = await Promise.all(
    ["profile", "skills", "projects", "education", "experience", "research", "certifications", "films", "news", "events", "posts", "settings"].map(all)
  );
  const [profiles, skills, projects, education, experience, research, certs, films, news, events, posts, settings] =
    records.map((items) => items.map((item) => localizeRecord(item, language)));

  const me = profiles[0] ?? {};
  const socialCandidates = [
    { label: "GitHub", url: me.github_url },
    { label: "LinkedIn", url: me.linkedin_url },
    { label: "Google Scholar", url: me.google_scholar_url },
    { label: "ResearchGate", url: me.researchgate_url },
    ...(Array.isArray(me.social_links) ? me.social_links : []),
  ];
  const socialLinksByUrl = new Map<string, { label: string; url: string }>();
  for (const candidate of socialCandidates) {
    const label = typeof candidate?.label === "string" ? candidate.label.trim() : "";
    const url = externalUrl(typeof candidate?.url === "string" ? candidate.url : undefined);
    if (label && url && !socialLinksByUrl.has(url)) socialLinksByUrl.set(url, { label, url });
  }
  const socialLinks = [...socialLinksByUrl.values()];
  const hex = (c: string, d: string) => (/^#[0-9a-f]{6}$/i.test(c) ? c : d);
  const colors = `:root{--c1:${hex(settings[0]?.color1, "#0f766e")};--c2:${hex(settings[0]?.color2, "#f59e0b")}}`;
  const photoAspect = ["4 / 5", "1 / 1", "3 / 4", "3 / 2"].includes(settings[0]?.photo_aspect) ? settings[0].photo_aspect : "4 / 5";
  const photoRadius = ["12px", "16px", "20px", "28px", "36px"].includes(settings[0]?.photo_radius) ? settings[0].photo_radius : "20px";
  const photoPosition = ["center 20%", "center 26%", "center 35%", "center 50%", "center 65%"].includes(settings[0]?.photo_position) ? settings[0].photo_position : "center 26%";
  const photoCardSize = ["compact", "standard", "large"].includes(settings[0]?.photo_card_size) ? settings[0].photo_card_size : "standard";
  const contentOptions = settings[0]?.content_options && typeof settings[0].content_options === "object"
    ? settings[0].content_options
    : {};
  const portfolioSections = getPortfolioSections(contentOptions.sections);
  const visibleProjects = Math.max(1, Math.min(24, Number(contentOptions.visible_projects ?? 6)));
  const visibleCertifications = Math.max(1, Math.min(30, Number(contentOptions.visible_certifications ?? 8)));
  const visibleWriting = Math.max(1, Math.min(30, Number(contentOptions.visible_writing ?? 6)));
  const cardShapeClass = contentOptions.card_shape === "square"
    ? "portfolio-card-square"
    : contentOptions.card_shape === "soft"
      ? "portfolio-card-soft"
      : "portfolio-card-rounded";
  const cardSizeClass = contentOptions.card_size === "compact"
    ? "portfolio-card-compact"
    : contentOptions.card_size === "large"
      ? "portfolio-card-large"
      : "portfolio-card-balanced";
  const sortedProjects = [...projects].sort((a, b) => Number(b.featured) - Number(a.featured) || Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0)).slice(0, visibleProjects);
  const newestFirst = (a: R, b: R) => {
    if (Boolean(a.featured) !== Boolean(b.featured)) return a.featured ? -1 : 1;
    return `${b.published_at ?? b.created_at ?? ""}`.localeCompare(`${a.published_at ?? a.created_at ?? ""}`);
  };
  const sortedExperience = [...experience].sort((a, b) => `${b.start_date ?? ""}`.localeCompare(`${a.start_date ?? ""}`));
  const sortedEducation = [...education].sort((a, b) => `${b.start_date ?? ""}`.localeCompare(`${a.start_date ?? ""}`));
  const sortedResearch = [...research].sort((a, b) => `${b.publication_date ?? ""}`.localeCompare(`${a.publication_date ?? ""}`));
  const sortedCertifications = [...certs].sort((a, b) => `${b.issue_date ?? ""}`.localeCompare(`${a.issue_date ?? ""}`)).slice(0, visibleCertifications);
  const postFilms = posts.filter((item) => item.category === "film").map((item) => ({ ...item, recordType: "post" })).sort(newestFirst);
  const postBooks: R[] = posts.filter((item) => item.category === "book").map((item): R => ({ ...item, recordType: "post" })).sort(newestFirst);
  const postWritings: R[] = posts.filter((item) => item.category === "writing").map((item): R => ({ ...item, isBook: false, recordType: "post" })).sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0));
  const editableBooks: R[] = [...postBooks].sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0));
  const freeBooks = posts.filter((item) => item.category === "free_book").sort(newestFirst);
  const postNews = posts.filter((item) => item.category === "news").sort(newestFirst);
  const postEvents = posts.filter((item) => item.category === "event").sort(newestFirst);
  const postAwards = posts.filter((item) => item.category === "award").sort(newestFirst);
  const filmItems: R[] = [
    ...postFilms,
    ...films.filter((item) => /film|movie|short/i.test(`${item.title ?? ""} ${item.kind ?? ""}`)).map((item) => ({ ...item, recordType: "film" })),
  ].sort(newestFirst);
  const groupedScreenplayTitles = new Set([
    "Between Two Worlds, Fragments of Her, Ashes of Humanity",
    "Between Two Worlds, Fragments of Her, Ashes of Humanity, Danger",
  ]);
  const filmCardsByTitle = new Map<string, R>();
  for (const item of filmItems) {
    const isGroupedScreenplay = groupedScreenplayTitles.has(item.title);
    const titles = isGroupedScreenplay ? item.title.split(",").map((title: string) => title.trim()) : [item.title];
    for (const title of titles) {
      const key = title.toLowerCase();
      const existing = filmCardsByTitle.get(key);
      const card: R = existing ?? {
        ...item,
        title,
        description: isGroupedScreenplay ? "" : item.description,
        isIndividualized: isGroupedScreenplay,
        recognitions: [],
      };
      if (existing) {
        card.image_url ||= item.image_url;
        card.video_url ||= item.video_url;
        card.description ||= isGroupedScreenplay ? "" : item.description;
        card.isIndividualized ||= isGroupedScreenplay;
      }
      if (item.award) {
        const recognition = {
          award: item.award,
          organization: item.organization,
          award_date: item.award_date,
        };
        const recognitionKey = `${recognition.award}|${recognition.organization}|${recognition.award_date}`.toLowerCase();
        if (!card.recognitions.some((entry: R) =>
          `${entry.award}|${entry.organization}|${entry.award_date}`.toLowerCase() === recognitionKey
        )) {
          card.recognitions.push(recognition);
        }
      }
      filmCardsByTitle.set(key, card);
    }
  }
  const filmCards = [...filmCardsByTitle.values()];
  const writingItems: R[] = [
    ...editableBooks.map((item) => ({ ...item, isBook: true })),
    ...postWritings,
    ...films.filter((item) => !item.award && !filmItems.some((film) => film.id === item.id))
      .sort((a, b) => `${b.created_at ?? ""}`.localeCompare(`${a.created_at ?? ""}`))
      .map((item) => ({ ...item, isBook: false, recordType: "film" })),
  ].slice(0, visibleWriting);
  const updates: R[] = [
    ...news.map((item) => ({ ...item, kind: "News", date: item.published_at, recordType: "news" })),
    ...events.map((item) => ({ ...item, kind: "Event", date: item.event_date, recordType: "event" })),
    ...postNews.map((item) => ({ ...item, kind: "News", date: item.published_at, recordType: "post" })),
    ...postEvents.map((item) => ({ ...item, kind: "Event", date: item.published_at, recordType: "post" })),
  ].sort((a: R, b: R) => {
    if (Boolean(a.featured) !== Boolean(b.featured)) return a.featured ? -1 : 1;
    return `${b.date ?? ""}`.localeCompare(`${a.date ?? ""}`);
  });
  const awards: R[] = [
    ...postAwards.map((item) => ({ ...item, recordType: "post" })),
    ...films.filter((item) => item.award).map((item) => ({ ...item, kind: "Award", date: item.award_date, recordType: "film" })),
  ].sort((a: R, b: R) => Boolean(b.featured) === Boolean(a.featured) ? `${b.date ?? b.published_at ?? ""}`.localeCompare(`${a.date ?? a.published_at ?? ""}`) : a.featured ? -1 : 1);
  const contentBySource: SectionContentData = {
    projects: sortedProjects.map((item) => sectionCard(item, String(item.title ?? "Project"), "project")),
    books: editableBooks.map((item) => sectionCard(item, String(item.title ?? "Book"), "post", "writing")),
    writing: postWritings.map((item) => sectionCard(item, String(item.title ?? "Writing"), "post", "writing")),
    certifications: sortedCertifications.map((item) => sectionCard(item, String(item.title ?? "Certification"), "certification")),
    research: sortedResearch.map((item) => sectionCard(item, String(item.title ?? "Research"), "research")),
    films: filmCards.map((item) => sectionCard(item, String(item.title ?? "Film"), String(item.recordType ?? "film"), "films")),
    news: updates.filter((item) => item.kind === "News").map((item) => sectionCard(item, String(item.title ?? "News"), String(item.recordType ?? "news"), "news")),
    events: updates.filter((item) => item.kind === "Event").map((item) => sectionCard(item, String(item.title ?? "Event"), String(item.recordType ?? "event"), "news")),
    awards: awards.map((item) => sectionCard(item, String(item.title ?? "Award"), String(item.recordType ?? "film"), "awards")),
    education: sortedEducation.map((item) => sectionCard(item, String(item.title ?? item.degree ?? item.institution ?? "Education"))),
    experience: sortedExperience.map((item) => sectionCard(item, String(item.title ?? item.position ?? item.company ?? "Experience"))),
  };
  const renderedSections: RenderedPortfolioSection[] = portfolioSections.map((section) => ({ ...section, contentBySource }));
  const sectionsById = new Map(renderedSections.map((section) => [section.id, section]));
  const customSections = renderedSections.filter((section) => section.custom && section.enabled);
  return (
    <>
      <style>{colors}</style>
      <Reveal />
      <main id="top" tabIndex={-1} className={`overflow-hidden ${cardShapeClass} ${cardSizeClass} ${contentOptions.live_border ? "portfolio-live-border" : ""}`}>
        <section className="relative mx-auto max-w-6xl px-6 pb-16 pt-12 md:pb-24 md:pt-20">
          <div className="hero-orb hero-orb-one" />
          <div className="hero-orb hero-orb-two" />
          <div className="hero-grid relative grid items-center gap-10 lg:grid-cols-[23rem_1fr]">
            <Entrance delay={0.12}>
              <PortraitFrame
                src={me.profile_image_url || "/profile.jpg"}
                alt={me.full_name ?? "Maruf Sharker Munna"}
                label={me.title ?? t(language, "Software Engineer")}
                aspect={photoAspect}
                radius={photoRadius}
                position={photoPosition}
                cardSize={photoCardSize}
                frameBorderEnabled={settings[0]?.photo_border_enabled !== false}
                lightStyle={["single", "double", "dashed", "pulse", "sweep", "none"].includes(settings[0]?.photo_light_style) ? settings[0].photo_light_style : "single"}
                frameStyle={["depth", "minimal", "glow", "outline", "neon", "glass", "classic", "polaroid", "circle"].includes(settings[0]?.photo_frame_style) ? settings[0].photo_frame_style : "depth"}
                frameColor={hex(settings[0]?.photo_frame_color, hex(settings[0]?.color1, "#0f766e"))}
                accentColor={hex(settings[0]?.photo_accent_color, hex(settings[0]?.color2, "#f59e0b"))}
                showLabel={settings[0]?.photo_show_label ?? true}
                motionEnabled={settings[0]?.photo_motion_enabled ?? true}
              />
            </Entrance>
            <Entrance delay={0.24}>
            <div className="max-w-3xl">
              {me.show_availability && me.availability_text && (
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-bold text-soft">
                  <span className="status-dot" />
                  {me.availability_text}
                </div>
              )}
              <p className="mb-4 font-code text-sm font-semibold uppercase tracking-[0.18em] text-[var(--c1)]">{me.title ?? t(language, "Software Engineer")}</p>
              <h1 id="hero-name" className="font-heading text-[3.5rem] font-bold leading-[0.92] tracking-[-0.055em] text-ink sm:text-7xl lg:text-[5.5rem]">
                {me.full_name ?? "Maruf Sharker Munna"}
              </h1>
              <div className="mt-5"><Typing key={language} language={language} /></div>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-soft">{me.short_intro ?? t(language, "Building thoughtful digital products with code, data and design.")}</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="#contact" className="rounded-full bg-[var(--c1)] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-teal-900/10 transition hover:-translate-y-0.5">{t(language, "Let's work together")}</a>
                {safe(me.resume_url) && <a href={me.resume_url} target="_blank" rel="noopener noreferrer" className="rounded-full border border-line bg-card px-6 py-3 text-sm font-bold text-ink transition hover:border-[var(--c1)]">{t(language, "Download CV")}</a>}
                {safe(me.github_url) && <a href={me.github_url} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-card text-soft transition hover:text-ink"><FaGithub className="h-5 w-5" /></a>}
                {safe(me.linkedin_url) && <a href={me.linkedin_url} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-card text-soft transition hover:text-ink"><FaLinkedinIn className="h-5 w-5" /></a>}
              </div>
            </div>
            </Entrance>
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-6">
          <Section id="about" eyebrow="Introduction" title="About me" intro="A little context about my work, interests and goals." language={language} section={sectionsById.get("about")}>
            <div className="grid gap-8 lg:grid-cols-[1.55fr_1fr]">
              <p className="text-xl leading-9 text-soft md:text-2xl md:leading-[1.55]">{me.about_text ?? t(language, "I am a software and data science enthusiast focused on building useful, human-centered technology.")}</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-line bg-card p-5"><p className="font-heading text-3xl font-bold text-ink"><AnimatedMetric value={projects.length} /><span className="text-[var(--c1)]">+</span></p><p className="mt-1 text-sm text-soft">{t(language, "Projects")}</p></div>
                <div className="rounded-2xl border border-line bg-card p-5"><p className="font-heading text-3xl font-bold text-ink"><AnimatedMetric value={skills.length} /><span className="text-[var(--c1)]">+</span></p><p className="mt-1 text-sm text-soft">{t(language, "Skills")}</p></div>
                <div className="rounded-2xl border border-line bg-card p-5"><p className="font-heading text-3xl font-bold text-ink"><AnimatedMetric value={research.length} /></p><p className="mt-1 text-sm text-soft">{t(language, "Research works")}</p></div>
                <div className="rounded-2xl border border-line bg-card p-5"><p className="font-heading text-3xl font-bold text-ink"><AnimatedMetric value={awards.length} /></p><p className="mt-1 text-sm text-soft">{t(language, "Awards")}</p></div>
                <div className="col-span-2 flex items-center gap-3 rounded-2xl border border-line bg-card p-5 text-sm text-soft"><MapPin className="h-5 w-5 text-[var(--c1)]" />{t(language, "Dhaka, Bangladesh")}</div>
              </div>
            </div>
          </Section>

          <Section id="skills" eyebrow="Toolkit" title="Skills & technologies" intro="A focused mix of engineering, data science and creative tools." language={language} section={sectionsById.get("skills")}>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {skills.map((s) => <SkillChip key={s.id} name={s.name} icon={s.icon} />)}
            </ul>
          </Section>

          <Section id="projects" eyebrow="Selected work" title="Featured projects" intro="Practical products and experiments that solve real problems." language={language} section={sectionsById.get("projects")}>
            <div className="grid gap-5 md:grid-cols-2">
              {sortedProjects.map((p, i) => (
                <Link key={p.id} href={detailHref("project", p.id)} className="project-card group relative block overflow-hidden rounded-[1.75rem] border border-line bg-card p-6 md:p-7" aria-label={`View details for ${p.title}`}>
                  <div className="mb-10 flex items-start justify-between">
                    <ArrowUpRight className="h-5 w-5 text-soft" />
                  </div>
                  {safe(p.image_url) ? (
                    <img src={safe(p.image_url)} alt={p.title} className="mb-6 aspect-video w-full rounded-2xl object-cover" />
                  ) : (
                    <ProjectVisualization title={p.title} description={p.short_description} technologies={p.technologies} />
                  )}
                  <CardIndex value={i + 1} />
                  <h3 className="font-heading text-2xl font-bold text-ink">{p.title}</h3>
                  <p className="mt-3 min-h-14 text-sm leading-7 text-soft">{p.short_description}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {(p.technologies ?? []).map((tech: string) => <span key={tech} className="rounded-full bg-page px-3 py-1.5 text-xs font-bold text-soft">{tech}</span>)}
                  </div>
                  <p className="mt-6 text-xs font-bold uppercase tracking-wider text-[var(--c1)]">{t(language, "Explore project details")}</p>
                </Link>
              ))}
            </div>
          </Section>

          <Section id="experience" eyebrow="Career" title="Experience" intro="My professional and collaborative work so far." language={language} section={sectionsById.get("experience")}>
            {experience.length ? (
              <div className="border-l border-line pl-6">
                {sortedExperience.map((e, i) => (
                  <Link key={e.id} href={detailHref("experience", e.id)} className="relative -ml-2 block rounded-2xl pb-10 pl-2 transition hover:bg-card/70 last:pb-0" aria-label={`View details for ${e.position}`}>
                    <span className="absolute -left-[31px] top-1 h-2.5 w-2.5 rounded-full bg-[var(--c1)] ring-4 ring-page" />
                    <CardIndex value={i + 1} />
                    <p className="mb-2 flex items-center gap-2 text-xs font-bold text-[var(--c1)]"><CalendarDays className="h-4 w-4" />{date(e.start_date, language)} — {e.currently_working ? t(language, "Present") : date(e.end_date, language)}</p>
                    <h3 className="font-heading text-xl font-bold text-ink">{e.position}</h3>
                    <p className="mt-1 text-sm font-semibold text-soft">{e.organization}{e.location ? ` · ${e.location}` : ""}</p>
                    {e.description && <p className="mt-3 max-w-3xl text-sm leading-7 text-soft">{e.description}</p>}
                    <p className="mt-3 text-xs font-bold uppercase tracking-wider text-[var(--c1)]">{t(language, "View details")}</p>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-line p-8 text-sm text-soft">{t(language, "Professional experience details are being updated.")}</p>
            )}
          </Section>

          <Section id="education" eyebrow="Academic" title="Education" intro="My formal education and major areas of study." language={language} section={sectionsById.get("education")}>
            <div className="grid gap-5">
              {sortedEducation.map((e, i) => (
                <Link key={e.id} href={detailHref("education", e.id)} className="grid gap-4 rounded-[1.75rem] border border-line bg-card p-6 transition hover:-translate-y-1 hover:shadow-lg md:grid-cols-[10rem_1fr] md:p-8" aria-label={`View details for ${e.degree}`}>
                  <div>
                    <CardIndex value={i + 1} />
                    <p className="text-xs font-bold uppercase tracking-wider text-[var(--c1)]">{date(e.start_date, language)} — {date(e.end_date, language)}</p>
                  </div>
                  <div>
                    <h3 className="font-heading text-2xl font-bold text-ink">{e.degree}</h3>
                    <p className="mt-1 font-semibold text-soft">{e.institution}{e.location ? ` · ${e.location}` : ""}</p>
                    {e.description && <p className="mt-4 text-sm leading-7 text-soft">{e.description}</p>}
                  </div>
                </Link>
              ))}
            </div>
          </Section>

          <Section id="research" eyebrow="Research" title="Research & publications" intro="Selected work in AI, machine learning and trustworthy clinical systems." language={language} section={sectionsById.get("research")}>
            <div className="space-y-4">
              {sortedResearch.map((r, i) => (
                <Link key={r.id} href={detailHref("research", r.id)} className="block overflow-hidden rounded-[1.75rem] border border-line bg-card p-5 transition hover:-translate-y-1 hover:shadow-lg md:p-6" aria-label={`View details for ${r.title}`}>
                  {safe(r.image_url) && <img src={r.image_url} alt={r.title} className="mb-5 aspect-video w-full rounded-2xl object-cover" />}
                  <div className="grid gap-4 md:grid-cols-[4rem_1fr_auto] md:items-center">
                    <div><CardIndex value={i + 1} /></div>
                    <div>
                      <h3 className="font-heading text-lg font-bold leading-snug text-ink">{r.title}</h3>
                      <p className="mt-2 text-xs font-bold uppercase tracking-wider text-soft">{r.publication_type}{r.publication_date ? ` · ${date(r.publication_date, language)}` : ""}</p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-ink">{t(language, "Read paper")}<ArrowUpRight className="h-4 w-4" /></span>
                  </div>
                </Link>
              ))}
            </div>
          </Section>

          <Section id="certifications" eyebrow="Credentials" title="Certifications" intro="Continuous learning across AI, development and professional tools." language={language} section={sectionsById.get("certifications")}>
            <Slider
              label={t(language, "Certifications")}
              dotClass="bg-[var(--c1)]"
              intervalMs={5000}
              itemsPerSlide={1}
              items={sortedCertifications.map((c, i) => {
                const keywords = certificateKeywords(typeof c.description === "string" ? c.description : null);
                return (
                  <Link key={c.id} href={detailHref("certification", c.id)} className={`certificate-card ${safe(c.image_url) ? "certificate-card-with-image" : ""} mx-auto flex w-full max-w-xl flex-col gap-4 rounded-[1.5rem] border border-line bg-card p-5 transition hover:-translate-y-1 hover:shadow-lg`} aria-label={`View details for ${c.title}`}>
                    {safe(c.image_url) && (
                      <div className="certificate-photo-frame">
                        <img src={c.image_url} alt={c.title} />
                      </div>
                    )}
                    <div>
                      <CardIndex value={i + 1} />
                      <h3 className="mt-3 font-heading text-lg font-bold leading-snug text-ink">{c.title}</h3>
                      {keywords.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {keywords.map((keyword) => (
                            <span key={keyword} className="rounded-full border border-line bg-page px-2.5 py-1 text-[11px] font-bold text-soft">{keyword}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            />
          </Section>

          <Section id="films" eyebrow="Visual storytelling" title="Film" intro="Each film and its festival recognition, listed individually." language={language} section={sectionsById.get("films")}>
            {filmCards.length ? (
              <div className="film-grid">
                {filmCards.map((f, i) => {
                  const cardContent = (
                    <>
                      <div className={`film-card-visual ${!safe(f.image_url) && !youtubeThumb(safe(f.video_url)) && !safe(f.video_url) ? "film-card-visual-empty" : ""}`}>
                        {safe(f.image_url) ? (
                          <img src={f.image_url} alt={f.title} />
                        ) : youtubeThumb(safe(f.video_url)) ? (
                          <img src={youtubeThumb(safe(f.video_url))} alt={f.title} />
                        ) : /\.(mp4|webm|mov)$/i.test(safe(f.video_url) ?? "") ? (
                          <video src={safe(f.video_url)} muted preload="metadata" playsInline />
                        ) : null}
                        {(safe(f.image_url) || youtubeThumb(safe(f.video_url))) && <div className="film-noise" />}
                      </div>
                      <div className="film-card-copy">
                        <CardIndex value={i + 1} />
                        <h3 className="font-heading text-xl font-bold text-ink">{f.title}</h3>
                        {f.recognitions.length > 0 ? (
                          <ul className="mt-3 space-y-3">
                            {f.recognitions.map((recognition: R, index: number) => (
                              <li key={`${recognition.award}-${recognition.organization}-${index}`} className="rounded-xl border border-line bg-page/60 p-3">
                                <p className="film-award">{t(language, recognition.award)}</p>
                                {recognition.organization && (
                                  <p className="mt-2 text-sm text-soft">
                                    {recognition.organization}
                                    {recognition.year ? ` · ${recognition.year}` : recognition.award_date ? ` · ${date(recognition.award_date, language)}` : ""}
                                  </p>
                                )}
                              </li>
                            ))}
                          </ul>
                        ) : f.organization ? (
                          <p className="mt-2 text-sm text-soft">{f.organization}</p>
                        ) : null}
                        {f.description && <p className="mt-3 text-sm leading-7 text-soft">{f.description}</p>}
                        {!f.isIndividualized && (
                          <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-ink">{t(language, "View project details")}<ArrowUpRight className="h-4 w-4" /></div>
                        )}
                      </div>
                    </>
                  );
                  const className = `film-card ${f.isIndividualized ? "film-card-static" : "block"} ${i === 0 ? "film-card-featured" : ""}`;
                  return f.isIndividualized ? (
                    <article key={`film-${f.title}`} className={className} aria-label={`Recognition for ${f.title}`}>
                      {cardContent}
                    </article>
                  ) : (
                    <Link key={`${f.recordType}-${f.id}`} href={detailHref(f.recordType, f.id, "films")} className={className} aria-label={`View details for ${f.title}`}>
                      {cardContent}
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-line p-8 text-sm text-soft">{t(language, "Film projects will appear here as they are added.")}</p>
            )}
          </Section>

          <Section id="writing" eyebrow="Creative work" title="Writing & Books" intro="Screenplays, poetry, narrative concepts and original storytelling." language={language} section={sectionsById.get("writing")}>
            <div className="space-y-14">
              {writingItems.length ? (
                <div className="writing-grid">
                  {writingItems.map((item, i) => (
                    <Link key={`${item.recordType}-${item.id}`} href={detailHref(item.recordType, item.id, "writing")} className="writing-card block" aria-label={`View details for ${item.title}`}>
                      {safe(item.image_url) && <img src={item.image_url} alt={item.title} className={`mb-3 w-full rounded-xl bg-page ${item.isBook ? "aspect-[4/5] max-h-96 object-cover" : "aspect-[2/1] max-h-40 object-contain p-1"}`} />}
                      <CardIndex value={i + 1} />
                      {item.isBook && <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--c2)]">{t(language, "Book")}</p>}
                      {item.award && <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--c1)]">{item.award}</p>}
                      <h3 className="mt-2 line-clamp-2 font-heading text-lg font-bold leading-tight text-ink md:text-xl">{item.title}</h3>
                      {item.organization && <p className="mt-1 text-sm text-soft">{item.organization}</p>}
                      {item.description && <p className="mt-1 line-clamp-2 text-[13px] leading-5 text-soft">{item.description}</p>}
                      <div className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-ink">{t(language, "Read / view")}<ArrowUpRight className="h-4 w-4" /></div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="rounded-2xl border border-dashed border-line p-8 text-sm text-soft">{t(language, "Writing projects will appear here as they are added.")}</p>
              )}

              <div className="space-y-10 border-t border-line pt-9">
                <div>
                  <h3 className="mb-5 font-heading text-xl font-bold text-ink">{t(language, "Books")}</h3>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {editableBooks.map((book, i) => (
                      <article key={book.title} className="writing-card rounded-2xl border border-line bg-card p-5">
                        <CardIndex value={i + 1} />
                        {safe(book.image_url) && <img src={safe(book.image_url)} alt={book.title} className="mb-4 aspect-[4/5] w-full rounded-xl bg-page object-cover" />}
                        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--c1)]">{t(language, book.work_type)}</p>
                        <h4 className="mt-2 font-heading text-lg font-bold leading-snug text-ink">{book.title}</h4>
                        {book.status && <p className="mt-2 text-sm font-semibold text-[var(--c2)]">{t(language, book.status)}</p>}
                        {book.publisher && <p className="mt-2 text-sm text-soft">{book.publisher}</p>}
                        <Link href={detailHref("post", book.id, "writing")} className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-ink">{t(language, "View book")}<ArrowUpRight className="h-4 w-4" /></Link>
                      </article>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="mb-4 font-heading text-xl font-bold text-ink">{t(language, "Selected screenplays")}</h3>
                  <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {postWritings.map((writing, i) => (
                      <li key={writing.id} className="flex items-center gap-3 rounded-xl border border-line bg-card px-4 py-3 text-sm font-semibold text-ink">
                        <span className="font-mono text-xs font-bold text-[var(--c1)]">{String(i + 1).padStart(2, "0")}</span>
                        <Link href={detailHref("post", writing.id, "writing")} className="min-w-0 flex-1 truncate transition hover:text-[var(--c1)]">{writing.title}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="border-t border-line pt-9">
                <div className="mb-6 flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--c1)]/10 text-[var(--c1)]"><BookOpen className="h-5 w-5" /></span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--c1)]">{t(language, "Free to read")}</p>
                    <h3 className="font-heading text-2xl font-bold text-ink">{t(language, "Free books")}</h3>
                  </div>
                </div>
                {freeBooks.length ? (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {freeBooks.map((book, i) => {
                      const accessUrl = safe(book.file_url) ?? safe(book.link_url);
                      return (
                        <article key={book.id} className="free-book-card overflow-hidden rounded-2xl border border-line bg-card">
                          {safe(book.image_url) && <img src={book.image_url} alt="" className="aspect-[4/5] w-full bg-page object-contain p-2" />}
                          <div className="p-5">
                            <CardIndex value={i + 1} />
                            <h4 className="font-heading text-lg font-bold text-ink">{book.title}</h4>
                            {book.description && <p className="mt-2 line-clamp-3 text-sm leading-6 text-soft">{book.description}</p>}
                            <div className="mt-5 flex flex-wrap items-center gap-4">
                              {accessUrl && <a href={accessUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--c1)]">{t(language, "Read for free")}<ArrowUpRight className="h-4 w-4" /></a>}
                              <Link href={detailHref("post", book.id, "writing")} className="text-sm font-semibold text-soft transition hover:text-ink">{t(language, "Details")}</Link>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <p className="rounded-2xl border border-dashed border-line p-6 text-sm text-soft">{t(language, "Free books will be available here for anyone who wants to read.")}</p>
                )}
              </div>
            </div>
          </Section>

          <Section id="awards" eyebrow="Recognition" title="Awards & Honours" intro="Festival selections, awards and notable recognition." language={language} section={sectionsById.get("awards")}>
            {awards.length ? (
              <div className="awards-grid">
                {awards.map((award, i) => (
                  <Link key={`${award.recordType}-${award.id}`} href={detailHref(award.recordType, award.id, "awards")} className="award-card block" aria-label={`View details for ${award.title}`}>
                    {safe(award.image_url) && <img src={award.image_url} alt={award.title} className="mb-5 aspect-video w-full rounded-xl object-cover" />}
                    <CardIndex value={i + 1} />
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--c2)]">{t(language, award.award || award.kind || "Award")}</p>
                    <h3 className="mt-2 font-heading text-xl font-bold text-ink">{award.title}</h3>
                    {award.organization && <p className="mt-2 text-sm text-soft">{award.organization}</p>}
                    {(award.date || award.published_at) && <p className="mt-3 text-xs font-bold text-[var(--c1)]">{date(award.date || award.published_at, language)}</p>}
                    <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-ink">{t(language, "View recognition")}<ArrowUpRight className="h-4 w-4" /></div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-line p-8 text-sm text-soft">{t(language, "Awards and honours will appear here.")}</p>
            )}
          </Section>

          <Section id="news" eyebrow="News corner" title="Latest updates" intro="A live-style snapshot of news, events and milestones." language={language} section={sectionsById.get("news")}>
            {updates.length > 0 ? (
              <div className="news-corner">
                <Link href={detailHref(updates[0].recordType, updates[0].id, "news")} className="news-lead block" aria-label={`Read ${updates[0].title}`}>
                  {safe(updates[0].image_url) && <img src={updates[0].image_url} alt={updates[0].title} className="mb-6 aspect-video w-full rounded-2xl object-cover" />}
                  <CardIndex value={1} />
                  <p className="news-kind">{updates[0].kind}</p>
                  <h3>{updates[0].title}</h3>
                  {updates[0].description && <p>{updates[0].description}</p>}
                  {updates[0].date && <p className="news-date">{date(updates[0].date, language)}</p>}
                  <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-ink">{t(language, "Read more")}<ArrowUpRight className="h-4 w-4" /></div>
                </Link>
                <div className="news-list">
                  {updates.slice(1, 5).map((item, i) => (
                    <Link key={`${item.recordType}-${item.id}`} href={detailHref(item.recordType, item.id, "news")} className="news-row" aria-label={`Read ${item.title}`}>
                      <div className="news-row-visual">
                        {safe(item.image_url)
                          ? <img src={item.image_url} alt="" />
                          : <span>{t(language, item.kind)}</span>}
                      </div>
                      <div>
                        <CardIndex value={i + 2} />
                        <h4>{item.title}</h4>
                        {item.date && <p>{date(item.date, language)}</p>}
                      </div>
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-[1.75rem] border border-dashed border-line bg-card p-8">
                <p className="font-heading text-xl font-bold text-ink">{t(language, "News feed is ready")}</p>
                <p className="mt-2 text-sm text-soft">{t(language, "Add a “News” or “Event” item from Admin → Content to publish it here.")}</p>
              </div>
            )}
          </Section>

          {customSections.map((section) => (
            <Section key={section.id} id={section.id} eyebrow="More" title={section.heading} language={language} section={section}>
              {section.body ? (
                <p className="whitespace-pre-wrap text-base leading-8 text-soft">{section.body}</p>
              ) : (
                <p className="rounded-2xl border border-dashed border-line p-6 text-sm text-soft">Add text for this section from Admin → Sections.</p>
              )}
            </Section>
          ))}

          <Section id="connect" eyebrow="Find me online" title="Let's connect" intro="Choose a platform and say hello. I look forward to connecting with you." language={language} section={sectionsById.get("connect")}>
            {socialLinks.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {socialLinks.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Connect with ${link.label}`}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-card px-5 py-4 font-semibold text-ink transition hover:-translate-y-1 hover:border-[var(--c1)] hover:shadow-lg"
                  >
                    <span className="truncate">{link.label}</span>
                    <ArrowUpRight className="h-5 w-5 shrink-0 text-[var(--c1)]" />
                  </a>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-line bg-card p-6 text-sm text-soft">
                {t(language, "Social profiles will appear here soon. You can also reach me through the contact form below.")}
              </div>
            )}
          </Section>

          <Section id="contact" eyebrow="Get in touch" title="Let's build something meaningful." intro="Have a project, opportunity or idea? I'd be happy to hear from you." language={language} section={sectionsById.get("contact")}>
            <div className="grid gap-8 rounded-[2rem] border border-line bg-card p-6 md:grid-cols-[1fr_1fr] md:p-10">
              <div>
                <p className="max-w-md text-lg leading-8 text-soft">{t(language, "Send me a message or reach out directly through email. I usually respond within a few days.")}</p>
                {me.email && <a href={`mailto:${me.email}`} className="mt-8 flex max-w-full items-start gap-3 break-all font-heading text-base font-bold text-ink sm:text-lg"><Mail className="mt-0.5 h-5 w-5 shrink-0 text-[var(--c1)]" /><span className="min-w-0 break-all">{me.email}</span></a>}
              </div>
              <ContactForm language={language} />
            </div>
          </Section>
        </div>
      </main>
    </>
  );
}
