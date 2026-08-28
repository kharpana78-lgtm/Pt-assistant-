/**
 * ENGINE LAYER — semantic response cache.
 * The legitimate way to make quota feel unlimited: identical & near-identical
 * questions are answered from cache for free, so real tokens are only spent on
 * genuinely new reasoning. Persisted in the DB so it survives restarts.
 */

import { createHash } from "node:crypto";

const mem = new Map<string, string>();
const MAX_MEM = 600;

export function cacheKey(question: string): string {
  const norm = question
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/[؟?.,،!؛;:«»"']/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return createHash("sha1").update(norm).digest("hex").slice(0, 24);
}

export function memGet(key: string): string | undefined {
  return mem.get(key);
}

export function memSet(key: string, value: string): void {
  if (mem.size >= MAX_MEM) {
    const first = mem.keys().next().value;
    if (first !== undefined) mem.delete(first);
  }
  mem.set(key, value);
}

/** Persistent layer — lazy imports to avoid circular deps at module load.
 *  Stores both the question (q) and the answer (a) so we can do fuzzy
 *  similarity matching, not just exact-hash matching. */
export async function dbGet(key: string): Promise<string | null> {
  try {
    const { db } = await import("@/db");
    const { records } = await import("@/db/schema");
    const { eq, and } = await import("drizzle-orm");
    const rows = await db.select({ data: records.data }).from(records)
      .where(and(eq(records.kind, "llm-cache"), eq(records.title, key))).limit(1);
    const a = (rows[0]?.data as { a?: string } | undefined)?.a;
    return a ?? null;
  } catch {
    return null;
  }
}

export async function dbSet(key: string, question: string, answer: string): Promise<void> {
  try {
    const { db } = await import("@/db");
    const { records } = await import("@/db/schema");
    const { eq, and } = await import("drizzle-orm");
    const existing = await db.select({ id: records.id }).from(records)
      .where(and(eq(records.kind, "llm-cache"), eq(records.title, key))).limit(1);
    if (existing[0]) {
      await db.update(records).set({ data: { q: question, a: answer } }).where(eq(records.id, existing[0].id));
    } else {
      await db.insert(records).values({ kind: "llm-cache", title: key, data: { q: question.slice(0, 500), a: answer.slice(0, 20000) } });
    }
  } catch { /* cache is best-effort */ }
}

/* ---------------- fuzzy similarity matching ---------------- */

function tokensOf(s: string): Set<string> {
  const norm = s.toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/[؟?.,،!؛;:«»"']/g, " ");
  return new Set(norm.split(/\s+/).filter((w) => w.length >= 3));
}

/** Jaccard-like overlap between two token sets (0..1). */
function similarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  const [small, big] = a.size <= b.size ? [a, b] : [b, a];
  for (const w of small) if (big.has(w)) inter++;
  return inter / Math.max(a.size, b.size);
}

const FUZZY_THRESHOLD = 0.72;

/** Fuzzy lookup: find a previously-cached question that's close enough.
 *  This is what drives consumption toward zero — similar questions reuse answers. */
export async function dbFuzzyGet(question: string): Promise<string | null> {
  try {
    const { db } = await import("@/db");
    const { records } = await import("@/db/schema");
    const { eq, desc } = await import("drizzle-orm");
    const rows = await db.select({ data: records.data }).from(records)
      .where(eq(records.kind, "llm-cache")).orderBy(desc(records.id)).limit(150);
    const qTokens = tokensOf(question);
    if (qTokens.size < 2) return null;
    let best: { score: number; answer: string } | null = null;
    for (const r of rows) {
      const d = r.data as { q?: string; a?: string } | undefined;
      if (!d?.q || !d?.a) continue;
      const score = similarity(qTokens, tokensOf(d.q));
      if (score >= FUZZY_THRESHOLD && (!best || score > best.score)) {
        best = { score, answer: d.a };
      }
    }
    return best?.answer ?? null;
  } catch {
    return null;
  }
}
