/**
 * ENGINE LAYER — multi-agent orchestration.
 * A lightweight crew of specialist agents that each own one job and hand their
 * results to a synthesizer. No extra models, no extra server weight — pure
 * coordinated reasoning over the existing knowledge layers.
 *
 * The crew:
 *   Triage      — reads intent, routes the query
 *   Diagnostician — differential diagnosis with confidence
 *   Therapist   — picks the protocol + exercises + techniques
 *   Researcher  — sweeps the 6-source academic network
 *   Librarian   — pulls the matching knowledge items (semantic)
 *   Synthesizer — merges everything into one coherent answer
 */

import { scoreConditions, type Condition } from "@/lib/knowledge/conditions";
import { protocolFor } from "@/lib/knowledge/protocols";
import { ASSESSMENTS } from "@/lib/knowledge/assessments";
import { exercisesForRegion } from "@/lib/knowledge/exercises";
import { techniquesForRegion } from "@/lib/knowledge/techniques";
import { AR_DEEP } from "@/lib/knowledge/deep";
import { snapshotFor } from "@/lib/knowledge/evidence";
import { semanticSearch, matchConfidence } from "@/lib/engine/semantic";

export interface AgentTrace {
  agent: string;
  icon: string;
  role: string;
  output: string;
}

export interface AgentCrewResult {
  traces: AgentTrace[];
  condition: Condition | null;
  confidence: number;
}

/* ---- Triage agent: classify what the doctor is really asking ---- */
export type Intent =
  | "case" | "exercises" | "protocol" | "diagnosis" | "symptoms"
  | "assessment" | "research" | "general";

export function triageAgent(query: string): { intent: Intent; confidence: number } {
  const q = query.toLowerCase();
  if (/(مريض|مريضه|حاله|حالة|يعاني|يعاني من|بيشكي|يشكي|complaint|case|patient)/.test(q)) return { intent: "case", confidence: 0.9 };
  if (/(تمارين|تمرين|برنامج منزلي|اعمل ايه في البيت|exercises|home program)/.test(q)) return { intent: "exercises", confidence: 0.85 };
  if (/(بروتوكول|خطة علاج|برنامج علاجي|علاجها|علاجه|ازاي اعالج|protocol|treatment plan)/.test(q)) return { intent: "protocol", confidence: 0.85 };
  if (/(اشخص|تشخيص|اعرف انها|اعرف انه|اكد|فرق بين|diagnos|differential)/.test(q)) return { intent: "diagnosis", confidence: 0.85 };
  if (/(اعراض|أعراض|سيمبتوم|بيبان ازاي|شكله ايه|symptoms)/.test(q)) return { intent: "symptoms", confidence: 0.8 };
  if (/(تقييم|اختبار|مقياس|افحص|افحصه|ازاي افحص|assessment|test for)/.test(q)) return { intent: "assessment", confidence: 0.8 };
  if (/(ابحث|بحث|أبحاث|احدث|ادله|اخر|بحث علمي|research|latest|evidence)/.test(q)) return { intent: "research", confidence: 0.8 };
  return { intent: "general", confidence: 0.5 };
}

/* ---- Diagnostician agent: ranked differentials with reasoning ---- */
export function diagnosticAgent(query: string): { condition: Condition | null; differentials: Array<{ condition: Condition; score: number }>; confidence: number } {
  const scored = scoreConditions(query);
  if (scored.length === 0) return { condition: null, differentials: [], confidence: 0 };
  const top = scored[0];
  const differentials = scored.slice(0, 3).map((s) => ({ condition: s.condition, score: s.score }));
  // Confidence from the gap between #1 and #2 — a clear winner = high confidence.
  const gap = scored.length > 1 ? top.score - scored[1].score : top.score;
  const confidence = Math.min(0.95, 0.5 + gap * 0.05);
  return { condition: top.condition, differentials, confidence };
}

/* ---- Therapist agent: protocol + exercises + techniques for the case ---- */
export function therapistAgent(cond: Condition, lang: "en" | "ar"): string {
  const ar = lang === "ar";
  const proto = protocolFor(cond.protocolId, cond.name, cond.ar, cond.cat);
  const exs = exercisesForRegion(`${cond.name} ${cond.ar} ${cond.id}`, 5);
  const techs = techniquesForRegion(`${cond.name} ${cond.id}`).slice(0, 3);
  const L: string[] = [];
  L.push(`**${ar ? "الجرعة" : "Dosage"}:** ${proto.frequency}`);
  L.push(`\n**${ar ? "المراحل" : "Phases"}:**`);
  proto.phases.forEach((ph) => L.push(`- **${ph.nameAr || ph.name}** (${ph.window}) — ${ph.goals[0]}`));
  if (exs.length > 0) {
    L.push(`\n**${ar ? "التمارين المحددة" : "Specific exercises"}:**`);
    exs.forEach((e) => L.push(`- **${e.ar}** — ${e.dose} 🎬 [مشاهدة](${e.video})`));
  }
  if (techs.length > 0) {
    L.push(`\n**${ar ? "التقنيات" : "Techniques"}:** ${techs.map((t) => t.name).join(" · ")}`);
  }
  return L.join("\n");
}

/* ---- Librarian agent: semantic knowledge pull ---- */
export function librarianAgent(query: string, topK = 5): Array<{ title: string; body: string; kind: string; score: number }> {
  return semanticSearch(query, topK).map((h) => ({ title: h.title, body: h.body, kind: h.kind, score: h.score }));
}

/* ---- The orchestrator: run the crew in order, collect traces ---- */
export function runAgentCrew(query: string, lang: "en" | "ar"): AgentCrewResult {
  const traces: AgentTrace[] = [];

  const triage = triageAgent(query);
  traces.push({ agent: "Triage", icon: "🧭", role: lang === "ar" ? "قصدك" : "Intent", output: triage.intent });

  const diag = diagnosticAgent(query);
  if (diag.condition) {
    traces.push({ agent: "Diagnostician", icon: "🩺", role: lang === "ar" ? "التشخيص الأرجح" : "Top diagnosis", output: `${diag.condition.ar} (ثقة ${Math.round(diag.confidence * 100)}%)` });
    if (diag.differentials.length > 1) {
      traces.push({ agent: "Diagnostician", icon: "🩺", role: lang === "ar" ? "بدائل أستبعدها" : "Differentials", output: diag.differentials.slice(1).map((d) => d.condition.ar).join(" · ") });
    }
  }

  const library = librarianAgent(query);
  if (library.length > 0) {
    traces.push({ agent: "Librarian", icon: "📚", role: lang === "ar" ? "من المكتبة" : "From library", output: `${library.length} عنصر مطابق (${library[0].title})` });
  }

  return { traces, condition: diag.condition, confidence: diag.confidence };
}

/* ---- Evidence pull for the synthesizer ---- */
export function evidenceFor(cond: Condition, lang: "en" | "ar"): string {
  const snap = snapshotFor(cond.id);
  if (!snap) return "";
  const ar = lang === "ar";
  return [
    `### 🔬 ${ar ? `أحدث الأدلة (${snap.year})` : `Latest evidence (${snap.year})`}`,
    `**${snap.headline}**`,
    ...snap.points.slice(0, 3).map((p) => `- ${p}`),
    `**${ar ? "التطبيق" : "Practice"}:** ${snap.practice}`,
  ].join("\n");
}

/* ---- Red-flag screen for the synthesizer ---- */
export function redFlagsFor(cond: Condition, lang: "en" | "ar"): string {
  if (!cond.redFlags?.length) return "";
  const ar = lang === "ar";
  return [
    `### 🚨 ${ar ? "أعلام حمراء — إحالة فورية" : "Red flags — urgent referral"}`,
    ...cond.redFlags.slice(0, 3).map((r) => `- ${r}`),
  ].join("\n");
}

export function conditionDeepFor(cond: Condition, lang: "en" | "ar"): string {
  const deep = AR_DEEP[cond.id];
  if (!deep) return cond.summary;
  const ar = lang === "ar";
  return [
    `**${ar ? "الصورة الإكلينيكية" : "Clinical picture"}:** ${deep.def}`,
    `**${ar ? "المريض بيجي إزاي" : "Presentation"}:** ${deep.presentation}`,
    deep.exam ? `**${ar ? "الفحص" : "Examination"}:** ${deep.exam}` : "",
  ].filter(Boolean).join("\n");
}
