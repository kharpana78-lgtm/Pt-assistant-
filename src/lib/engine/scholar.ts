/**
 * ENGINE LAYER — the academic research network.
 * Runs alongside the web search so the assistant NEVER dead-ends:
 *  • CORE (core.ac.uk)     — the world's largest open-research aggregator
 *  • OpenAlex              — 250M+ scholarly works with free abstracts
 * Both run in parallel with PEDro and the general web.
 */

import { webSearch } from "@/lib/engine/web";

/** Site-scoped searches add authoritative sources to the network. */
export async function cochraneSearch(query: string, steps?: string[]): Promise<Array<{ title: string; url: string; snippet: string }>> {
  steps?.push("📖 Searching Cochrane systematic reviews…");
  try {
    const res = await webSearch(`${query} site:cochranelibrary.com`);
    return res.filter((r) => r.url.includes("cochranelibrary.com")).slice(0, 3);
  } catch { return []; }
}

export async function pubmedSearch(query: string, steps?: string[]): Promise<Array<{ title: string; url: string; snippet: string }>> {
  steps?.push("🧬 Searching PubMed…");
  try {
    const res = await webSearch(`${query} site:pubmed.ncbi.nlm.nih.gov`);
    return res.filter((r) => r.url.includes("pubmed.ncbi.nlm.nih.gov")).slice(0, 3);
  } catch { return []; }
}

export interface ScholarHit {
  title: string;
  url: string;
  year?: string;
  abstract?: string;
  source: "CORE" | "OpenAlex";
}

/** CORE.ac.uk: its site is a JS app, so we scope-search it (reliable & fast). */
export async function coreSearch(query: string, steps?: string[]): Promise<ScholarHit[]> {
  steps?.push("🎓 Searching CORE.ac.uk (open research)…");
  try {
    const res = await webSearch(`${query} site:core.ac.uk`);
    return res
      .filter((r) => r.url.includes("core.ac.uk"))
      .slice(0, 4)
      .map((r) => ({ title: r.title, url: r.url, abstract: r.snippet, source: "CORE" as const }));
  } catch {
    return [];
  }
}

function invertIndexToText(inv: Record<string, number[]> | null | undefined): string {
  if (!inv) return "";
  const pos: Array<[number, string]> = [];
  for (const [word, idxs] of Object.entries(inv)) {
    for (const i of idxs) pos.push([i, word]);
  }
  pos.sort((a, b) => a[0] - b[0]);
  return pos.map((p) => p[1]).join(" ");
}

/** OpenAlex: free scholarly API with abstracts — no key required. */
export async function openAlexSearch(query: string, steps?: string[]): Promise<ScholarHit[]> {
  steps?.push("🎓 Searching OpenAlex (250M+ research works)…");
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 6500);
  try {
    const res = await fetch(
      `https://api.openalex.org/works?search=${encodeURIComponent(query)}&per-page=4&select=id,title,publication_year,doi,abstract_inverted_index`,
      { headers: { "User-Agent": "PTMedical/1.0 (research assistant)" }, signal: ctrl.signal },
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const d = (await res.json()) as {
      results?: Array<{
        id: string;
        title?: string;
        publication_year?: number;
        doi?: string | null;
        abstract_inverted_index?: Record<string, number[]> | null;
      }>;
    };
    return (d.results ?? [])
      .filter((w) => w.title)
      .map((w) => ({
        title: w.title ?? "",
        url: w.doi ?? `https://openalex.org/works/${w.id.replace("https://openalex.org/", "")}`,
        year: w.publication_year ? String(w.publication_year) : undefined,
        abstract: invertIndexToText(w.abstract_inverted_index).slice(0, 1600),
        source: "OpenAlex" as const,
      }));
  } catch {
    return [];
  } finally {
    clearTimeout(t);
  }
}
