/**
 * Headline feed used by the current-affairs daily quiz.
 *
 * Why this exists: Gemini on a free-tier key has no Google Search grounding
 * (that returns 429), so asking it for "yesterday's news" produces an empty
 * array — the model has no way to know what happened. Feeding it real
 * headlines from publisher RSS feeds makes the questions possible without
 * billing.
 */

export type Headline = { title: string; source: string; date: string };

// Google News blocks Cloudflare egress with 503, so these are publisher feeds
// that answer 200 from a Worker (verified 2026-12-22).
const FEEDS = [
  "https://indianexpress.com/section/india/feed/",
  "https://timesofindia.indiatimes.com/rssfeedstopstories.cms",
  "https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml",
  "https://www.business-standard.com/rss/home_page_top_stories.rss",
];

const MAX_HEADLINES = 25;

// Feeds are general news, so put exam-relevant items first (schemes, Parliament,
// appointments, economy, science, sports) and let the model pick from those.
const EXAM_WORDS =
  /\b(parliament|bill|act|scheme|yojana|award|appoint|appointed|named|elected|isro|drdo|defence|army|navy|air force|missile|satellite|rbi|gdp|inflation|repo|bank|budget|summit|treaty|agreement|pact|minister|ministry|government|supreme court|high court|verdict|index|report|rank|policy|cabinet|president|prime minister|governor|election|census|un|unesco|who|olympic|cricket|world cup|champion)\b/i;

function decodeEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tag(item: string, name: string): string {
  const m = new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i").exec(item);
  return m ? decodeEntities(m[1]!) : "";
}

/** IST calendar date (YYYY-MM-DD) of a timestamp. */
function istDate(iso: string): string {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "";
  return new Date(t + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

async function fetchFeed(url: string): Promise<Headline[]> {
  const res = await fetch(url, {
    headers: { "user-agent": "Mozilla/5.0 (compatible; SSCMentorAI/1.0)" },
  });
  if (!res.ok) return [];
  const xml = await res.text();

  const items = xml.match(/<item>[\s\S]*?<\/item>/gi) ?? [];
  return items.map((item) => {
    const rawTitle = tag(item, "title");
    const source = tag(item, "source");
    // Google News appends " - Publisher" to every title; drop it, the source
    // tag already carries the publisher.
    const title = source && rawTitle.endsWith(` - ${source}`)
      ? rawTitle.slice(0, -(source.length + 3))
      : rawTitle;
    return { title, source, date: istDate(tag(item, "pubDate")) };
  });
}

/**
 * Headlines reported on `dateIso` (IST). Falls back to the freshest headlines
 * when the feed has nothing for that exact day, so the quiz degrades to "best
 * available news" instead of failing outright.
 */
export async function fetchHeadlinesFor(dateIso: string): Promise<Headline[]> {
  const results = await Promise.allSettled(FEEDS.map(fetchFeed));
  const all = results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));

  const seen = new Set<string>();
  const unique = all.filter((h) => {
    if (!h.title) return false;
    const key = h.title.toLowerCase().slice(0, 80);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const onDay = unique.filter((h) => h.date === dateIso);
  const pool = onDay.length >= 5 ? onDay : unique;

  return pool
    .map((h) => ({ h, score: EXAM_WORDS.test(h.title) ? 1 : 0 }))
    .sort((a, b) => b.score - a.score || (a.h.date < b.h.date ? 1 : -1))
    .slice(0, MAX_HEADLINES)
    .map((x) => x.h);
}
