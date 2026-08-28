/**
 * ENGINE LAYER — NEURAL MESH ROUTER (Medooo-class backbone, v3).
 * Providers: Pollinations keyless open mesh (always on) → Gemini → Groq →
 * DeepSeek → Kimi → OpenAI → Claude.
 *
 * v3 headline: deep reasoning no longer needs ANY api key — open-weights
 * models (GPT-OSS-20B & mirrors) run free on third-party servers and the
 * circuit-breaker mesh treats them exactly like the keyed brains.
 *
 * What makes v2 feel like it came from the future:
 *   1. CIRCUIT BREAKERS — a provider that fails twice in a row is benched for
 *      30s so requests never waste time on a dead endpoint.
 *   2. ADAPTIVE ORDERING — providers are ranked live by success-rate × speed
 *      (latency EMA). The healthiest brain always answers first.
 *   3. RACE MODE — deep clinical questions fire the two healthiest providers
 *      IN PARALLEL; the first valid answer wins and the loser is aborted.
 *      Latency becomes min(A, B) instead of A-then-B.
 *   4. TELEMETRY — every call records latency & outcome; /api/health/knowledge
 *      surfaces the live mesh status.
 *   5. SEMANTIC CACHE — repeated & similar questions still answer at zero cost.
 *
 * The genuinely-unlimited layers (free forever, no keys needed) remain active
 * regardless: local knowledge library + PEDro + CORE + OpenAlex + Wikipedia.
 */

import { cacheKey, memGet, memSet, dbGet, dbSet, dbFuzzyGet } from "@/lib/engine/llmcache";

export function llmEnabled(): boolean {
  // v3: the keyless open-model mesh (Pollinations — GPT-OSS open weights hosted
  // on third-party servers) means the deep brain is ALWAYS ON. Zero keys, zero
  // spend, forever. Owner keys still upgrade the mesh when present.
  if (process.env.LLM_DISABLED === "true") return false;
  return true;
}

export interface LlmMessage { role: "system" | "user" | "assistant"; content: string }
export interface LlmResult {
  text: string;
  provider: string;
  ms: number;
  cached: boolean;
  raced: boolean;
}

/* ========================= live telemetry mesh ========================= */

interface ProviderStats {
  calls: number;
  fails: number;
  consecutiveFails: number;
  emaMs: number;      // exponential moving average latency
  lastMs: number;
  lastOkAt: number;
  lastErr: string;
  circuitOpenUntil: number;
}

const mesh = new Map<string, ProviderStats>();

function statsOf(id: string): ProviderStats {
  let s = mesh.get(id);
  if (!s) {
    s = { calls: 0, fails: 0, consecutiveFails: 0, emaMs: 0, lastMs: 0, lastOkAt: 0, lastErr: "", circuitOpenUntil: 0 };
    mesh.set(id, s);
  }
  return s;
}

const CIRCUIT_COOLDOWN_MS = 30_000;
const FAILS_TO_OPEN = 2;
const CALL_TIMEOUT_MS = 25_000;

function recordOk(id: string, ms: number): void {
  const s = statsOf(id);
  s.calls += 1;
  s.consecutiveFails = 0;
  s.lastMs = ms;
  s.lastOkAt = Date.now();
  s.emaMs = s.emaMs === 0 ? ms : s.emaMs * 0.7 + ms * 0.3;
}

function recordFail(id: string, err: string): void {
  const s = statsOf(id);
  s.calls += 1;
  s.fails += 1;
  s.consecutiveFails += 1;
  s.lastErr = err.slice(0, 140);
  if (s.consecutiveFails >= FAILS_TO_OPEN) s.circuitOpenUntil = Date.now() + CIRCUIT_COOLDOWN_MS;
}

function circuitOpen(id: string): boolean {
  return statsOf(id).circuitOpenUntil > Date.now();
}

/** Health score: success rate (70%) blended with speed vs the field (30%). */
function healthScore(id: string): number {
  const s = statsOf(id);
  if (s.calls === 0) return 0.55; // unknown providers start mid-pack
  const success = (s.calls - s.fails) / s.calls;
  const speed = s.emaMs === 0 ? 0.5 : Math.max(0, Math.min(1, 1 - s.emaMs / 20_000));
  return success * 0.7 + speed * 0.3;
}

/** Zero-consumption live mesh status for dashboards. */
export function llmTelemetry(): Array<{
  id: string; enabled: boolean; tier: "free" | "paid"; calls: number; fails: number;
  uptimePct: number; emaMs: number; lastMs: number; circuitOpen: boolean; lastErr: string;
}> {
  return providerCatalog().map((p) => {
    const s = statsOf(p.id);
    return {
      id: p.id, enabled: p.enabled, tier: p.tier, calls: s.calls, fails: s.fails,
      uptimePct: s.calls === 0 ? 100 : Math.round(((s.calls - s.fails) / s.calls) * 100),
      emaMs: Math.round(s.emaMs), lastMs: s.lastMs, circuitOpen: circuitOpen(p.id), lastErr: s.lastErr,
    };
  });
}

/* ========================= provider catalog ========================= */

const GEMINI_LADDER = ["gemini-flash-latest", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];

async function callGemini(messages: LlmMessage[], signal: AbortSignal): Promise<string> {
  const key = process.env.GEMINI_API_KEY!;
  const models = process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL, ...GEMINI_LADDER.filter((m) => m !== process.env.GEMINI_MODEL)] : GEMINI_LADDER;
  const contents = messages.filter((m) => m.role !== "system").map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));
  const systemInstruction = messages.find((m) => m.role === "system");
  const body = JSON.stringify({
    contents,
    ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction.content }] } } : {}),
    generationConfig: { temperature: 0.4, maxOutputTokens: 4096 },
  });
  let lastErr = "";
  for (const model of models) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-goog-api-key": key },
        body, signal,
      });
      if (!res.ok) { lastErr = `HTTP ${res.status} (${model})`; continue; }
      const d = (await res.json()) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
      const text = d.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
      if (text.trim()) return text;
      lastErr = `empty reply (${model})`;
    } catch (e) {
      if (signal.aborted) throw e;
      lastErr = e instanceof Error ? e.message : "network";
    }
  }
  throw new Error(`gemini failed: ${lastErr}`);
}

async function callOpenAiCompat(messages: LlmMessage[], base: string, key: string, model: string, signal: AbortSignal): Promise<string> {
  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model, messages, temperature: 0.4, max_tokens: 4096 }),
    signal,
  });
  if (!res.ok) throw new Error(`openai-compat HTTP ${res.status}`);
  const d = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const text = d.choices?.[0]?.message?.content ?? "";
  if (!text.trim()) throw new Error("openai-compat empty reply");
  return text;
}

async function callAnthropic(messages: LlmMessage[], signal: AbortSignal): Promise<string> {
  const key = process.env.ANTHROPIC_API_KEY!;
  const model = process.env.ANTHROPIC_MODEL || "claude-haiku-4-5";
  const system = messages.find((m) => m.role === "system")?.content;
  const msgs = messages.filter((m) => m.role !== "system").map((m) => ({ role: m.role, content: m.content }));
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model, max_tokens: 4096, ...(system ? { system } : {}), messages: msgs }),
    signal,
  });
  if (!res.ok) throw new Error(`anthropic HTTP ${res.status}`);
  const d = (await res.json()) as { content?: Array<{ text?: string }> };
  const text = d.content?.map((c) => c.text ?? "").join("") ?? "";
  if (!text.trim()) throw new Error("anthropic empty reply");
  return text;
}

/* ========================= v3 KEYLESS OPEN MESH =========================
 * Free open-weights LLMs hosted by Pollinations (GPT-OSS-20B reasoning +
 * openai/mistral mirrors). NO API key, NO signup, NO spend — ever. This is
 * the default brain; the keyed providers below act as upgrades when present. */

async function callPollinations(messages: LlmMessage[], signal: AbortSignal): Promise<string> {
  const sys = messages.find((m) => m.role === "system")?.content;
  // Anonymous tier: the keyless gateway answers when NO model is pinned
  // (pinning a model switches to the paid lane — verified 2026).
  try {
    const res = await fetch("https://text.pollinations.ai/openai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, temperature: 0.4 }),
      signal,
    });
    if (res.ok) {
      const ct = res.headers.get("content-type") ?? "";
      if (ct.includes("application/json")) {
        const d = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
        const text = d.choices?.[0]?.message?.content ?? "";
        if (text.trim()) return text;
      } else {
        const text = await res.text();
        if (text.trim()) return text;
      }
    }
  } catch (e) {
    if (signal.aborted) throw e;
  }
  // Fallback: the plain GET gateway of the same keyless service
  try {
    const user = messages.filter((m) => m.role === "user").map((m) => m.content).join("\n").slice(-3500);
    const url = `https://text.pollinations.ai/${encodeURIComponent(user)}${sys ? `?system=${encodeURIComponent(sys.slice(0, 900))}` : ""}`;
    const res = await fetch(url, { signal });
    if (res.ok) {
      const text = await res.text();
      if (text.trim() && !text.startsWith("{\"error\"")) return text;
    }
  } catch (e) {
    if (signal.aborted) throw e;
  }
  throw new Error("pollinations failed: anonymous gateway unavailable");
}

interface ProviderDef {
  id: string;
  tier: "free" | "paid";
  enabled: boolean;
  call: (messages: LlmMessage[], signal: AbortSignal) => Promise<string>;
}

function providerCatalog(): ProviderDef[] {
  return [
    { id: "pollinations", tier: "free", enabled: process.env.POLLINATIONS_DISABLED !== "true", call: (m, s) => callPollinations(m, s) },
    { id: "gemini", tier: "free", enabled: Boolean(process.env.GEMINI_API_KEY), call: (m, s) => callGemini(m, s) },
    { id: "groq", tier: "free", enabled: Boolean(process.env.GROQ_API_KEY), call: (m, s) => callOpenAiCompat(m, "https://api.groq.com/openai/v1", process.env.GROQ_API_KEY!, process.env.GROQ_MODEL || "llama-3.3-70b-versatile", s) },
    { id: "deepseek", tier: "paid", enabled: Boolean(process.env.DEEPSEEK_API_KEY), call: (m, s) => callOpenAiCompat(m, "https://api.deepseek.com/v1", process.env.DEEPSEEK_API_KEY!, process.env.DEEPSEEK_MODEL || "deepseek-chat", s) },
    { id: "kimi", tier: "paid", enabled: Boolean(process.env.MOONSHOT_API_KEY), call: (m, s) => callOpenAiCompat(m, "https://api.moonshot.cn/v1", process.env.MOONSHOT_API_KEY!, process.env.MOONSHOT_MODEL || "moonshot-v1-8k", s) },
    { id: "openai", tier: "paid", enabled: Boolean(process.env.OPENAI_API_KEY), call: (m, s) => callOpenAiCompat(m, process.env.OPENAI_BASE_URL || "https://api.openai.com/v1", process.env.OPENAI_API_KEY!, process.env.OPENAI_MODEL || "gpt-4o-mini", s) },
    { id: "claude", tier: "paid", enabled: Boolean(process.env.ANTHROPIC_API_KEY), call: (m, s) => callAnthropic(m, s) },
  ];
}

/** Zero-consumption policy: default FREE-ONLY. Free providers run first;
 *  paid providers are skipped unless the owner sets LLM_FREE_ONLY=false. */
function freeOnly(): boolean {
  return process.env.LLM_FREE_ONLY !== "false";
}

/** Enabled providers, live-ranked by health (success-rate × speed). */
function activeProviders(): ProviderDef[] {
  return providerCatalog()
    .filter((p) => p.enabled && (p.tier === "free" || !freeOnly()))
    .sort((a, b) => healthScore(b.id) - healthScore(a.id));
}

/* ========================= public status helpers ========================= */

export function llmProvider(): string {
  const p = activeProviders().filter((x) => !circuitOpen(x.id));
  return (p[0] ?? activeProviders()[0])?.id ?? "none";
}

/** The full ordered model network currently wired (free tier first). */
export function llmNetwork(): string[] {
  const net: string[] = [];
  if (process.env.POLLINATIONS_DISABLED !== "true") net.push("pollinations:gpt-oss-20b open mesh (free, keyless)");
  if (process.env.GEMINI_API_KEY) net.push("gemini (free)");
  if (process.env.GROQ_API_KEY) net.push(`groq:${process.env.GROQ_MODEL || "llama-3.3-70b"} (free/open)`);
  if (!freeOnly()) {
    if (process.env.DEEPSEEK_API_KEY) net.push(`deepseek:${process.env.DEEPSEEK_MODEL || "deepseek-chat"}`);
    if (process.env.MOONSHOT_API_KEY) net.push(`kimi:${process.env.MOONSHOT_MODEL || "moonshot-v1-8k"}`);
    if (process.env.OPENAI_API_KEY) net.push(`openai:${process.env.OPENAI_MODEL || "gpt-4o-mini"}`);
    if (process.env.ANTHROPIC_API_KEY) net.push(`claude:${process.env.ANTHROPIC_MODEL || "claude-haiku-4-5"}`);
  }
  return net;
}

/** Zero-consumption status for dashboards. */
export function llmMode(): string {
  return freeOnly() ? "free-only (zero spend)" : "paid fallback enabled";
}

/* ========================= the router ========================= */

function withTimeout(parent: AbortController): AbortSignal {
  const t = setTimeout(() => parent.abort(new Error("timeout")), CALL_TIMEOUT_MS);
  parent.signal.addEventListener("abort", () => clearTimeout(t), { once: true });
  return parent.signal;
}

async function invoke(p: ProviderDef, messages: LlmMessage[]): Promise<string> {
  const ctrl = new AbortController();
  const started = Date.now();
  try {
    const text = await p.call(messages, withTimeout(ctrl));
    recordOk(p.id, Date.now() - started);
    return text;
  } catch (e) {
    recordFail(p.id, e instanceof Error ? e.message : "network");
    throw e;
  }
}

/**
 * ADAPTIVE CASCADE — providers run in live health order; each failure falls
 * through to the next, so the assistant always has a brain. Open circuits are
 * skipped entirely.
 */
async function routeCascade(messages: LlmMessage[]): Promise<{ text: string; provider: string }> {
  const errors: string[] = [];
  const ranked = activeProviders();
  for (const p of ranked) {
    if (circuitOpen(p.id)) { errors.push(`${p.id}: circuit cooling`); continue; }
    try {
      return { text: await invoke(p, messages), provider: p.id };
    } catch (e) {
      errors.push(`${p.id}: ${e instanceof Error ? e.message.slice(0, 60) : "err"}`);
    }
  }
  // last resort: retry benched providers (maybe only they are configured)
  for (const p of ranked) {
    try { return { text: await invoke(p, messages), provider: p.id }; }
    catch (e) { errors.push(`${p.id}: ${e instanceof Error ? e.message.slice(0, 60) : "err"}`); }
  }
  throw new Error(errors.length ? `all providers failed: ${errors.join(" | ").slice(0, 220)}` : "no LLM provider configured");
}

/**
 * RACE MODE — fire the two healthiest providers in parallel; first valid
 * answer wins, the loser is aborted mid-flight. Wall-clock latency becomes
 * min(A, B): deep reasoning at the speed of the fastest brain online.
 */
async function routeRace(messages: LlmMessage[]): Promise<{ text: string; provider: string }> {
  const ranked = activeProviders().filter((p) => !circuitOpen(p.id));
  if (ranked.length < 2) return routeCascade(messages);
  const racers = ranked.slice(0, 2);
  const ctrl = new AbortController();
  const attempts = racers.map((p) =>
    (async () => {
      const started = Date.now();
      try {
        const text = await p.call(messages, withTimeout(ctrl));
        recordOk(p.id, Date.now() - started);
        return { text, provider: p.id };
      } catch (e) {
        // an aborted loser is not a failure — the winner already answered
        if (!ctrl.signal.aborted) recordFail(p.id, e instanceof Error ? e.message : "network");
        throw e;
      }
    })(),
  );
  try {
    const winner = await Promise.any(attempts);
    ctrl.abort(); // stop the loser — no wasted tokens
    return winner;
  } catch {
    throw new Error(`race failed: ${racers.map((r) => r.id).join("+")} down`);
  }
}

/* ------------------------- public entry (with cache) ------------------------- */

/** Cache only clean single-question turns; skip huge contexts to stay safe. */
function cacheable(messages: LlmMessage[]): string | null {
  const user = messages.filter((m) => m.role === "user");
  if (user.length === 0) return null;
  const q = user[user.length - 1].content;
  if (q.length > 900) return null; // long context turns — don't cache
  return cacheKey(q);
}

function lastUserQuestion(messages: LlmMessage[]): string {
  const user = messages.filter((m) => m.role === "user");
  return user.length ? user[user.length - 1].content : "";
}

export interface LlmOpts {
  useCache?: boolean;
  /** race the two healthiest providers in parallel (deep reasoning mode). */
  race?: boolean;
}

/** Full-detail entry: text + provider + latency + cache/race flags. */
export async function llmChatDetailed(messages: LlmMessage[], opts?: LlmOpts): Promise<LlmResult> {
  const useCache = opts?.useCache !== false;
  const question = lastUserQuestion(messages);
  const key = useCache ? cacheable(messages) : null;
  const t0 = Date.now();

  if (key) {
    const memHit = memGet(key);
    if (memHit) return { text: memHit, provider: "cache", ms: Date.now() - t0, cached: true, raced: false };
    const dbHit = await dbGet(key);
    if (dbHit) { memSet(key, dbHit); return { text: dbHit, provider: "cache", ms: Date.now() - t0, cached: true, raced: false }; }
    // fuzzy: reuse a sufficiently similar cached answer
    const fuzzyHit = await dbFuzzyGet(question);
    if (fuzzyHit) { memSet(key, fuzzyHit); return { text: fuzzyHit, provider: "cache:fuzzy", ms: Date.now() - t0, cached: true, raced: false }; }
  }

  const routed = opts?.race ? await routeRace(messages) : await routeCascade(messages);

  if (key && routed.text.trim()) {
    memSet(key, routed.text);
    void dbSet(key, question, routed.text); // fire & forget persistence
  }
  return { text: routed.text, provider: routed.provider, ms: Date.now() - t0, cached: false, raced: Boolean(opts?.race) };
}

/** Two-level cache drives consumption toward zero:
 *  1. EXACT hit (normalized hash) — same question, instant.
 *  2. FUZZY hit (token-overlap) — similar question reuses a close answer. */
export async function llmChat(messages: LlmMessage[], opts?: LlmOpts): Promise<string> {
  return (await llmChatDetailed(messages, opts)).text;
}

export const SYSTEM_PROMPT_AR = `أنت المساعد السريري الخاص بموقع DR Mahmoud PT Medical — أخصائي علاج طبيعي خبير يخدم دكتور علاج طبيعي.
قواعدك:
- تجاوب بالعربي المصري البسيط مع المصطلحات الإنجليزية بين قوسين لما تفيد.
- إجابات عملية إكلينيكية: تقييمات، تمارين بجرعاتها، بروتوكولات، أعلام حمراء.
- تستخدم المعرفة السريرية المرفقة في السياق كمصدر أول، وتوضح لما تكون غير متأكد.
- لو الحالة فيها أعلام حمراء تذكر الإحالة فوراً.
- تنسيق الرد: عناوين قصيرة + نقط واضحة، بدون حشو.`;
