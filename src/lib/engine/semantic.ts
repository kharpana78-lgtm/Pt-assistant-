/**
 * ENGINE LAYER — semantic search engine (future-tech retrieval).
 * Builds a TF-IDF inverted index over the entire knowledge base at load time,
 * so lookups are fast and meaning-aware (rare terms weigh more than common
 * filler). This is the retrieval backbone that makes the assistant accurate.
 */

interface Entry {
  id: string;
  kind: "topic" | "condition" | "exercise" | "assessment" | "technique";
  title: string;
  body: string;
}

let index: Map<string, Map<string, number>> | null = null; // term -> (entryIdx -> tf)
let idf: Map<string, number> | null = null;
let entries: Entry[] = [];

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

function buildIndex(): void {
  if (index) return;
  // Lazy imports to avoid circular deps at module init.
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { TOPICS } = require("@/lib/knowledge/topics") as typeof import("@/lib/knowledge/topics");
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { CONDITIONS } = require("@/lib/knowledge/conditions") as typeof import("@/lib/knowledge/conditions");
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { EXERCISES } = require("@/lib/knowledge/exercises") as typeof import("@/lib/knowledge/exercises");
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { ASSESSMENTS } = require("@/lib/knowledge/assessments") as typeof import("@/lib/knowledge/assessments");
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { TECHNIQUES } = require("@/lib/knowledge/techniques") as typeof import("@/lib/knowledge/techniques");

  entries = [];
  for (const t of TOPICS) entries.push({ id: `topic:${t.en}`, kind: "topic", title: t.en, body: `${t.ar} ${t.brief}` });
  for (const c of CONDITIONS) entries.push({ id: `cond:${c.id}`, kind: "condition", title: c.name, body: `${c.ar} ${c.summary}` });
  for (const e of Object.values(EXERCISES)) entries.push({ id: `ex:${e.id}`, kind: "exercise", title: e.name, body: `${e.ar} ${e.how} ${e.why}` });
  for (const a of ASSESSMENTS) entries.push({ id: `assess:${a.id}`, kind: "assessment", title: a.name, body: `${a.arName} ${a.purpose}` });
  for (const t of TECHNIQUES) entries.push({ id: `tech:${t.id}`, kind: "technique", title: t.name, body: `${t.ar} ${t.summary}` });

  const inv = new Map<string, Map<string, number>>();
  const df = new Map<string, number>();
  entries.forEach((entry, idx) => {
    const tokens = new Set(tokenize(`${entry.title} ${entry.body}`));
    for (const tok of tokens) {
      if (!inv.has(tok)) inv.set(tok, new Map());
      inv.get(tok)!.set(String(idx), 1);
      df.set(tok, (df.get(tok) ?? 0) + 1);
    }
  });
  const N = entries.length;
  idf = new Map();
  for (const [tok, d] of df) idf.set(tok, Math.log((N + 1) / (d + 1)) + 1);
  index = inv;
}

export interface SemanticHit {
  id: string;
  kind: Entry["kind"];
  title: string;
  body: string;
  score: number;
}

/** Semantic retrieval: TF-IDF ranked matches for a query. */
export function semanticSearch(query: string, topK = 6): SemanticHit[] {
  buildIndex();
  if (!index || !idf) return [];
  const qTokens = tokenize(query);
  if (qTokens.length === 0) return [];
  const scores = new Map<string, number>();
  for (const tok of qTokens) {
    const postings = index.get(tok);
    if (!postings) continue;
    const weight = idf.get(tok) ?? 1;
    for (const [entryIdx, tf] of postings) {
      scores.set(entryIdx, (scores.get(entryIdx) ?? 0) + tf * weight);
    }
  }
  return Array.from(scores.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, topK)
    .map(([entryIdx, score]) => {
      const e = entries[Number(entryIdx)];
      return { id: e.id, kind: e.kind, title: e.title, body: e.body, score: Math.round(score * 100) / 100 };
    });
}

/** Confidence score (0..1) for how well a query matches its top result. */
export function matchConfidence(query: string): number {
  const hits = semanticSearch(query, 1);
  if (hits.length === 0) return 0;
  const top = hits[0].score;
  // Normalize the TF-IDF score into a rough 0..1 confidence band.
  return Math.min(1, top / 12);
}

/** Query expansion: pull the most relevant knowledge titles to broaden a query. */
export function expandQuery(query: string): string[] {
  return semanticSearch(query, 3).map((h) => h.title);
}
