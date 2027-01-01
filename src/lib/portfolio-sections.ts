export const SECTION_CONTENT_SOURCES = [
  { id: "projects", label: "Projects" },
  { id: "books", label: "Books" },
  { id: "writing", label: "Writing" },
  { id: "certifications", label: "Certifications" },
  { id: "research", label: "Research" },
  { id: "films", label: "Films" },
  { id: "news", label: "News" },
  { id: "events", label: "Events" },
  { id: "awards", label: "Awards" },
  { id: "education", label: "Education" },
  { id: "experience", label: "Experience" },
] as const;

export const SECTION_BLOCK_TYPES = [
  { id: "text", label: "Title and text" },
  { id: "gallery", label: "Image gallery" },
  { id: "pdf", label: "PDF / document" },
  { id: "link", label: "Link / button" },
  { id: "records", label: "Existing content cards" },
] as const;

export type SectionContentSource = typeof SECTION_CONTENT_SOURCES[number]["id"];
export type SectionBlockType = typeof SECTION_BLOCK_TYPES[number]["id"];

export type SectionContentBlock = {
  id: string;
  type: SectionBlockType;
  title: string;
  text: string;
  images: string[];
  url: string;
  linkLabel: string;
  source: SectionContentSource;
  limit: number;
  showCard: boolean;
  showBackground: boolean;
};

export type PortfolioSubSection = {
  id: string;
  title: string;
  enabled: boolean;
  blocks: SectionContentBlock[];
};

export type PortfolioSection = {
  id: string;
  name: string;
  heading: string;
  enabled: boolean;
  custom: boolean;
  body: string;
  subSections: PortfolioSubSection[];
};

export const DEFAULT_PORTFOLIO_SECTIONS: PortfolioSection[] = [
  { id: "about", name: "About", heading: "About me", enabled: true, custom: false, body: "", subSections: [] },
  { id: "skills", name: "Skills", heading: "Skills & technologies", enabled: true, custom: false, body: "", subSections: [] },
  { id: "projects", name: "Projects", heading: "Featured projects", enabled: true, custom: false, body: "", subSections: [] },
  { id: "experience", name: "Experience", heading: "Experience", enabled: true, custom: false, body: "", subSections: [] },
  { id: "education", name: "Education", heading: "Education", enabled: true, custom: false, body: "", subSections: [] },
  { id: "research", name: "Research", heading: "Research & publications", enabled: true, custom: false, body: "", subSections: [] },
  { id: "certifications", name: "Certifications", heading: "Certifications", enabled: true, custom: false, body: "", subSections: [] },
  { id: "films", name: "Film", heading: "Film", enabled: true, custom: false, body: "", subSections: [] },
  { id: "writing", name: "Writing & Books", heading: "Writing & Books", enabled: true, custom: false, body: "", subSections: [] },
  { id: "awards", name: "Awards", heading: "Awards & Honours", enabled: true, custom: false, body: "", subSections: [] },
  { id: "news", name: "News", heading: "Latest updates", enabled: true, custom: false, body: "", subSections: [] },
  { id: "connect", name: "Connect", heading: "Let's connect", enabled: true, custom: false, body: "", subSections: [] },
  { id: "contact", name: "Contact", heading: "Let's build something meaningful.", enabled: true, custom: false, body: "", subSections: [] },
];

const CUSTOM_SECTION_ID = /^custom-[a-zA-Z0-9-]{1,80}$/;
const CONTENT_ID = /^[a-zA-Z0-9-]{1,100}$/;

export function isSafeContentUrl(value: unknown): value is string {
  return typeof value === "string" && (/^https?:\/\/[^/]+/i.test(value) || /^\/(?!\/)/.test(value));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isSectionContentSource(value: unknown): value is SectionContentSource {
  return SECTION_CONTENT_SOURCES.some((source) => source.id === value);
}

function isSectionBlockType(value: unknown): value is SectionBlockType {
  return SECTION_BLOCK_TYPES.some((type) => type.id === value);
}

function normalizeBlock(value: unknown): SectionContentBlock | null {
  if (!isRecord(value) || typeof value.id !== "string" || !CONTENT_ID.test(value.id)) return null;
  const type = isSectionBlockType(value.type) ? value.type : "text";
  const images = Array.isArray(value.images)
    ? value.images.filter((image): image is string => typeof image === "string").slice(0, 20)
    : [];
  const defaultCard = type === "gallery" || type === "pdf" || type === "records";
  const limit = typeof value.limit === "number" && Number.isFinite(value.limit)
    ? Math.max(1, Math.min(24, Math.floor(value.limit)))
    : 6;

  return {
    id: value.id,
    type,
    title: typeof value.title === "string" ? value.title.slice(0, 120) : "",
    text: typeof value.text === "string" ? value.text.slice(0, 10000) : "",
    images,
    url: typeof value.url === "string" ? value.url.slice(0, 2048) : "",
    linkLabel: typeof value.linkLabel === "string" ? value.linkLabel.slice(0, 100) : "",
    source: isSectionContentSource(value.source) ? value.source : "projects",
    limit,
    showCard: typeof value.showCard === "boolean" ? value.showCard : defaultCard,
    showBackground: typeof value.showBackground === "boolean" ? value.showBackground : defaultCard,
  };
}

function normalizeSubSections(value: unknown): PortfolioSubSection[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  return value.flatMap((item): PortfolioSubSection[] => {
    if (!isRecord(item) || typeof item.id !== "string" || !CONTENT_ID.test(item.id) || seen.has(item.id)) return [];
    seen.add(item.id);
    const seenBlocks = new Set<string>();
    const blocks = Array.isArray(item.blocks)
      ? item.blocks.map(normalizeBlock).filter((block): block is SectionContentBlock => {
        if (!block || seenBlocks.has(block.id)) return false;
        seenBlocks.add(block.id);
        return true;
      }).slice(0, 100)
      : [];
    return [{
      id: item.id,
      title: typeof item.title === "string" ? item.title.slice(0, 120) : "New sub-section",
      enabled: typeof item.enabled === "boolean" ? item.enabled : true,
      blocks,
    }];
  }).slice(0, 40);
}

export function getPortfolioSections(value: unknown): PortfolioSection[] {
  const saved = Array.isArray(value) ? value : [];
  const savedById = new Map(
    saved
      .filter(isRecord)
      .filter((section) => typeof section.id === "string")
      .map((section) => [section.id as string, section])
  );
  const defaults = DEFAULT_PORTFOLIO_SECTIONS.map((section) => {
    const stored = savedById.get(section.id);
    if (!stored) return { ...section };
    return {
      ...section,
      name: typeof stored.name === "string" ? stored.name : section.name,
      heading: typeof stored.heading === "string" ? stored.heading : section.heading,
      enabled: typeof stored.enabled === "boolean" ? stored.enabled : section.enabled,
      subSections: normalizeSubSections(stored.subSections),
    };
  });
  const custom = saved
    .filter(isRecord)
    .filter((section) => typeof section.id === "string" && CUSTOM_SECTION_ID.test(section.id))
    .map((section): PortfolioSection => ({
      id: section.id as string,
      name: typeof section.name === "string" ? section.name : "New section",
      heading: typeof section.heading === "string" ? section.heading : "New section",
      enabled: typeof section.enabled === "boolean" ? section.enabled : true,
      custom: true,
      body: typeof section.body === "string" ? section.body : "",
      subSections: normalizeSubSections(section.subSections),
    }));

  const beforeConnect = defaults.filter((section) => section.id !== "connect" && section.id !== "contact");
  const ending = defaults.filter((section) => section.id === "connect" || section.id === "contact");
  return [...beforeConnect, ...custom, ...ending];
}
