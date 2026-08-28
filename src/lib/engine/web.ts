/**
 * ENGINE LAYER — autonomous web capabilities.
 * The assistant can: search the web (DuckDuckGo HTML + Bing fallback with
 * redirect decoding), READ any URL it is given (articles, PDFs, YouTube
 * videos with chapters) and return clean content for the comprehension
 * layer to summarize.
 */

import { parsePdf } from "@/lib/files";

export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
}

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function stripTags(html: string): string {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
      .replace(/<header[\s\S]*?<\/header>/gi, " ")
      .replace(/<footer[\s\S]*?<\/footer>/gi, " ")
      .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  ).replace(/\s+/g, " ").trim();
}

async function fetchRaw(url: string, timeoutMs = 12000): Promise<{ body: ArrayBuffer; contentType: string; finalUrl: string }> {
  const attempt = async (withUa: boolean) => {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const headers: Record<string, string> = { "Accept-Language": "en-US,en;q=0.8,ar;q=0.6", "Accept": "text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.8" };
      if (withUa) headers["User-Agent"] = UA;
      return await fetch(url, { headers, signal: ctrl.signal, redirect: "follow" });
    } finally {
      clearTimeout(t);
    }
  };
  let res = await attempt(true);
  // Some servers fingerprint browser UAs coming from datacenter IPs — retry bare
  if (res.status === 403 || res.status === 406) res = await attempt(false);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body = await res.arrayBuffer();
  return { body, contentType: res.headers.get("content-type") ?? "", finalUrl: res.url };
}

/* ---------------- search ---------------- */

async function searchDuckDuckGo(q: string): Promise<SearchResult[]> {
  const { body } = await fetchRaw(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`, 7000);
  const html = new TextDecoder().decode(body);
  const results: SearchResult[] = [];
  const blocks = html.split(/class="result__body"/).slice(1);
  for (const block of blocks.slice(0, 5)) {
    const m = block.match(/href="([^"]+)"[^>]*class="result__a"[^>]*>([\s\S]*?)<\/a>/);
    const sn = block.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>/);
    if (!m) continue;
    let url = decodeEntities(m[1]);
    if (url.includes("uddg=")) {
      try { url = decodeURIComponent(url.split("uddg=")[1].split("&")[0]); } catch { /* keep */ }
    }
    results.push({ title: stripTags(m[2]).slice(0, 140), url, snippet: sn ? stripTags(sn[1]).slice(0, 260) : "" });
  }
  return results;
}

function decodeBingUrl(href: string): string {
  const m = href.match(/[?&]u=a1([A-Za-z0-9_-]+)/);
  if (m) {
    try {
      const pad = m[1].replace(/-/g, "+").replace(/_/g, "/");
      return atob(pad + "=".repeat((4 - (pad.length % 4)) % 4));
    } catch { /* fall through */ }
  }
  if (href.startsWith("http")) return href.split("&")[0];
  return href;
}

async function searchBing(q: string): Promise<SearchResult[]> {
  const { body } = await fetchRaw(`https://www.bing.com/search?q=${encodeURIComponent(q)}&count=8`, 7000);
  const html = new TextDecoder().decode(body);
  const results: SearchResult[] = [];
  const blocks = html.split(/<li class="b_algo"/).slice(1);
  for (const block of blocks.slice(0, 5)) {
    const titleM = block.match(/<h2[\s\S]*?<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
    const snM = block.match(/<p[^>]*>([\s\S]*?)<\/p>/);
    if (!titleM) continue;
    const url = decodeBingUrl(decodeEntities(titleM[1]));
    results.push({
      title: stripTags(titleM[2]).slice(0, 140),
      url,
      snippet: snM ? stripTags(snM[1]).slice(0, 280) : "",
    });
  }
  return results;
}

export async function webSearch(query: string, steps?: string[]): Promise<SearchResult[]> {
  steps?.push(`🌐 Searching the web: “${query}”`);
  try {
    const r = await searchDuckDuckGo(query);
    if (r.length > 0) return r;
  } catch {
    steps?.push("DuckDuckGo unavailable — switching engine…");
  }
  try {
    return await searchBing(query);
  } catch {
    steps?.push("Web search engines unreachable right now.");
    return [];
  }
}

/* ---------------- page / pdf / video reading ---------------- */

export interface PageDigest {
  url: string;
  title: string;
  text: string;
  isYouTube: boolean;
  isPdf: boolean;
}

export async function readUrl(url: string, steps?: string[]): Promise<PageDigest | null> {
  steps?.push(`🔗 Opening: ${url.slice(0, 80)}`);
  try {
    const u = new URL(url);
    const isYouTube = /youtube\.com|youtu\.be/.test(u.hostname);
    const looksPdf = /\.pdf($|\?)/i.test(u.pathname);

    const { body, contentType, finalUrl } = await fetchRaw(url, 8000);

    // PDF — either by extension or content-type
    if (looksPdf || contentType.includes("pdf")) {
      steps?.push("📄 PDF detected — parsing the document itself…");
      const text = await parsePdf(Buffer.from(body));
      return { url: finalUrl, title: decodeURIComponent(u.pathname.split("/").pop() ?? url).replace(/\.pdf$/i, ""), text: text.slice(0, 30000), isYouTube: false, isPdf: true };
    }

    const html = new TextDecoder().decode(body);

    if (isYouTube) {
      const title = decodeEntities(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "").replace(/ - YouTube$/, "");
      const descMatch = html.match(/"shortDescription":"((?:[^"\\]|\\.)*)"/);
      let desc = "";
      if (descMatch) {
        try { desc = JSON.parse(`"${descMatch[1]}"`) as string; } catch { desc = descMatch[1]; }
      }
      const channel = html.match(/"ownerChannelName":"((?:[^"\\]|\\.)*)"/)?.[1] ?? "";
      const lengthSecs = Number(html.match(/"lengthSeconds":"(\d+)"/)?.[1] ?? 0);
      const dur = lengthSecs ? `${Math.floor(lengthSecs / 60)} min` : "";
      const chapters = desc.split("\n").filter((l) => /^\s*\d{1,2}:\d{2}/.test(l)).slice(0, 12);
      const textParts = [
        `YouTube video — Channel: ${channel}${dur ? ` — Length: ${dur}` : ""}`,
        chapters.length > 0 ? `Video chapters:\n${chapters.join("\n")}` : "",
        `Full description:\n${desc.slice(0, 5000)}`,
      ].filter(Boolean);
      steps?.push(chapters.length > 0 ? "🎬 Extracted title, channel, chapters & description." : "🎬 Extracted title, channel & description.");
      return { url, title, text: textParts.join("\n\n"), isYouTube: true, isPdf: false };
    }

    // HTML article: prefer semantic meta + main content
    const ogTitle = html.match(/property="og:title"[^>]*content="([^"]*)"/)?.[1] ?? html.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] ?? url;
    const description = html.match(/(?:name="description"|property="og:description")[^>]*content="([^"]*)"/)?.[1] ?? "";
    let bodyHtml = html;
    const article = html.match(/<article[\s\S]*?<\/article>/i) ?? html.match(/<main[\s\S]*?<\/main>/i);
    if (article) bodyHtml = article[0];
    const text = (description ? description + ". " : "") + stripTags(bodyHtml);
    steps?.push(`📖 Extracted ${Math.round(text.length / 1000)}k characters of readable content.`);
    return { url, title: decodeEntities(ogTitle).trim().slice(0, 160), text: text.slice(0, 30000), isYouTube: false, isPdf: false };
  } catch {
    steps?.push("⚠️ Could not fetch that link (site may block bots).");
    return null;
  }
}

/* ---------------- PEDro (Physiotherapy Evidence Database) ---------------- */

export interface PedroResult {
  title: string;
  url: string;
  type: string; // trial | systematic review | practice guideline
  score: string; // PEDro score /10 or N/A
}

/** Search PEDro — the official evidence database for physiotherapy. */
async function pedroFetch(query: string): Promise<PedroResult[]> {
  const url = `https://search.pedro.org.au/search-results?calc_text=${encodeURIComponent(query)}&-find=Search`;
  const { body } = await fetchRaw(url, 9000);
  const html = new TextDecoder().decode(body);
  const results: PedroResult[] = [];
  const rowRe = /<tr>\s*<td><a href="(https:\/\/search\.pedro\.org\.au\/search-results\/record-detail\/\d+)"[^>]*>([\s\S]*?)<\/a><\/td>\s*<td>([\s\S]*?)<\/td>\s*<td>([\s\S]*?)<\/td>/g;
  let m: RegExpExecArray | null;
  while ((m = rowRe.exec(html)) !== null && results.length < 8) {
    results.push({
      url: m[1],
      title: decodeEntities(stripTags(m[2])).trim().slice(0, 220),
      type: stripTags(m[3]).trim(),
      score: stripTags(m[4]).trim(),
    });
  }
  return results;
}

export async function pedroSearch(query: string, steps?: string[]): Promise<PedroResult[]> {
  steps?.push(`📚 Searching PEDro (physiotherapy evidence database): “${query}”`);
  try {
    // PEDro ANDs every term — long queries zero out. Progressive shortening retry.
    const words = query.split(/\s+/).filter(Boolean);
    const attempts = words.length > 3 ? [words.join(" "), words.slice(0, 3).join(" "), words.slice(0, 2).join(" ")] : [words.join(" ")];
    for (const q of attempts) {
      if (q.trim().length < 3) continue;
      const results = await pedroFetch(q);
      if (results.length > 0) {
        steps?.push(`📚 Found ${results.length} PEDro record(s).`);
        return results;
      }
    }
    steps?.push("📚 Found 0 PEDro records.");
    return [];
  } catch {
    steps?.push("⚠️ PEDro is unreachable right now.");
    return [];
  }
}

/** Fetch a PEDro record page and extract citation + abstract. */
export async function pedroDetail(url: string, steps?: string[]): Promise<{ title: string; text: string } | null> {
  try {
    const { body } = await fetchRaw(url, 15000);
    const html = new TextDecoder().decode(body);
    const title = decodeEntities(html.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] ?? "").replace(/^Pedro\s*[-–]?\s*/i, "").trim();
    const text = stripTags(html).slice(0, 9000);
    steps?.push("📖 Read the PEDro record (citation + abstract).");
    return { title, text };
  } catch {
    return null;
  }
}

/* ---------------- Physiopedia (the physiotherapy encyclopedia) ---------------- */

function toWikiSlug(s: string): string {
  return s
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("_")
    .replace(/[^\w_-]/g, "");
}

export interface PhysiopediaDigest {
  title: string;
  url: string;
  text: string;
}

/** Direct article lookup on Physiopedia — the Wikipedia of physiotherapy. */
export async function physiopediaLookup(topic: string, steps?: string[]): Promise<PhysiopediaDigest | null> {
  // Strip English & Arabic definite articles ("the", "الـ", "ال") before slugifying
  const stripArticles = (s: string) =>
    s.replace(/^(the|a|an)\s+/i, "").split(/\s+/).map((w) => w.replace(/^الـ?/, "")).join(" ");
  const candidates = [toWikiSlug(topic), toWikiSlug(stripArticles(topic))];
  for (const slug of candidates) {
    if (slug.length < 3) continue;
    const url = `https://www.physio-pedia.com/${slug}`;
    try {
      steps?.push(`📖 Checking Physiopedia: ${slug.replace(/_/g, " ")}`);
      const { body } = await fetchRaw(url, 8000);
      const html = new TextDecoder().decode(body);
      if (/<title>404|Page not found/i.test(html)) continue;
      const content = html.match(/<div[^>]*id="mw-content-text"[\s\S]*?<\/div>/i)?.[0] ?? html;
      const text = stripTags(content).slice(0, 12000);
      if (text.length > 400) {
        const title = decodeEntities(html.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] ?? slug.replace(/_/g, " ")).replace(/\s*[-–]\s*Physiopedia.*$/i, "").trim();
        return { title, url, text };
      }
    } catch {
      /* try next */
    }
  }
  return null;
}

/* ---------------- Encyclopedia fallback (Wikipedia APIs — bot friendly) ---------------- */

async function fetchJsonLocal(url: string, timeoutMs = 12000): Promise<Record<string, unknown> | null> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA }, signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

export interface EncyclopediaDigest {
  title: string;
  url: string;
  text: string;
  source: "Physiopedia" | "Wikipedia";
}

/**
 * Encyclopedia lookup: try Physiopedia first (the physiotherapy canon),
 * then fall back to Wikipedia's official APIs when sites block bots.
 */
export async function encyclopediaLookup(topic: string, steps?: string[]): Promise<EncyclopediaDigest | null> {
  const physio = await physiopediaLookup(topic, steps);
  if (physio) return { ...physio, source: "Physiopedia" };
  steps?.push("📖 Falling back to Wikipedia's knowledge APIs…");
  const sr = await fetchJsonLocal(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(topic)}&srlimit=3&format=json`);
  const search = (sr?.query as { search?: Array<{ title: string }> } | undefined)?.search ?? [];
  if (search.length === 0) return null;
  const title = search[0].title;
  const sum = await fetchJsonLocal(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}`);
  const extract = (sum?.extract as string) ?? "";
  if (!extract || extract.length < 120) return null;
  const urls = (sum?.content_urls as { desktop?: { page?: string } } | undefined)?.desktop?.page;
  steps?.push(`📖 Encyclopedia matched: ${title}`);
  return {
    title: (sum?.title as string) ?? title,
    url: urls ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`,
    text: extract,
    source: "Wikipedia",
  };
}

export const URL_RE = /https?:\/\/[^\s<>")\]]+/g;
