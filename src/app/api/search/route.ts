import { isAdmin } from "@/lib/admin-check";

const PORTFOLIO_NAME = "Maruf Sharker Munna";

export async function POST(req: Request) {
  if (!(await isAdmin())) return Response.json({ error: "Not allowed" }, { status: 401 });
  let body: { query?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid search request." }, { status: 400 });
  }
  const keyword = String(body.query ?? "").replace(/\s+/g, " ").trim();
  if (!keyword) return Response.json({ error: "Enter a topic keyword to search." }, { status: 400 });
  if (keyword.length > 120) {
    return Response.json({ error: "Keep the topic keyword under 120 characters." }, { status: 400 });
  }
  const nameOnlySearch = normalizeText(keyword) === normalizeText(PORTFOLIO_NAME);
  const searchQuery = nameOnlySearch
    ? `"${PORTFOLIO_NAME}"`
    : `"${PORTFOLIO_NAME}" "${keyword}"`;

  try {
    const items = await searchWeb(searchQuery, nameOnlySearch ? "" : keyword);
    if (!items.length) {
      return Response.json({
        items: [],
        query: searchQuery,
        message: nameOnlySearch
          ? `No search results mentioning “${PORTFOLIO_NAME}” were found.`
          : `No results mentioning both “${PORTFOLIO_NAME}” and “${keyword}” were found.`,
      });
    }
    return Response.json({ items, query: searchQuery });
  } catch (error) {
    console.error("[admin-search] Web search failed:", error);
    return Response.json({ error: "The web search service is temporarily unavailable." }, { status: 502 });
  }
}

async function searchWeb(query: string, keyword: string) {
  const headers = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36",
    "Accept-Language": "en-US,en;q=0.9,bn;q=0.8",
  };
  const response = await fetch(`https://www.bing.com/search?format=rss&count=20&q=${encodeURIComponent(query)}`, {
    headers,
    next: { revalidate: 900 },
  });
  if (!response.ok) throw new Error(`Web search returned ${response.status}`);

  const candidates = parseBingRss(await response.text());
  return uniqueResults(candidates.filter((result) => isRelevant(result, keyword))).slice(0, 10);
}

type SearchResult = {
  title: string;
  description: string;
  link_url: string;
  category: string;
};

function clean(text: string) {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\\u([0-9a-f]{4})/gi, (_, code) => String.fromCharCode(parseInt(code, 16)))
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeText(text: string) {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function isRelevant(result: SearchResult, keyword: string) {
  const searchableText = normalizeText(`${result.title} ${result.description}`);
  const requiredName = normalizeText("Maruf Sharker Munna");
  if (!searchableText.includes(requiredName)) return false;

  const keywordTerms = normalizeText(keyword).split(" ").filter(Boolean);
  return keywordTerms.every((term) => searchableText.split(" ").some((word) =>
    word === term || (term.length >= 4 && word.startsWith(term))
  ));
}

function makeResult(title: string, description: string, link: string): SearchResult | null {
  const cleanTitle = clean(title);
  const cleanDescription = clean(description);
  let destination: URL;
  try {
    destination = new URL(clean(link));
  } catch {
    return null;
  }
  if (!cleanTitle || destination.protocol !== "https:" || /(^|\.)bing\.com$/i.test(destination.hostname)) return null;
  return {
    title: cleanTitle,
    description: cleanDescription,
    link_url: destination.href,
    category: inferCategory(`${cleanTitle} ${cleanDescription}`),
  };
}

function parseBingRss(xml: string) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)]
    .map((match) => {
      const item = match[1];
      return makeResult(
        item.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "",
        item.match(/<description>([\s\S]*?)<\/description>/i)?.[1] ?? "",
        item.match(/<link>([\s\S]*?)<\/link>/i)?.[1] ?? ""
      );
    })
    .filter((item): item is SearchResult => item !== null);
}

function uniqueResults(results: SearchResult[]) {
  return results.filter((item, index, all) =>
    item.link_url &&
    all.findIndex((other) => other.link_url === item.link_url) === index
  );
}

function inferCategory(text: string) {
  const value = text.toLowerCase();
  if (/film|cinema|movie|screenplay|festival|filmmaker/.test(value)) return "film";
  if (/certificate|credential|certification|course/.test(value)) return "certificate";
  if (/book|author|literature|novel/.test(value)) return "book";
  if (/event|conference|seminar|workshop|award/.test(value)) return "event";
  if (/document|pdf|report|paper|thesis/.test(value)) return "document";
  return "news";
}
