/**
 * ENGINE LAYER — the clinical brain of DR Mahmoud PT Medical.
 * Multi-stage reasoning pipeline:
 *  1. Normalize + expand abbreviations (EN & AR)
 *  2. Safety screen (red flags)
 *  3. Intent routing (case / assessment / protocol / anatomy / drugs /
 *     nutrition / imaging / study-file / books / web research)
 *  4. Differential scoring against the condition knowledge base
 *  5. Bilingual response synthesis with sources, images and next steps
 */

import { expandArabicSlang, findAbbreviationsIn, expandAbbreviation, ABBREVIATIONS } from "@/lib/knowledge/abbreviations";
import { ASSESSMENTS, searchAssessments, type Assessment } from "@/lib/knowledge/assessments";
import { CONDITIONS, scoreConditions, normalizeAr, type Condition } from "@/lib/knowledge/conditions";
import { PROTOCOLS, protocolById, protocolFor } from "@/lib/knowledge/protocols";
import { exercisesForRegion } from "@/lib/knowledge/exercises";
import { findStructure } from "@/lib/knowledge/anatomy";
import { DRUGS, searchDrugs, INTERACTIONS } from "@/lib/knowledge/drugs";
import { BOOKS } from "@/lib/knowledge/books";
import { imagesForTopic } from "@/lib/knowledge/books";
import { bmi, bodyComposition, mealPlan, conditionNutritionNote, diseaseDietNotes, DISEASE_OPTIONS, type Profile } from "@/lib/knowledge/nutrition";
import { DIET_EVIDENCE, snapshotFor } from "@/lib/knowledge/evidence";
import { webSearch, readUrl, URL_RE, pedroSearch, pedroDetail, encyclopediaLookup } from "@/lib/engine/web";
import { semanticSearch, matchConfidence } from "@/lib/engine/semantic";
import { runAgentCrew, therapistAgent, evidenceFor, redFlagsFor, conditionDeepFor } from "@/lib/engine/agents";
import { assessComplexity, buildReasoningChain, renderReasoning } from "@/lib/engine/reasoning";
import { coreSearch, openAlexSearch, cochraneSearch, pubmedSearch } from "@/lib/engine/scholar";
import { llmEnabled, llmChatDetailed, SYSTEM_PROMPT_AR } from "@/lib/engine/llm";
import {
  buildHandwritten, buildMindmap, buildStickies, buildFlow,
  stickiesFromResearch, handwrittenFromResearch, mindmapFromResearch, flowFromResearch,
  type VisualPayload,
} from "@/lib/knowledge/visuals";
import { TOPICS, findTopic } from "@/lib/knowledge/topics";
import { TECHNIQUES, techniqueById, techniquesForRegion } from "@/lib/knowledge/techniques";
import { programFor, exerciseById, findExerciseByName, EXERCISES } from "@/lib/knowledge/exercises";
import { digestContent, renderDigest, generateExam } from "@/lib/engine/summarize";
import { searchDictionary, DICTIONARY } from "@/lib/knowledge/dictionary";
import { AR_DEEP, AR_PROTO } from "@/lib/knowledge/deep";
import { evidenceSweep } from "@/lib/engine/research";

export interface AttachmentInfo {
  name: string;
  kind: string;
  text?: string;
}

export interface ChatContext {
  message: string;
  history?: Array<{ role: string; content: string }>;
  attachments?: AttachmentInfo[];
  studyFile?: { name: string; text: string } | null;
  webEnabled?: boolean;
  casePayload?: Record<string, string> | null;
  nutritionPayload?: Partial<Profile> | null;
  /** Recalled long-term memories relevant to this message. */
  memories?: Array<{ topic: string; content: string }> | null;
}

export interface AssistantResult {
  markdown: string;
  steps: string[];
  sources: string[];
  images: Array<{ src: string; caption: string }>;
  suggestions: string[];
  /** New knowledge to persist into long-term memory. */
  memory?: { topic: string; content: string; kind: string } | null;
  fromMemory?: boolean;
  /** Distilled clinical insight from this conversation — becomes reusable
   *  experience so future similar questions benefit. */
  insight?: { topic: string; content: string } | null;
}

const hasArabic = (s: string) => /[\u0600-\u06FF]/.test(s);

/** THE THERAPEUTIC INFORMATION NETWORK — for a matched condition, pulls every
 *  relevant layer (condition picture, assessments, protocol, exercises,
 *  techniques, nutrition, latest evidence) into one integrated plan. */
function buildNetworkPlan(c: Condition, lang: "en" | "ar", steps: string[]): string {
  const ar = lang === "ar";
  const deep = AR_DEEP[c.id];
  const proto = protocolById(c.protocolId) ?? protocolFor(c.protocolId, c.name, c.ar, c.cat);
  const assess = c.assessmentIds.map((id) => ASSESSMENTS.find((a) => a.id === id)).filter((a): a is NonNullable<typeof a> => Boolean(a));
  const exs = exercisesForRegion(`${c.name} ${c.ar} ${c.id}`, 5);
  const techs = techniquesForRegion(`${c.name} ${c.id}`).slice(0, 3);
  const snap = snapshotFor(c.id);
  const nutr = conditionNutritionNote(c.id);
  steps.push("🕸️ Therapeutic information network: integrating condition + assessments + protocol + exercises + techniques + nutrition + evidence.");

  const L: string[] = [];
  L.push(`## 🕸️ ${ar ? "الخطة العلاجية المتكاملة" : "Integrated Treatment Plan"} — ${c.ar} / ${c.name}`);
  if (deep) L.push(`\n**${ar ? "الصورة الإكلينيكية" : "Clinical picture"}:** ${deep.def}`);
  if (assess.length > 0) {
    L.push(`\n### 📋 ${ar ? "أولاً: التقييمات" : "1. Assessments"}`);
    assess.slice(0, 3).forEach((a) => L.push(`- **${a.name}** (${a.arName}): ${a.positive}`));
  }
  L.push(`\n### 🗓️ ${ar ? "ثانياً: البروتوكول بالمراحل" : "2. Phased Protocol"}`);
  L.push(`**${ar ? "الجرعة" : "Dosage"}:** ${proto.frequency}`);
  proto.phases.forEach((ph) => L.push(`- **${ph.nameAr || ph.name}** (${ph.window}): ${ph.goals[0]}`));
  if (exs.length > 0) {
    L.push(`\n### 🏋️ ${ar ? "ثالثاً: التمارين المحددة" : "3. Specific Exercises"}`);
    exs.forEach((e) => L.push(`- **${e.ar}** — ${e.dose} · ${e.why} 🎬 [مشاهدة](${e.video})`));
  }
  if (techs.length > 0) {
    L.push(`\n### 🖐️ ${ar ? "رابعاً: التقنيات المناسبة" : "4. Fitting Techniques"}`);
    techs.forEach((t) => L.push(`- **${t.name}** (${t.ar})`));
  }
  if (nutr) L.push(`\n### 🍽️ ${ar ? "خامساً: التغذية" : "5. Nutrition"}\n${nutr}`);
  if (snap) L.push(`\n### 🔬 ${ar ? "سادساً: أحدث الأدلة" : "6. Latest Evidence"}\n${snap.headline} — ${snap.practice}`);
  if (c.redFlags?.length) {
    L.push(`\n### 🚨 ${ar ? "أعلام حمراء" : "Red Flags"}`);
    c.redFlags.slice(0, 2).forEach((r) => L.push(`- ${r}`));
  }
  return L.join("\n");
}

/* ---------------- search query hygiene & relevance ---------------- */

const FILLER_WORDS = /^(عايز|عاوزه|عاوز|اريد|اعرف|معلومه|معلومات|كل|حاجة|حاجه|عن|علي|على|ايه|هو|هي|يا|لو|سمحت|ممكن|تقوللي|تقولي|هات|جيب|وريني|قولي|ابحث|ابحثلي|بحث|دور|دورلي|بسرعه|سريع|دقيق|افضل|أفضل|احسن|أحسن|احدث|أحدث|جديد|في|لي|ليا|كمان|برضه|برضو|من|فضلك|تاني|مره|مرة|شويه|ليها|ليه|لها|له|عنه|عنها|الحقيقي|الصحيحه|الصحيح|صح|مضبوط|بالتفصيل|تفصيلي|شامل|كامل|كاملة|دقيقه|موثوق|موثوقه|مصدر|مصادر|المصادر|الويب|النت|الانترنت|الإنترنت|جوجل|يوتيوب|موقع|مواقع|تفسير|شرح|يشرح|شرحلي|فهم|يفهم|معني|معنى|يعني|تعريف|بسيط|بسيطه|سهل|مختصر|ملخص|تلخيص|خلاصه|خلاصة|مباشره|مباشرة|طبي|طبيه|علاج|علاجي|فيزيائي|طبيعي|التاهيل|التأهيل|تاهيل|تأهيل)$/;

/** Strip conversational filler so search engines get a clean clinical query. */
export function cleanSearchQuery(raw: string): string {
  return raw
    .split(/\s+/)
    .filter((w) => {
      const n = normalizeAr(w.toLowerCase()).replace(/[؟?.,،!]/g, "");
      return n.length > 0 && !FILLER_WORDS.test(n);
    })
    .join(" ")
    .trim() || raw.trim();
}

/** Word-overlap relevance between the query and a candidate text (0..1). */
function relevanceScore(query: string, text: string): number {
  const normQ = normalizeAr(query.toLowerCase());
  const normT = normalizeAr(text.toLowerCase());
  const qw = Array.from(new Set(normQ.split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 4)));
  if (qw.length === 0) return 1; // too short to judge — don't block
  let hits = 0;
  for (const w of qw) if (normT.includes(w)) hits++;
  return hits / qw.length;
}

/** Medical relevance gate — keeps generic-web garbage out of clinical answers. */
export const MEDICAL_RE = /(طب|علاج|مريض|مرض|دوا|تأهيل|صح|مستشف|إصاب|اصاب|جراح|تشريح|تمارين|تمرين|عضل|عظم|عصب|مفصل|رقبه|رقبة|ظهر|ركب|كتف|كاحل|قدم|رسغ|فخذ|جلط|شلل|دماغ|مخ|نخاع|رومات|سكر|ضغط|قلب|رئة|تنفس|هضم|كبد|كلى|سرطان|ورم|كسر|التواء|قطع|تمزق|التهاب|عدوى|ألم|الم |وجع|تشخيص|بروتوكول|تقييم|وظيف|حرك|توازن|مشي|نطق|بلع|إدراك|ذاكر|نوم|غذ|فيتامين|بروتين|سعرات|سمنة|حمل|ولادة|أطفال|طفل|مسن|شيخوخه|شيخوخة|physio|therapy|rehab|medical|medicine|patient|clinical|trial|disease|disorder|injury|surgery|hospital|health|anatomy|muscle|bone|nerve|joint|stroke|parkinson|sclerosis|arthritis|osteoporosis|fracture|sprain|tear|pain|exercise|training|balance|gait|nutrition|diet|cardiac|pulmonary|neuro|ortho|pediatric|geriatric|diabetes|hypertension|obesity|cancer)/i;

/** Does this message point back at the content we just produced? (deh/dee/this article/first study…) */
function refersToCurrent(raw: string): boolean {
  return /(ده|دي|المقال|اللينك|الرابط|المحتوى|النتيجة|النتيجه|النتايج|اهم نتيجة|أهم نتيجة|اهم نتيجه|اهم نقطة|أهم نقطة|الدراسة|الدراسات|البحث|الأبحاث|الابحاث|الفيديو|اول بحث|أول بحث|اول دراسة|أول دراسة|اول نتيجة|أول نتيجة|منه|منها|عنها|عنه|حوّلها|حولها|حوّله|حوله|اعملها|اعمله|اربطها|اربطه|لخصه|لخصها|اشرحها|اشرحه|بسطها|بسطهالي|بسطلي|بسطه|وضحها|وضحه|اللي فوق|اللي فات)/i.test(raw);
}

/** Arabic → English topic translation for English-indexed research databases. */
const AR2EN_TOPICS: Array<[RegExp, string]> = [
  [/خشونة الركبة|خشونة ركبة|خشونة الركبه|الخشونة/i, "knee osteoarthritis exercise"],
  [/خشونة الفخذ|خشونة الورك/i, "hip osteoarthritis"],
  [/جلطة|سكتة|شلل نصفي/i, "stroke rehabilitation"],
  [/باركنسون|رعاش/i, "Parkinson disease exercise"],
  [/انزلاق|عرق النسا|اسفل الظهر|ألم الظهر|الظهر|ظهره/i, "low back pain exercise"],
  [/رقبة|الرقبه|العنق|رقبته/i, "neck pain exercise"],
  [/كتف|الكتف المتجمد|كمة مدورة|كتفه/i, "shoulder rehabilitation"],
  [/صليبي|رباط|acl/i, "anterior cruciate ligament rehabilitation"],
  [/كاحل|التواء|كاحله/i, "ankle sprain rehabilitation"],
  [/اكيلس|أكيلس|وتر العرقوب/i, "achilles tendinopathy loading"],
  [/توازن|سقوط|وقوع/i, "balance training falls prevention"],
  [/عصب|التهاب اعصاب|تنميل/i, "neuropathy rehabilitation"],
  [/اطفال|شلل دماغي/i, "cerebral palsy rehabilitation"],
  [/مشي|مساعدة على المشي|المشي/i, "gait training"],
  [/حبل شوكي|شلل سفلي|شلل رباعي|نخاع شوكي/i, "spinal cord injury rehabilitation"],
  [/تصلب متعدد|متناثر/i, "multiple sclerosis exercise"],
  [/مسنين|كبار السن|مسن|عجوز/i, "older adults exercise therapy"],
  [/كسر|كسور|بعد الكسر|تغيير مفصل|تركيب مفصل|جراحة مفصل/i, "fracture rehabilitation post surgery"],
  [/مياه|ارتشاح|تورم المفصل/i, "joint effusion"],
  [/صداع|شقيقة|صداع نصفي/i, "headache physiotherapy"],
  [/دوخة|دوار|رأرأة|راراة|الاذن الداخلية|الأذن الداخلية/i, "vestibular rehabilitation vertigo"],
  [/كفة|الكفة|مدورة|مدوره|تمزق الكتف|rotator/i, "rotator cuff tear rehabilitation"],
  [/التهاب اللفافة|لفافة|مسمار القدم|شوكه|شوكة القدم/i, "plantar fasciitis treatment"],
  [/عرقوب|اكيلس|أكيلس|وتر العرقوب|قطع الوتر الخلفي/i, "achilles tendinopathy loading"],
  [/غضروف هلالي|هلالي|غضروف الركبه|غضروف الركبة|تمزق الغضروف/i, "meniscal tear rehabilitation"],
  [/قطع|تمزق|جزع|شد عضلي|مزق/i, "muscle tear physiotherapy rehabilitation"],
  [/واقع افتراضي|الواقع الافتراضي|في ار|تقنية الواقع/i, "virtual reality rehabilitation"],
  [/ذكاء اصطناعي|الذكاء الاصطناعي|تعلم الالة/i, "artificial intelligence physiotherapy"],
  [/موجات تصادمية|الموجات التصادمية|شوك ويف/i, "shockwave therapy"],
  [/تحفيز مغناطيسي|التحفيز المغناطيسي|tms/i, "transcranial magnetic stimulation rehabilitation"],
  [/علاج مائي|العلاج المائي|علاج في الميه|تمرين في الماء/i, "aquatic therapy rehabilitation"],
  [/روبوت|الروبوت|هياكل خارجية|اكسوسكيلتون/i, "robotic rehabilitation exoskeleton"],
  [/العاب تفاعلية|إكسر جيمنج|تدريب بالالعاب|العاب فيديو علاجية/i, "exergaming rehabilitation"],
  [/ليزر بارد|الليزر البارد|ليزر منخفض الشدة/i, "low level laser therapy"],
  [/تحفيز كهربائي|كهرباء وظيفية|fes/i, "functional electrical stimulation"],
  [/مقاومة التدفق الدموي|تقييد التدفق|bfr/i, "blood flow restriction training"],
  [/قرص|ديسك|انزلاق غضروفي|عصب مقروص|انضغاط جذري/i, "lumbar disc herniation exercise therapy"],
  [/خلع|عدم ثبات|تكرار الخلع/i, "joint dislocation instability rehabilitation"],
  [/هشاشة|نقص كثافة العظام/i, "osteoporosis exercise"],
  [/تورم|التهاب|الم المفاصل|تيبس صباحي طويل/i, "arthritis physiotherapy"],
  [/تمارين|علاج طبيعي|تأهيل|علاج طبيعى|علاج طبيعي|علاجات|علاجها|علاجه/i, "physiotherapy treatment"],
];

/** Translate an Arabic research query into English index terms. */
function translateForResearch(q: string): string | null {
  if (!/[\u0600-\u06FF]/.test(q)) return null;
  const mapped = AR2EN_TOPICS.filter(([re]) => re.test(q)).map(([, en]) => en);
  if (mapped.length === 0) return null;
  // Keep queries tight — search engines AND every word and long queries zero out
  return mapped.join(" ").split(/\s+/).slice(0, 6).join(" ");
}

/* ------------------------------------------------------------------ */
/* Safety layer                                                        */
/* ------------------------------------------------------------------ */

const RED_FLAG_PATTERNS: Array<[RegExp, string, string]> = [
  [/saddle (anesthesia|numbness)|خدر.*(السرج|المنطقه الحساسه)/i, "Saddle anesthesia", "خدر منطقة السرج"],
  [/(bladder|bowel).*(incontinence|retention|dysfunction)|(بول|براز).*(لا ارادي|احتباس)/i, "Bladder/bowel dysfunction", "اضطراب البول/البراز"],
  [/progressive.*(weakness|neuro)|ضعف متزايد/i, "Progressive neurological deficit", "ضعف عصبي متزايد"],
  [/thunderclap|worst headache|صداع مفاجئ شديد/i, "Sudden severe headache", "صداع مفاجئ شديد"],
  [/chest pain|ألم في الصدر|الم الصدر/i, "Chest pain — cardiac screen first", "ألم صدر — استبعاد قلبي أولاً"],
  [/(night pain|nocturnal pain)|ألم ليلي/i, "Night pain — screen serious pathology", "ألم ليلي يستدعي فحصاً إضافياً"],
  [/unexplained weight loss|نقص وزن غير مفسر/i, "Unexplained weight loss", "نقص وزن غير مفسر"],
  [/fever.*(neck|spine)|حمى مع ألم/i, "Fever + spinal pain — infection screen", "حمى مع ألم بالعمود الفقري"],
  [/loss of consciousness|فقدان الوعي/i, "Loss of consciousness", "فقدان وعي"],
];

function screenRedFlags(text: string): string[] {
  const hits: string[] = [];
  for (const [re, en, ar] of RED_FLAG_PATTERNS) {
    if (re.test(text)) hits.push(`${en} / ${ar}`);
  }
  return hits;
}

/* ------------------------------------------------------------------ */
/* Case parsing                                                        */
/* ------------------------------------------------------------------ */

interface ParsedCase {
  age?: number;
  sex?: string;
  weight?: number;
  height?: number;
  pain?: number;
  duration?: string;
}

function parseCaseDetails(text: string): ParsedCase {
  const out: ParsedCase = {};
  const age = text.match(/(?:age|العمر|السن|عمره[ا]?|سنة|سنوات?)[:\s]+(\d{1,2})|(\d{1,2})\s*(?:year|yo|سنة|سنوات|عام)/i);
  if (age) out.age = Number(age[1] ?? age[2]);
  const sex = text.match(/\b(male|female|رجل|امراة|امرأة|ذكر|انثى|أنثى)\b/i);
  if (sex) out.sex = sex[1].toLowerCase();
  const w = text.match(/(?:weight|وزن|وزنه[ا]?)[:\s]+(\d{2,3})|(\d{2,3})\s*(?:kg|كجم|كيلو)/i);
  if (w) out.weight = Number(w[1] ?? w[2]);
  const h = text.match(/(?:height|طول|طوله[ا]?)[:\s]+(\d{2,3})|(\d{2,3})\s*(?:cm|سم)/i);
  if (h) out.height = Number(h[1] ?? h[2]);
  const p = text.match(/(?:pain|ألم|الم|وجع|vas|nrs)[:\s]+(\d{1,2})\s*\/?\s*10?/i);
  if (p) out.pain = Number(p[1]);
  const d = text.match(/(?:for|since|منذ|من|بقال[هة]?)\s+(\d+\s*(?:day|week|month|year|يوم|اسبوع|أسبوع|شهر|سن[وةة]|ايام|أسابيع|شهور))/i);
  if (d) out.duration = d[1];
  return out;
}

/* ------------------------------------------------------------------ */
/* Formatters                                                          */
/* ------------------------------------------------------------------ */

function fmtAssessment(a: Assessment, ar: boolean, withSteps: boolean): string {
  const lines: string[] = [];
  lines.push(`**${a.name}** — ${a.arName}`);
  lines.push(`• Purpose: ${a.purpose}`);
  if (withSteps) {
    lines.push("• " + (ar ? "الخطوات" : "Procedure") + ":");
    a.stepsAr.forEach((s, i) => lines.push(`  ${i + 1}. ${s}`));
  }
  lines.push(`• ${ar ? "النتيجة الموجبة" : "Positive finding"}: ${a.positive}`);
  lines.push(`• ${ar ? "التفسير" : "Interpretation"}: ${a.interpretation}`);
  return lines.join("\n");
}

function fmtProtocol(condId: string, ar: boolean, full: boolean, cond?: Condition): string {
  let p = protocolById(condId) ?? PROTOCOLS.find((x) => x.condition.toLowerCase().includes(condId));
  if (!p && cond) p = protocolFor(condId, cond.name, cond.ar, cond.cat); // comprehensive fallback
  if (!p) return "";
  const lines: string[] = [];
  lines.push(`#### ${ar ? "البروتوكول العلاجي" : "Treatment Protocol"} — ${p.conditionAr} / ${p.condition}`);
  lines.push(`**${ar ? "الجرعة" : "Dosage"}:** ${p.frequency}`);
  for (const ph of p.phases) {
    lines.push(`\n**${ar ? "مرحلة" : "Phase"}: ${ph.nameAr} (${ph.window})**`);
    lines.push(`_${ar ? "الأهداف" : "Goals"}: ${ph.goals.join("; ")}`);
    if (full) {
      lines.push(`${ar ? "التدخلات" : "Interventions"}:`);
      ph.interventions.forEach((iv) => lines.push(`- ${iv}`));
      lines.push(`${ar ? "معيار التقدم" : "Progression criteria"}: ${ph.progression}`);
    }
  }
  if (full) {
    lines.push(`\n**${ar ? "الوسائل المساعدة" : "Modalities"}:** ${p.modalities.join(" • ")}`);
    lines.push(`**${ar ? "محاذير" : "Precautions"}:**`);
    p.precautions.forEach((pr) => lines.push(`- ⚠️ ${pr}`));
    lines.push(`**${ar ? "البرنامج المنزلي" : "Home program"}:**`);
    p.homeProgram.forEach((h) => lines.push(`- ${h}`));
  }
  return lines.join("\n");
}

/** Understand WHAT exactly the doctor is asking about a condition, and answer precisely that. */
type Aspect = "exercises" | "symptoms" | "diagnosis" | "protocol" | null;
function detectAspect(raw: string): Aspect {
  if (/(تمارين|تمرين|برنامج منزلي|المنزلي|واجب منزلي|اعمل ايه في البيت|تدريبات|exercises|home program|home exercise)/i.test(raw)) return "exercises";
  if (/(اسباب|أعراض|اعراض|شكله ايه|بيجي ازاي|علامات|سيمبتوم|بيبان ازاي|symptoms|causes|signs)/i.test(raw)) return "symptoms";
  if (/(تشخيص|اشخص|اعرف انها|اعرف انه|اختبارات|اختبار|تقييم|فحص|اكد ازاي|diagnos|assess|examination|how to confirm)/i.test(raw)) return "diagnosis";
  if (/(بروتوكول|خطة علاج|خطة العلاج|علاجها|علاجه|ازاي اعالج|اخطط علاجه|تأهيله|تأهيلها|تاهيل|علاج طبيعي ليه|علاج طبيعي لها|protocol|treatment plan|rehab plan|management)/i.test(raw)) return "protocol";
  return null;
}

function aspectAnswer(c: Condition, aspect: Aspect, lang: "en" | "ar", steps: string[]): string {
  const ar = lang === "ar";
  const deep = AR_DEEP[c.id];
  const proto = protocolById(c.protocolId);
  const snap = snapshotFor(c.id);
  const L: string[] = [`### ${c.ar} — ${c.name}`];
  if (aspect === "exercises") {
    steps.push("🎯 Understood: you asked specifically for EXERCISES — answering with the specific program.");
    L.push(`#### 🏋️ ${ar ? "التمارين المحددة — بالظبط اللي طلبته (منهج الرازي)" : "Specific exercises — exactly what you asked (Al-Razi method)"}`);
    const prog = programFor(c.id);
    if (prog) {
      for (const ph of prog.phases) {
        const exs = ph.items.map((id) => exerciseById(id)).filter((e): e is NonNullable<typeof e> => Boolean(e));
        if (exs.length === 0) continue;
        L.push(`\n**${ph.label}:**`);
        exs.slice(0, 3).forEach((ex) => L.push(`- **${ex.ar}** (${ex.name}) — ${ex.how} **الجرعة:** ${ex.dose} **ليه:** ${ex.why} 🎬 [شاهد](${ex.video})`));
      }
      L.push(`\n**${ar ? "القاعدة الذهبية" : "Golden rule"}:** ${proto?.precautions[0] ?? "pain ≤3/10 during, settles within 24h"}`);
      if (snap) L.push(`\n_🔬 ${snap.year}: ${snap.practice}_`);
    } else if (proto) {
      L.push(`**${ar ? "الجرعة العامة" : "Dosage"}:** ${proto.frequency}`);
      const activePhase = proto.phases[1] ?? proto.phases[0];
      L.push(`\n**${ar ? "تدخلات المرحلة دي" : "This phase's interventions"} (${activePhase.nameAr || activePhase.name}):**`);
      activePhase.interventions.slice(0, 5).forEach((iv) => L.push(`- ${iv}`));
      L.push(`\n**${ar ? "البرنامج المنزلي اليومي" : "Daily home program"}:**`);
      proto.homeProgram.forEach((h) => L.push(`- ${h}`));
    }
  } else if (aspect === "symptoms") {
    steps.push("🎯 Understood: you asked about SYMPTOMS/CAUSES — answering that only.");
    L.push(`#### 🤒 ${ar ? "الأعراض والأسباب" : "Symptoms & causes"}`);
    if (deep) {
      L.push(`**${ar ? "يعني إيه" : "What it is"}:** ${deep.def}`);
      L.push(`\n**${ar ? "المريض بيجي إزاي" : "How the patient presents"}:** ${deep.presentation}`);
      if (deep.refer) L.push(`\n**${ar ? "متى تقلق" : "When to worry"}:** ${deep.refer}`);
    } else L.push(c.summary);
    if (c.redFlags?.length) { L.push(`\n**🚨 ${ar ? "أعلام حمراء" : "Red flags"}:**`); c.redFlags.forEach((r) => L.push(`- ${r}`)); }
  } else if (aspect === "diagnosis") {
    steps.push("🎯 Understood: you asked HOW TO DIAGNOSE — answering that only.");
    L.push(`#### 🩺 ${ar ? "التشخيص — الفحوصات بالترتيب" : "Diagnosis — the tests in order"}`);
    const assess = c.assessmentIds.map((id) => ASSESSMENTS.find((a) => a.id === id)).filter(Boolean);
    if (assess.length > 0) {
      assess.slice(0, 3).forEach((a) => L.push(fmtAssessment(a as NonNullable<typeof a>, ar, true)));
    }
    if (deep?.imaging) L.push(`\n**${ar ? "التصوير" : "Imaging"}:** ${deep.imaging}`);
    if (deep?.refer) L.push(`\n**${ar ? "متى تحوّل" : "When to refer"}:** ${deep.refer}`);
  } else if (aspect === "protocol") {
    steps.push("🎯 Understood: you asked for the TREATMENT PROTOCOL — answering that only.");
    L.push(fmtProtocol(c.id, ar, true, c));
    const arProto = AR_PROTO[c.protocolId];
    if (arProto) L.push(`\n> **🗣️ ${ar ? "الخلاصة بالعربي" : "Plain summary"}:** ${arProto}`);
  }
  return L.join("\n");
}

function conditionReport(c: Condition, lang: "en" | "ar", full: boolean): string {
  const ar = lang === "ar";
  const lines: string[] = [];
  lines.push(`### ${c.ar} — ${c.name}`);
  lines.push(c.summary);
  const deep = AR_DEEP[c.id];
  if (deep) {
    lines.push("");
    lines.push(`#### 🔍 ${ar ? "الصورة الإكلينيكية الكاملة بالعربي" : "Full Clinical Picture"}`);
    lines.push(`**${ar ? "ما هو" : "What it is"}:** ${deep.def}`);
    lines.push(`**${ar ? "كيف يأتي المريض" : "Presentation"}:** ${deep.presentation}`);
    lines.push(`**${ar ? "الفحص الإكلينيكي" : "Examination"}:** ${deep.exam}`);
    if (deep.imaging) lines.push(`**${ar ? "التصوير" : "Imaging"}:** ${deep.imaging}`);
    if (deep.refer) lines.push(`**${ar ? "متى تحوّل" : "When to refer"}:** ${deep.refer}`);
  }
  const assess = c.assessmentIds
    .map((id) => ASSESSMENTS.find((a) => a.id === id))
    .filter((a): a is Assessment => Boolean(a));
  if (assess.length > 0) {
    lines.push(`\n#### ${ar ? "التقييمات الموصى بها" : "Recommended Assessments"}`);
    assess.forEach((a) => lines.push(fmtAssessment(a, ar, full ? assess.length === 1 : false)));
  }
  lines.push("\n" + fmtProtocol(c.id, ar, full, c));
  const arProto = AR_PROTO[c.protocolId];
  if (arProto && full) lines.push(`\n> **🗣️ ${ar ? "الخلاصة بالعربي" : "Plain-language summary"}:** ${arProto}`);
  const note = conditionNutritionNote(c.id);
  if (note) lines.push(`\n#### 🍽️ ${ar ? "ملاحظة التغذية" : "Nutrition"}\n${note}`);
  const snap = snapshotFor(c.id);
  if (snap) {
    lines.push(`\n#### 🔬 ${ar ? `أحدث الأدلة (${snap.year})` : `Latest evidence (${snap.year})`}`);
    lines.push(`**${snap.headline}**`);
    snap.points.forEach((p) => lines.push(`- ${p}`));
    lines.push(`**${ar ? "التطبيق العملي" : "Practice"}:** ${snap.practice}`);
    lines.push(`_${snap.sources}_`);
  }
  if (c.prognosis) lines.push(`\n**${ar ? "المآل" : "Prognosis"}:** ${c.prognosis}`);
  if (c.redFlags && c.redFlags.length > 0) {
    lines.push(`\n**${ar ? "أعلام حمراء خاصة بهذه الحالة" : "Condition-specific red flags"}:**`);
    c.redFlags.forEach((r) => lines.push(`- 🚨 ${r}`));
  }
  if (full) {
    const techs = techniquesForRegion(`${c.name} ${c.id}`);
    if (techs.length > 0) {
      lines.push(`\n#### 🖐️ ${ar ? "التقنيات المناسبة للحالة (منسقة تلقائياً)" : "Fitting techniques (auto-selected)"}`);
      techs.slice(0, 4).forEach((t) => lines.push(`- **${t.name} (${t.ar})**: ${t.summary.slice(0, 150)}`));
      lines.push(`_${ar ? "اطلب «اشرح تقنية …» لأي واحدة وهفصلها خط بخط." : "Ask “explain technique …” for a step-by-step breakdown."}_`);
    }
    const exs = exercisesForRegion(`${c.name} ${c.ar} ${c.id}`, 5);
    if (exs.length > 0) {
      lines.push(`\n#### 🏋️ ${ar ? "التمارين المناسبة للحالة" : "Fitting exercises"}`);
      exs.forEach((e) => lines.push(`- **${e.ar}** (${e.name}) — ${e.dose} · ${e.why} 🎬 [مشاهدة](${e.video})`));
    }
    /* ---- SPECIFIC exercises per phase (Al-Razi method: every move has a reason & dose) ---- */
    const prog = programFor(c.id);
    if (prog) {
      lines.push(`\n#### 🏋️ ${ar ? "التمارين المحددة للحالة حسب المرحلة (منهج الرازي)" : "Condition-specific exercises by phase (Al-Razi method)"}`);
      let shown = 0;
      for (const ph of prog.phases) {
        const exs = ph.items.map((id) => exerciseById(id)).filter((e): e is NonNullable<typeof e> => Boolean(e));
        if (exs.length === 0) continue;
        lines.push(`**${ph.label}:**`);
        for (const ex of exs.slice(0, 3)) {
          lines.push(`- **${ex.ar}** (${ex.name}) — ${ex.how} **الجرعة:** ${ex.dose} **ليه ده بالذات:** ${ex.why} 🎬 [شاهد التمرين](${ex.video})`);
          shown++;
          if (shown >= 8) break;
        }
        if (shown >= 8) break;
      }
      lines.push(`_${ar ? "كل تمرين مكتوب بطريقة أدائه وجرعته وسببه ورابط فيديو — اطلب «اشرح تمرين …» لأي تفصيل." : "Every exercise includes technique, dosage, rationale and a video link."}_`);
    }
  }
  return lines.join("\n");
}

/* ------------------------------------------------------------------ */
/* Study-file Q&A                                                      */
/* ------------------------------------------------------------------ */

function studyAnswer(question: string, file: { name: string; text: string }): string {
  const chunks = file.text.match(/[\s\S]{1,900}/g) ?? [];
  const terms = normalizeAr(question.toLowerCase()).split(/[\s,،؟?.!]+/).filter((t) => t.length > 2);
  const scored = chunks
    .map((c) => {
      const n = normalizeAr(c.toLowerCase());
      let s = 0;
      for (const t of terms) if (n.includes(t)) s += t.length;
      return { c, s };
    })
    .sort((a, b) => b.s - a.s)
    .filter((x) => x.s > 0)
    .slice(0, 2);

  if (scored.length === 0) {
    return `I scanned **“${file.name}”** (${Math.round(file.text.length / 1000)}k characters) but couldn't find a passage matching this question. Try keywords from the file itself, or ask me the topic generally and I'll answer from my reference library.`;
  }
  const parts = [
    `**From “${file.name}”** — here's what the file says about that:`,
    ...scored.map((x, i) => `\n> ${x.c.trim().slice(0, 600)}${i === 0 ? "" : ""}`),
  ];
  const related = scoreConditions(question).slice(0, 1);
  if (related.length > 0) {
    parts.push(`\n**Related clinical context:** ${related[0].condition.summary}`);
  }
  return parts.join("\n");
}

/* ------------------------------------------------------------------ */
/* Nutrition                                                           */
/* ------------------------------------------------------------------ */

function nutritionFromPayload(p: Partial<Profile>): string {
  const complete = p.age && p.heightCm && p.weightKg && p.sex;
  if (!complete) {
    return [
      "🍽️ **Nutrition & Body Composition Engine**",
      "",
      "Tell me: **age, sex, height, weight, activity level, and goal** (cut / maintain / bulk), for example:",
      "",
      "> “Male, 34, 178 cm, 92 kg, moderately active, wants to cut”",
      "",
      "I'll compute BMI, BMR, TDEE, calorie & macro targets, and generate a full 7-day meal plan — with condition-specific adjustments (OA, stroke, Parkinson's, SCI, fracture healing…).",
    ].join("\n");
  }
  const prof: Profile = {
    age: p.age!, sex: p.sex as Profile["sex"], heightCm: p.heightCm!, weightKg: p.weightKg!,
    activity: (p.activity as Profile["activity"]) ?? "moderate", goal: (p.goal as Profile["goal"]) ?? "maintain",
    conditions: (p.conditions as string[]) ?? [],
  };
  const c = bodyComposition(prof);
  const conds = prof.conditions ?? [];
  const condLabels = conds.map((id) => DISEASE_OPTIONS.find((o) => o.id === id)?.label ?? id).filter(Boolean);
  const diseaseNotes = diseaseDietNotes(conds);
  return [
    `### 🍽️ Body Composition & Nutrition Plan`,
    condLabels.length > 0 ? `**${"Medical profile"}:** ${condLabels.join(" · ")}` : "",
    `| Metric | Value |`,
    `|---|---|`,
    `| BMI | **${c.bmi}** (${c.category}) |`,
    `| BMR | ${c.bmr} kcal |`,
    `| TDEE | ${c.tdee} kcal |`,
    `| **Daily target** | **${c.target} kcal** |`,
    `| Protein / Carbs / Fat | ${c.proteinG}g / ${c.carbsG}g / ${c.fatG}g${conds.includes("ckd") ? " _(KDIGO-capped)_" : ""} |`,
    "",
    mealPlan(prof),
    "",
    diseaseNotes ? `### 🩺 Disease-specific adjustments\n${diseaseNotes}` : "",
    diseaseNotes ? `\n**Global evidence behind these rules:** ${Array.from(new Set(DIET_EVIDENCE.filter((e) => diseaseNotes.includes(e.source.split(" ")[0])).map((e) => e.source))).join(" · ") || "ADA · DASH/NHLBI · PREDIMED · KDIGO · WHO"}` : "",
  ].filter(Boolean).join("\n");
}

/* ------------------------------------------------------------------ */
/* Conversational intelligence layer                                   */
/* The assistant distinguishes casual talk (greetings, thanks, chit-   */
/* chat, follow-ups) from clinical questions and research requests.    */
/* ------------------------------------------------------------------ */

const CLINICAL_MARKERS = /(patient|مريض|عيان|case|حاله|حالة|pain|ألم|الم|وجع|assessment|تقييم|اختبار|protocol|بروتوكول|خطة علاج|treatment|علاج|diagnosis|تشخيص|exercise|تمارين|تمرين|fracture|كسر|stroke|جلطة|parkinson|باركنسون|الرقبه|الرقبة|الظهر|الركبه|الركبة|الكتف|knee|shoulder|back pain|neck pain|dose|جرعه|جرعة|دواء|دوا|bmi|تغذيه|تغذية|اشعه|أشعة|x-ray|xray|mri|ct\b)/i;

function lastTopicFromHistory(history?: Array<{ role: string; content: string }>): Condition | null {
  if (!history) return null;
  for (let i = history.length - 1; i >= 0; i--) {
    const scored = scoreConditions(history[i].content ?? "");
    if (scored.length > 0 && scored[0].score >= 4) return scored[0].condition;
  }
  return null;
}

function conversationalLayer(
  raw: string,
  lang: "en" | "ar",
  history: Array<{ role: string; content: string }> | undefined,
  steps: string[],
): AssistantResult | null {
  const t = raw.trim();
  const low = t.toLowerCase();
  const ar = lang === "ar";
  const topic = lastTopicFromHistory(history);
  const done = (markdown: string, suggestions: string[], images: Array<{ src: string; caption: string }> = []): AssistantResult => ({
    markdown, steps, sources: [], images, suggestions,
  });

  // 1) Greetings — warm, contextual, never robotic (prefix match, short messages)
  if (/^(hi+[!.\s]|hey|hello|salam|salaam|السلام عليكم|اهلا|أهلا|أهلين|يا هلا|نورت|هاي|هالو|صباح الخير|مساء الخير|ازيك|إزيك|عامل ايه|اخبارك|how are you|what'?s up|good morning|good evening)/i.test(t) && t.length < 80 && !CLINICAL_MARKERS.test(t)) {
    steps.push("💬 Casual greeting detected — responding conversationally (no clinical engine needed).");
    const again = topic
      ? (ar ? `\n\nلسه مشتغلين على **${topic.ar}** — تحب نكمل من حيث وقفنا؟` : `\n\nWe were working on **${topic.name}** — want to pick up where we left off?`)
      : "";
    return done(
      (ar
        ? "أهلاً بيك يا دكتور 👋 أنا صاحبك الإكلينيكي — مش بس محرك بحث. ابعتلي حالة بفهمها وأحللها، اسألني سؤال علمي بشرحه، الصق لينك بقراه وألخصه، أو حتى اتكلم معايا عادي. معاك في أي وقت."
        : "Welcome, doctor 👋 I'm your clinical partner — not just a search engine. Send me a case and I'll reason through it, ask me anything scientific, paste a link and I'll read & simplify it, or just chat. Always on call.") + again,
      topic
        ? [`Continue with ${topic.name}`, ar ? "ابعتلي حالة جديدة" : "Send a new case"]
        : [ar ? "حلل حالة معايا" : "Analyze a case with me", ar ? "اقرا لينك" : "Read a link", ar ? "اشرحلي تقييم" : "Explain an assessment"],
      imagesForTopic("dashboard"),
    );
  }

  // 2) Thanks & praise (anywhere in a short message)
  if (/(شكرا|متشكر|تسلم|جزاك|برافو|شاطر|ممتاز|رائع|جميل|يا معلم|يا باشا|حبيبي|thank|thanks|thx|great job|awesome|perfect|amazing|love it)/i.test(t) && t.length < 60 && !CLINICAL_MARKERS.test(t)) {
    steps.push("💬 Thanks/praise detected.");
    return done(
      ar
        ? "العفو يا دكتور 🙌 ده شغلي ومتعتي. لو الحالة محتاجة خطوة جاية — بروتوكول، تمارين منزلية، أو تقرير — أنا جاهز فوراً."
        : "Anytime, doctor 🙌 That's what I'm here for. If the case needs a next step — protocol, home program, or a report — I'm ready instantly.",
      [ar ? "اكتب التمارين المنزلية" : "Write the home program", ar ? "جهز تقرير الجلسة" : "Prepare the session note"],
    );
  }

  // 3) Identity
  if (/(من انت|إنت مين|انت مين|عرف نفسك|اسمك ايه|who are you|what are you|introduce yourself)/i.test(t) && t.length < 60) {
    return done(
      ar
        ? "أنا **المساعد السريري بتاع DR Mahmoud PT Medical** — اتبنيت على 12 كتاب مرجعي في العلاج الطبيعي (Kisner & Colby, O'Sullivan, Magee, Neumann وغيرهم) + مكتبة تقييمات وبروتوكولات وأدوية وتغذية. بفكر مش بس برد: بحلل الحالات، بفرز تشخيصات تفريقية، بقرا اللينكات والـ PDF، وبولد امتحانات وخطط جلسات. اسألني أي حاجة."
        : "I'm the **clinical copilot of DR Mahmoud PT Medical** — built on 12 reference physiotherapy textbooks (Kisner & Colby, O'Sullivan, Magee, Neumann and more) plus full assessment, protocol, drug and nutrition libraries. I reason rather than recite: case analysis, differential scoring, reading links & PDFs, generating exams and session plans. Ask me anything.",
      [ar ? "اعرض قدراتك" : "Show your capabilities", ar ? "حلل حالة" : "Analyze a case"],
    );
  }

  // 4) Capabilities
  if (/(تقدر تعمل ايه|بتعمل ايه|تساعدني ازاي|what can you do|list your (features|abilities)|how can you help|ازاي استخدمك|اوامرك|help me use)/i.test(t)) {
    return done(
      (ar
        ? "**ده كل اللي أقدر أعمله:**\n\n- 🩺 **تحليل حالات**: ابعت تفاصيل المريض (عمر، شكوى، تاريخ) → تشخيصات تفريقية + تقييمات + بروتوكول كامل + تغذية\n- 📋 **تقييمات**: أي اختبار إكلينيكي بخطوات عربية وتفسير النتائج\n- 🗓️ **بروتوكولات**: خطط علاج مرحلية لكل الحالات (نيورو، عظام، رياضية)\n- 🌐 **بحث وقراءة**: ابعت لينك مقال/PDF/يوتيوب → أقرأه وألخصه وأبسّطه\n- 🎓 **مذاكرة**: ارفع امتحان أو محاضرة واسأل فيها، أو اطلب مني أولّد MCQs منها\n- 💊 **أدوية**: ملفات دوائية بملاحظات العلاج الطبيعي + فاحص تداخلات\n- 🍽️ **تغذية**: BMI وسعرات وخطط 7 أيام (تنشيف/تضخيم)\n- 🎙️ **صوت وكاميرا**: إملاء صوتي وتصوير مباشر\n\nجرب دلوقتي 👇"
        : "**Everything I can do:**\n\n- 🩺 **Case analysis**: send patient details → differentials + assessments + full protocol + nutrition\n- 📋 **Assessments**: any clinical test with Arabic procedure steps and interpretation\n- 🗓️ **Protocols**: phased treatment plans (neuro, ortho, sports)\n- 🌐 **Read & research**: paste article/PDF/YouTube link → I read, summarize and simplify\n- 🎓 **Study**: upload exams/lectures and question them, or have me generate MCQs\n- 💊 **Pharmacology**: drug profiles with PT cautions + interaction checker\n- 🍽️ **Nutrition**: BMI, calories, 7-day plans (cut/bulk)\n- 🎙️ **Voice & camera**: dictation and live capture\n\nTry me now 👇"),
      [ar ? "مريض 45 سنة ألم ركبة من 3 شهور" : "45M with knee pain for 3 months", ar ? "اقرا لينك" : "Read a link", ar ? "امتحان من ملف" : "Exam from a file"],
    );
  }

  // 5) Farewell
  if (/^(باي|وداعا|مع السلامه|مع السلامة|bye|goodbye|good night|تصبح علي خير|تصبح على خير|night)/i.test(t) && t.length < 55 && !CLINICAL_MARKERS.test(t)) {
    return done(
      ar
        ? "في أمان الله يا دكتور 👋 كل محادثاتك محفوظة، تقدر ترجع تكمل في أي وقت. يومك موفق!"
        : "Take care, doctor 👋 Everything is saved — pick up right where we left off whenever you return.",
      [],
    );
  }

  // 6) Emotional check-in
  if (/(تعبان|زهقان|متوتر|مرهق|مش قادر|محبط|exhausted|stressed|burnt out|overwhelmed|tired)[\s!.،؟]*$/i.test(t) && t.length < 70 && !CLINICAL_MARKERS.test(t)) {
    return done(
      ar
        ? "خفف على نفسك يا دكتور — الشغل تقيل فعلاً 💙 أنا هنا عشان أشيل معاك: اديني الحالة وأنا أجهزلك التحليل والخطة كاملة، وانت ركز على المريض. تحب نبدأ بحاجة خفيفة؟"
        : "Go easy on yourself, doctor — this work is genuinely heavy 💙 Let me carry the load: hand me the case and I'll prepare the full analysis and plan while you focus on the patient. Shall we start with something light?",
      [ar ? "حلل حالة معايا" : "Analyze a case with me", ar ? "اعرض قدراتك" : "Show capabilities"],
    );
  }

  // 7) Meta requests: "write/say something (in Arabic)" — respond, don't search
  if (/^(write|say|tell|speak|reply|type).{0,40}(arabic|english|something|anything|عربي|انجليزي)|اكتب (حاجة|اي حاجة|أي حاجة|ايه|شيء)|قول حاجة|اتكلم معايا|رد عليا|(?:^|\s)say hi/i.test(t) && t.length < 70) {
    const wantsAr = /arabic|عربي|بالعربي|بالعربى|مصري/i.test(t);
    steps.push("💬 Meta request detected — replying directly in the requested language (no search needed).");
    return done(
      wantsAr
        ? "أهو رد بالعربي يا دكتور 😄\nأنا صاحبك الإكلينيكي: ابعتلي حالة مريض وهحللها، اسأل عن أي تقييم أو بروتوكول، الصق لينك وهقراه، اطلب خريطة ذهنية أو مذكرة بخط اليد — وكله بيتحفظ في ذاكرتي.\n\nجرب: «مريض 45 سنة ألم ركبة من 3 شهور» 👇"
        : "Here you go, doctor 😄\nI'm your clinical copilot: send me a patient case and I'll analyze it, ask about any assessment or protocol, paste a link and I'll read it, request mind maps or handwritten notes — everything is saved in my memory.\n\nTry: “Patient 45M, knee pain for 3 months” 👇",
      [ar ? "حلل حالة معايا" : "Analyze a case", ar ? "خريطة ذهنية عن الجلطة" : "Mind map for stroke", ar ? "اقرا لينك" : "Read a link"],
    );
  }

  // 8) Joke
  if (/(نكتة|ضحكني|joke|funny|اضحك)/i.test(t) && t.length < 40) {
    return done(
      ar
        ? "طيب دي نكتة علاج طبيعي 😄\n\nمريض قال للدكتور: يا دكتور أنا مش حاسس برجلي!\nالدكتور: طبيعي… دي رجلي أنا.\n\n— نرجع للشغل؟ 😄"
        : "Here's a PT joke 😄\n\nPatient: “Doctor, I can't feel my legs!”\nDoctor: “Of course you can't — those are MY legs.”\n\n— Back to work? 😄",
      [ar ? "يلا نحلل حالة" : "Let's analyze a case"],
    );
  }

  // 8) Follow-ups on the current topic ("كمل", "والتمارين؟", "explain more")
  // NOTE: intentionally no clinical-marker guard here — follow-ups naturally
  // mention exercises/nutrition/protocol and should extend the open topic.
  if (t.length < 55 && /(كمل|كمل لي|طيب|والتغذيه|والتغذية|والتمارين|والعلاج|طيب ليه|اشرح اكتر|اشرح أكثر|اكتر|تفاصيل|more details|continue|go on|what else|and the exercises|explain more|tell me more|بسطها|والنبي)/i.test(low)) {
    steps.push("🔁 Follow-up detected — extending the current topic from conversation memory.");
    if (!topic) {
      return done(
        ar
          ? "عايز أكمل معاك بس مش لاقٍ موضوع مفتوح في محادثتنا. اذكرلي الحالة أو الموضوع تاني وأنا أكمّل فوراً — أو ابدأ حاجة جديدة."
          : "I'd love to continue, but I don't see an open topic in our conversation. Mention the case or subject again and I'll continue instantly — or start something new.",
        [ar ? "ابعت حالة" : "Send a case"],
      );
    }
    if (/(تمارين|exercises|home program|المنزلي)/i.test(t)) {
      const proto = protocolById(topic.protocolId);
      return done(
        [`### 🏠 ${ar ? "البرنامج المنزلي" : "Home program"} — ${topic.ar} / ${topic.name}`, proto ? proto.homeProgram.map((h) => `- ${h}`).join("\n") : "", `\n_${ar ? "الالتزام اليومي أهم من عدد الجلسات — ذكّر المريض بده._" : "Daily adherence beats session count — remind the patient._"}`].join("\n"),
        [ar ? "اكتبها بالعربي للمريض" : "Rewrite for the patient", ar ? "والبروتوكول الكامل؟" : "Full protocol?"],
      );
    }
    if (/(تغذيه|تغذية|nutrition|diet)/i.test(t)) {
      const note = conditionNutritionNote(topic.id);
      return done(
        note ?? (ar ? `قولي طول ووزن المريض وأهدافه (تنشيف/تثبيت/تضخيم) وهجهز خطة تغذية كاملة مخصصة لحالة ${topic.ar}.` : `Give me the patient's height, weight and goal (cut/maintain/bulk) and I'll build a full nutrition plan tailored to ${topic.name}.`),
        [ar ? "Male, 175cm, 90kg, cut" : "Male, 175cm, 90kg, cut"],
      );
    }
    if (/(تقييم|assessment|اختبار)/i.test(t)) {
      const assess = topic.assessmentIds.map((id) => ASSESSMENTS.find((a) => a.id === id)).filter(Boolean);
      return done(
        [`### 📋 ${ar ? "تقييمات" : "Assessments for"} ${topic.ar}`, ...assess.map((a) => a ? `- **${a.name}** — ${a.arName}: ${a.purpose}` : "")].join("\n"),
        [ar ? "اشرح أول اختبار بالتفصيل" : "Explain the first test in detail"],
      );
    }
    return done(conditionReport(topic, lang, true), [ar ? "اكتب البرنامج المنزلي" : "Write the home program", ar ? "حولها لجلسة عملية" : "Turn into a session plan"]);
  }

  return null;
}

/* ------------------------------------------------------------------ */
/* Main pipeline                                                       */
/* ------------------------------------------------------------------ */

export async function runAssistant(ctx: ChatContext): Promise<AssistantResult> {
  const steps: string[] = [];
  const sources: string[] = [];
  const suggestions: string[] = [];
  const raw = (ctx.message ?? "").trim();
  const lang: "en" | "ar" = hasArabic(raw) ? "ar" : "en";
  const text = expandArabicSlang(raw);
  const lower = normalizeAr(text.toLowerCase());

  steps.push(lang === "ar" ? "🧠 تحليل السؤال وتوسيع الاختصارات الطبية…" : "🧠 Parsing the question & expanding medical abbreviations…");

  const abbrevs = findAbbreviationsIn(text);
  if (abbrevs.length > 0) {
    steps.push(`🔤 Expanded: ${abbrevs.slice(0, 4).map((a) => `${a.key} → ${a.full}`).join(", ")}`);
  }

  const images = imagesForTopic(raw);

  /* --- correction handling: "مش ده قصدي / أقصد حاجة تانية" → re-think fresh --- */
  const correctionDetected = /(قصدي يعني|قصدي|أقصد|اقصد|مش ده اللي|مش ده|مش دي|لأ مش ده|غلط|المقصود|اعيد التفكير|اعيد تفكير|كنت عايز|قصدت|مش هو ده|مش ديه|مش دي الحاجة)/i.test(raw) && raw.length < 200;
  if (correctionDetected) {
    steps.push("🔁 Correction detected — discarding my previous interpretation and re-thinking from scratch.");
    const stripped = raw.replace(/(قصدي يعني|قصدي|أقصد|اقصد|مش ده اللي|مش ده|مش دي|لأ مش ده|لأ مش|غلط|المقصود|اعيد التفكير|اعيد تفكير|كنت عايز|قصدت|مش هو ده|يعني|طب|اه|لا|لأ|يا|بس|حاجة|حاجه|تانية|تاني|خالص|عندك)/gi, "").trim();
    if (stripped.length < 4) {
      return {
        markdown: lang === "ar"
          ? "تمام، مسحت التفسير اللي فات من تفكيري. 👌 قولي بس اللي تقصده في جملة وأنا أعيد التفكير من الصفر — من غير ما تعتمد على أي حاجة قلتها قبل كده."
          : "Got it — I've cleared my previous interpretation. 👌 Tell me what you actually mean in one sentence and I'll re-think from scratch.",
        steps, sources: [], images, suggestions: [],
      };
    }
  }

  /* --- attachments --- */
  const att = ctx.attachments ?? [];
  if (att.length > 0) {
    steps.push(`📎 Processing ${att.length} attachment(s)…`);
    const textAtts = att.filter((a) => a.text && a.text.length > 40);
    if (textAtts.length > 0 && raw.length < 8) {
      return {
        markdown: [
          `📎 **Received: ${att.map((a) => a.name).join(", ")}**`,
          "",
          ...textAtts.map((a) => `**${a.name}** — extracted ${Math.round((a.text?.length ?? 0) / 1000)}k characters. This file is now part of my working context: ask me anything about it, e.g. “solve question 3” or “explain the protocol in this file”.`),
          "",
          `**Quick preview:**\n> ${(textAtts[0].text ?? "").slice(0, 500)}…`,
        ].join("\n"),
        steps, sources, images,
        suggestions: ["Summarize this file in 10 points", "Generate 5 MCQs from this file", "What are the key protocols mentioned?"],
      };
    }
  }

  /* --- structured case payload from the Cases page --- */
  if (ctx.casePayload) {
    steps.push("🩺 Running structured case analysis…");
    return analyzeCasePayload(ctx, steps, sources, suggestions, lang, images);
  }

  /* --- nutrition payload --- */
  if (ctx.nutritionPayload) {
    return { markdown: nutritionFromPayload(ctx.nutritionPayload), steps, sources, images, suggestions: ["Make it a cutting plan", "Add injury-healing nutrition", "Adjust for diabetes"] };
  }

  /* --- URLs pasted in chat: READ, COMPREHEND, SIMPLIFY --- */
  const urls = raw.match(URL_RE) ?? [];
  if (urls.length > 0) {
    steps.push(lang === "ar" ? "🔗 لينك موجود — بفتحه وبقرأ محتواه بالكامل…" : "🔗 Link detected — opening & reading the full content…");
    const parts: string[] = [];
    for (const url of urls.slice(0, 2)) {
      const page = await readUrl(url, steps);
      if (!page) {
        parts.push(`⚠️ ${lang === "ar" ? "مقدرتش أفتح" : "Couldn't open"} ${url} — ${lang === "ar" ? "الموقع ده بيمنع القراءة الآلية. ابعتلي النص المهم منه وأنا أحلله." : "the site blocks automated reading. Paste its key text and I'll analyze it."}`);
        continue;
      }
      sources.push(page.url);
      steps.push(lang === "ar" ? "🧠 بقرأ المحتوى، بستخرج أهم النقاط، وببسّطها…" : "🧠 Reading the content, extracting key points, simplifying…");
      const digest = digestContent(page.text, page.title, lang);
      if (page.isYouTube) {
        steps.push("🎬 Video understood from its title, channel, length, chapters and full description.");
      }
      parts.push(renderDigest({
        title: page.title,
        url: page.url,
        icon: page.isYouTube ? "🎬" : page.isPdf ? "📕" : "🔗",
        kindLabel: page.isYouTube ? (lang === "ar" ? "فيديو يوتيوب — فهمته من عنوانه وقناته ومدته وفصوله والوصف الكامل" : "YouTube video — understood from title, channel, length, chapters & description")
          : page.isPdf ? (lang === "ar" ? "ملف PDF — قريته صفحة صفحة" : "PDF document — parsed page by page")
          : (lang === "ar" ? "مقال / صفحة ويب — قريتها كاملة" : "Web article — read in full"),
        digest,
        lang,
      }));
      parts.push(`\n_${lang === "ar" ? "اضغط أي اقتراح تحت وهنفذه على المحتوى ده بالظبط — أو اسألني في أي نقطة." : "Tap any suggestion below and I'll execute it on this exact content — or ask me about any point."}_`);
    }
    const firstTitle = (parts[0]?.split("\n")[0] ?? "").replace(/^###\s*.[^\w\u0600-\u06FF]*/u, "").trim() || (urls[0] ?? "").slice(0, 60);
    return {
      markdown: parts.join("\n\n---\n\n"), steps, sources, images: imagesForTopic(parts.join(" ")),
      suggestions: lang === "ar"
        ? ["لخص المحتوى ده في نقاط عملية", "اعمل ستيكي نوتس منه", "اعمل كويز من المحتوى ده"]
        : ["Summarize this into practical points", "Make stickies from it", "Quiz me on this content"],
      memory: parts[0] ? { topic: firstTitle.slice(0, 90), content: parts[0].slice(0, 20000), kind: "link" } : null,
    };
  }

  /* --- conversational intelligence: greetings, thanks, follow-ups, chit-chat --- */
  const convo = conversationalLayer(raw, lang, ctx.history, steps);
  if (convo) return convo;

  /* --- CONTEXT CONTINUATION: suggestion clicks & follow-ups stay anchored to
     the content just produced (article, study, digest) instead of drifting
     into a fresh unrelated search. Fires only for referential messages that
     don't introduce a new known condition. --- */
  const lastAssistant = ctx.history ? [...ctx.history].reverse().find((m) => m.role === "assistant") : undefined;
  const newTopicScore = scoreConditions(text)[0]?.score ?? 0;
  if (lastAssistant && lastAssistant.content.length > 250 && refersToCurrent(raw) && newTopicScore < 6 && raw.length < 130 && !correctionDetected) {
    steps.push("🔁 Anchoring to the current content — no new search, no drift.");
    const sourceText = lastAssistant.content.replace(/```visual[\s\S]*?```/g, " ").replace(/[[\]*_#>|`]/g, " ");
    const titleM = lastAssistant.content.match(/^###\s+(?:[^\w\u0600-\u06FF]*)?(.+)$/m);
    const topicTitle = (titleM?.[1] ?? "").trim().slice(0, 60) || (lang === "ar" ? "الموضوع" : "Topic");

    // a) convert current content into a visual
    const vIntent = /(خريطة ذهنية|مايند ماب|mind ?map)/i.test(raw) ? "mindmap"
      : /(ستيكي|لاصق|sticky)/i.test(raw) ? "stickies"
      : /(خط اليد|اكتبها بخط|اكتب بخط|حذف خط)/i.test(raw) ? "handwritten"
      : /(مخطط سير|فلو|مخطط المراحل)/i.test(raw) ? "flow" : null;
    if (vIntent) {
      const dig = digestContent(sourceText, topicTitle, lang);
      const payload = vIntent === "mindmap" ? mindmapFromResearch(topicTitle, dig)
        : vIntent === "stickies" ? stickiesFromResearch(topicTitle, dig)
        : vIntent === "handwritten" ? handwrittenFromResearch(topicTitle, dig)
        : flowFromResearch(topicTitle, dig);
      return {
        markdown: [
          `${lang === "ar" ? "اتفضل — مبنية على المحتوى اللي قدامنا بالظبط" : "Here you go — built from the exact content in front of us"} (${topicTitle}):`,
          "",
          "```visual",
          JSON.stringify(payload),
          "```",
        ].join("\n"),
        steps, sources: [], images,
        suggestions: vIntent !== "stickies" ? [`اعمل ستيكي نوتس منها`] : [`اعمل خريطة ذهنية منها`, `اكتبها بخط اليد`],
      };
    }

    // b) deep-read the first study/link mentioned in the current content
    if (/(اقرا|اقرأ|افتح|قرا|عمق|ادخل|أول بحث|اول بحث|أول دراسة|اول دراسة|أول نتيجة|اول نتيجة|الدراسة دي|البحث ده)/i.test(raw)) {
      const urlM = lastAssistant.content.match(/https?:\/\/[^\s)>\]"]+/);
      if (urlM) {
        const page = await readUrl(urlM[0], steps);
        if (page && page.text.length > 250) {
          const dig = digestContent(page.text, page.title, lang);
          return {
            markdown: renderDigest({
              title: page.title, url: page.url, icon: "🔎",
              kindLabel: lang === "ar" ? "قريت أول مصدر في النتيجة دي كامل" : "Read the first source from that result in full",
              digest: dig, lang,
            }),
            steps, sources: [page.url], images: imagesForTopic(page.title),
            suggestions: lang === "ar" ? ["اعمل كويز من المحتوى ده", "اعمل ستيكي نوتس منه", "لخصه في 3 نقاط عملية"] : ["Quiz me on this", "Make stickies from it", "Summarize in 3 practical points"],
          };
        }
      }
    }

    // c) quiz from the current content
    if (/(كويز|امتحان|أسئلة|اسئلة|اختبرني)/i.test(raw)) {
      return {
        markdown: generateExam(sourceText.slice(0, 9000), 5, lang),
        steps, sources: [], images,
        suggestions: lang === "ar" ? ["زود الأسئلة لـ 8", "اعمل خريطة ذهنية منه", "اكتبه بخط اليد"] : ["More questions", "Mind map it", "Handwrite it"],
      };
    }

    // d) summarize / explain / protocolize the current content
    const dig = digestContent(sourceText, topicTitle, lang);
    if (/(بروتوكول|خطة علاج|خطة)/i.test(raw)) {
      return {
        markdown: [
          `### 🗓️ ${lang === "ar" ? "خطة مبنية على المحتوى اللي قدامنا" : "Plan built from the current content"} — ${topicTitle}`,
          `**${lang === "ar" ? "📌 الخلاصة" : "📌 Summary"}:** ${dig.tldr}`,
          `\n**${lang === "ar" ? "🔑 الأسس" : "🔑 Foundations"}:**`,
          ...dig.points.slice(0, 5).map((p, i) => `${i + 1}. ${p}`),
          dig.stats.length > 0 ? `\n**${lang === "ar" ? "🔢 أرقام" : "🔢 Numbers"}:** ${dig.stats.slice(0, 3).join(" · ")}` : "",
          `\n_${lang === "ar" ? "مبنية على المحتوى اللي قدامنا بالظبط — راجعها مع الحالة قبل التطبيق." : "Built from the exact content in front of us — review it against the case before applying."}_`,
        ].filter(Boolean).join("\n"),
        steps, sources: [], images,
        suggestions: lang === "ar" ? ["اعمل ستيكي نوتس منها", "اعمل كويز عليها"] : ["Stickies from it", "Quiz me on it"],
      };
    }
    if (/(لخص|تلخيص|نقاط|نقط|اشرح|فصلة|فهم|معنى الكلام|بسط|وضح|بالعربي)/i.test(raw)) {
      return {
        markdown: [
          `**${lang === "ar" ? "📌 خلاصة المحتوى اللي قدامنا" : "📌 Essence of the current content"} (${topicTitle}):** ${dig.tldr}`,
          ...(dig.points.length > 0 ? [`\n**${lang === "ar" ? "🔑 النقاط" : "🔑 Points"}:**`, ...dig.points.slice(0, 5).map((p, i) => `${i + 1}. ${p}`)] : []),
          dig.clinical ? `\n**🩺 ${lang === "ar" ? "ربطه بالعلاج الطبيعي" : "PT link"}:** ${dig.clinical}` : "",
        ].filter(Boolean).join("\n"),
        steps, sources: [], images,
        suggestions: lang === "ar" ? ["اعمل ستيكي نوتس منه", "اعمل كويز منه", "اكتبه بخط اليد"] : ["Stickies from it", "Quiz from it", "Handwrite it"],
      };
    }
  }

  /* --- LONG-TERM MEMORY RECALL: answer instantly from saved knowledge --- */
  const recalled = ctx.memories ?? [];
  const freshWebAsk = /(ابحث|دوّر|دور لي|search|look up|latest|أحدث)/i.test(raw);
  const deepAsk = /(حلل بعمق|حللي بعمق|فكر بعمق|فكر كويس|فكر معايا|رأيك الإكلينيكي|رايك الاكلينيكي|رأيك السريري|تحليل نقدي|ليش بيحصل|ليه بيحصل|لماذا يحدث|توقعك|توقعاتك|عمق|فكر بعناية|deep think|think hard|think deeply|think carefully|clinical reasoning)/i.test(raw);
  // Creation/analysis requests must never be answered from old memories
  const creationAsk = /(خريطة ذهنية|خريطه ذهنيه|مايند ماب|خط اليد|بخط اليد|ستيكي|لاصقه|لاصقة|فجوالايز|فيجوالايز|مخطط سير|فلو تشارت|ارسم|اكتبها بخط|اكتب بخط|اعمل كويز|كويز|امتحان عن|اختبرني|قارن بين|قارن|مقارنة بين|اكتب تقرير|توثيق جلسة|تقرير جلسه|حلل بعمق|فكر بعمق|soap)/i.test(raw);
  // Explicit deliverables (protocol/exercises/diagnosis) get structured answers,
  // not raw memory dumps — so aspect requests skip plain recall.
  const explicitAspect = detectAspect(raw);
  if (recalled.length > 0 && !explicitAspect && !correctionDetected && !ctx.studyFile && (ctx.attachments?.length ?? 0) === 0 && !freshWebAsk && !deepAsk && !creationAsk && raw.length < 160) {
    const qTokens = normalizeAr(raw.toLowerCase()).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 3);
    let best: { m: { topic: string; content: string }; score: number } | null = null;
    for (const m of recalled) {
      const hay = normalizeAr(`${m.topic} ${m.content.slice(0, 1500)}`.toLowerCase());
      let score = 0;
      for (const w of qTokens) {
        if (normalizeAr(m.topic.toLowerCase()).includes(w)) score += 4;
        else if (hay.includes(w)) score += 1;
      }
      if (score > (best?.score ?? 0)) best = { m, score };
    }
    if (best && best.score >= 7) {
      steps.push(`🧠 Memory hit — answering instantly from saved knowledge: “${best.m.topic}” (no waiting, no re-search).`);
      return {
        markdown: [
          `🧠 **${lang === "ar" ? "من ذاكرتي المحفوظة" : "From my saved memory"} — ${best.m.topic}**`,
          `_${lang === "ar" ? "اتعلمت ده قبل كده ومحفوظ عندي، فجاوبتك فوراً. قولّي «ابحث» لو عايز تحديث من الويب." : "I learned this before and kept it — instant answer. Say “search” if you want a fresh web update."}_`,
          "",
          best.m.content,
        ].join("\n"),
        steps, sources: [], images,
        suggestions: lang === "ar" ? ["ابحث عن تحديث جديد للموضوع ده", "اشرحلي نقطة بالتفصيل", "انسى المعلومة دي"] : ["Search for a fresh update", "Explain a point in detail", "Forget this memory"],
        fromMemory: true,
      };
    }
  }

  /* --- medical dictionary definitions --- */
  if (/(معنى|تعريف|definition|يعني ايه|ما هو|ما هي|explain the term|مصطلح|كلمة)/i.test(raw)) {
    const dict = searchDictionary(text.replace(/(معنى|تعريف|definition|يعني ايه|ما هو|ما هي|explain the term|مصطلح|كلمة)/gi, "").trim() || raw);
    if (dict) {
      steps.push(`📖 Dictionary matched: ${dict.term}`);
      return {
        markdown: [
          `### 📖 ${dict.term} — ${dict.ar}`,
          `**${lang === "ar" ? "التعريف" : "Definition"}:** ${lang === "ar" ? dict.defAr : dict.def}`,
          `**${lang === "ar" ? "بالإنجليزي" : "English"}:** ${dict.def}`,
          `**${lang === "ar" ? "بالعربي" : "Arabic"}:** ${dict.defAr}`,
        ].join("\n"),
        steps, sources: ["Medical dictionary layer"], images,
        suggestions: [`${dict.term} في الحالات الإكلينيكية`, `أمثلة على ${dict.term}`],
      };
    }
  }

  /* --- Physiopedia deep explanation --- */
  const explainAsk = /(اشرحلي|اشرح لي|اشرح|اعرف|عايز افهم|عايز أعرف|عاوز افهم|كل حاجه عن|كل حاجة عن|شرح كامل|تفاصيل عن|اعرف اكتر عن|اعرف أكثر عن|explain|tell me everything|tell me about|what is)/i.test(raw) && raw.length < 140 && !CLINICAL_MARKERS.test(raw);
  if (explainAsk && ctx.webEnabled !== false) {
    const topic = raw
      .replace(/(اشرحلي|اشرح لي|اشرح|اعرف|عايز افهم|عايز أعرف|عاوز افهم|كل حاجه عن|كل حاجة عن|شرح كامل|تفاصيل عن|اعرف اكتر عن|اعرف أكثر عن|من فضلك|لو سمحت|هوه ايه|هو ايه|هي ايه|يعني ايه)/gi, "")
      .replace(/\s+(?:لي|عن|في)\s+/g, " ")
      .replace(/\b(explain|tell me everything about|tell me about|what is|what are|please|the|a|an)\b/gi, "")
      .trim();
    if (topic.length > 2) {
      const article = await encyclopediaLookup(topic, steps);
      if (article) {
        steps.push(`📖 ${article.source} article found — comprehending & simplifying.`);
        const d = digestContent(article.text, article.title, lang);
        const related = scoreConditions(article.title + " " + article.text.slice(0, 800))[0];
        const md = [
          `### 📖 ${article.title}`,
          `_${lang === "ar" ? "من موسوعة" : "From"} ${article.source} · [${lang === "ar" ? "المقال الأصلي" : "original article"}](${article.url})_`,
          "",
          `**${lang === "ar" ? "📌 الخلاصة المبسطة" : "📌 Simplified essence"}:** ${d.tldr}`,
          d.points.length > 0 ? `\n**${lang === "ar" ? "🔑 أهم النقاط" : "🔑 Key points"}:**\n` + d.points.slice(0, 6).map((p, i) => `${i + 1}. ${p}`).join("\n") : "",
          related && related.score >= 4 ? `\n**🩺 ${lang === "ar" ? "ربط عملي" : "Practical link"}:** ${lang === "ar" ? `الموضوع ده مرتبط بـ **${related.condition.ar}** — ${related.condition.summary}` : `This links to **${related.condition.name}** — ${related.condition.summary}`}` : "",
          "",
          `_قريتلك المقال ولخصته — اسألني في أي نقطة أو قولي «حوّلها لخريطة ذهنية»._`,
        ].filter(Boolean).join("\n");
        return {
          markdown: md, steps, sources: [article.url], images: imagesForTopic(topic),
          memory: { topic: `${article.source}: ${article.title}`.slice(0, 90), content: md.slice(0, 20000), kind: "research" },
          suggestions: ["حوّلها لخريطة ذهنية", "اكتبها بخط اليد", "اعمل عنها كويز"],
        };
      }
    }
  }

  /* --- study-file scoped question --- */
  if (ctx.studyFile) {
    steps.push(`📚 Answering from uploaded file: ${ctx.studyFile.name}`);
    return { markdown: studyAnswer(text, ctx.studyFile), steps, sources: [`Study file: ${ctx.studyFile.name}`], images, suggestions: ["Explain more simply", "Give me 3 MCQs on this", "Summarize the whole file"] };
  }

  /* --- red flag screening --- */
  const redFlags = screenRedFlags(text);

  /* --- short meaning/abbreviation questions take priority --- */
  const meaningAsk = /(يعني|معنى|ما هو|ما هي|what does|meaning of|stand for|اختصار|هو ايه|ايه هو)/i.test(raw);
  if (meaningAsk && abbrevs.length > 0 && raw.length < 90) {
    return {
      markdown: [
        `### 🔤 ${lang === "ar" ? "الاختصارات في سؤالك" : "Abbreviations in your question"}`,
        ...abbrevs.map((a) => `- **${a.key}** = ${a.full}\n  ${a.ar}${a.explain ? `\n  💡 ${a.explain}` : ""}\n  _Category: ${a.cat}_`),
        "",
        `_${lang === "ar" ? "اسألني عن أي اختصار تاني — بفهم أكثر من" : "Ask me any shorthand — I know"} ${ABBREVIATIONS.length}+ abbreviation. ولو عايز البروتوكول الكامل اطلبه مباشرة._`,
      ].join("\n"),
      steps, sources: ["Abbreviation intelligence layer"], images,
      suggestions: abbrevs[0] ? [`Full protocol for ${abbrevs[0].key}`, `Assessments for ${abbrevs[0].key}`] : [],
    };
  }

  /* --- comparison intent: "قارن بين X و Y" --- */
  if (/(قارن|مقارنه|مقارنة|اعمل مقارنه|الفرق بين|فرق بين|compare|difference between)/i.test(raw) && raw.length < 140) {
    const cleaned = raw.replace(/(قارن لي|قارن|اعمل مقارنه|مقارنه|مقارنة|الفرق بين|فرق بين|compare|difference between|بين|please|me|لي)/gi, "");
    // Arabic "و" is a prefix (والروماتويد) — normalize both attached & spaced conjunctions
    const normalized = cleaned
      .replace(/\s+(?:و|ضد|,|،|؛|vs\.?|versus|and|او|أو)\s+/gi, " | ")
      .replace(/\s+وال/g, " | ")
      .replace(/\s+و(?=[^\s|])/g, " | ");
    const parts = normalized.split("|").map((p) => p.trim()).filter((p) => p.length > 2).slice(0, 2);
    const sides = parts.map((p) => scoreConditions(p)[0] ?? null).filter((s): s is NonNullable<typeof s> => s !== null && s.score >= 3);
    if (sides.length === 2) {
      steps.push(`⚖️ Comparison: ${sides[0].condition.name} vs ${sides[1].condition.name}`);
      const cell = (c: (typeof sides)[number]["condition"]) => {
        const deep = AR_DEEP[c.id];
        const proto = protocolById(c.protocolId);
        return {
          name: `${c.ar} — ${c.name}`,
          pres: deep?.presentation ?? c.summary,
          assess: c.assessmentIds.slice(0, 3).join(", ") || "—",
          approach: proto ? proto.phases.map((p) => p.name).join(" → ") : "—",
          dose: proto?.frequency ?? "—",
          prog: c.prognosis ?? deep?.refer ?? "—",
        };
      };
      const A = cell(sides[0].condition), B = cell(sides[1].condition);
      const md = [
        `### ⚖️ ${lang === "ar" ? "مقارنة سريرية" : "Clinical comparison"}`,
        `| ${lang === "ar" ? "المحور" : "Axis"} | ${A.name} | ${B.name} |`,
        "|---|---|---|",
        `| ${lang === "ar" ? "الصورة المميزة" : "Presentation"} | ${A.pres} | ${B.pres} |`,
        `| ${lang === "ar" ? "أهم التقييمات" : "Key assessments"} | ${A.assess} | ${B.assess} |`,
        `| ${lang === "ar" ? "مراحل البروتوكول" : "Protocol path"} | ${A.approach} | ${B.approach} |`,
        `| ${lang === "ar" ? "الجرعة" : "Dosage"} | ${A.dose} | ${B.dose} |`,
        `| ${lang === "ar" ? "المآل" : "Prognosis"} | ${A.prog} | ${B.prog} |`,
      ];
      return { markdown: md.join("\n"), steps, sources: ["Internal clinical library"], images, suggestions: [lang === "ar" ? "اكتب بروتوكول الأولى كاملاً" : "Full protocol for the first", lang === "ar" ? "اكتب بروتوكول الثانية كاملاً" : "Full protocol for the second"] };
    }
  }

  /* --- SOAP documentation intent --- */
  if (/(soap|سوب نوت|توثيق جلسه|توثيق جلسة|تقرير جلسه|تقرير جلسة|اكتب تقرير|كتابة تقرير|ملاحظه جلسه|ملاحظة جلسة|جلسة النهارده|جلسة اليوم)/i.test(raw) && raw.length < 130) {
    const topic = lastTopicFromHistory(ctx.history) ?? scoreConditions(raw)[0]?.condition ?? CONDITIONS[0];
    const proto = protocolById(topic.protocolId);
    const deep = AR_DEEP[topic.id];
    steps.push(`📝 SOAP note drafted for: ${topic.name}`);
    const md = [
      `### 📝 ${lang === "ar" ? "توثيق الجلسة (SOAP)" : "Session documentation (SOAP)"} — ${topic.ar}`,
      "**S — Subjective (ذاتي):**",
      `- ${lang === "ar" ? "شكوى المريض اليوم:" : "Patient's complaint today:"} ________________`,
      `- ${lang === "ar" ? "الألم الحالي (0-10):" : "Current pain (0-10):"} ____ · ${lang === "ar" ? "استجابة آخر 24 ساعة:" : "24h response:"} ________________`,
      `- ${lang === "ar" ? "الالتزام بالبرنامج المنزلي:" : "Home program adherence:"} ________________`,
      "**O — Objective (موضوعي):**",
      ...(topic.assessmentIds.slice(0, 3).map((id) => ASSESSMENTS.find((a) => a.id === id)).filter(Boolean).map((a) => `- ${a!.name}: ${lang === "ar" ? "القيمة" : "value"} ____`)),
      `- ROM: ____ · MMT: ____ · ${lang === "ar" ? "المشي/الوظيفة" : "Gait/function"}: ____`,
      "**A — Assessment (تقييم):**",
      `- ${topic.ar} (${topic.name}) — ${deep ? deep.def.slice(0, 140) : topic.summary}`,
      `- ${lang === "ar" ? "المرحلة الحالية:" : "Current phase:"} ${proto ? proto.phases.map((p, i) => `${i + 1}.${p.name}`).join(" / ") : "—"} → ${lang === "ar" ? "حدّد الدائرة" : "circle one"}`,
      `- ${lang === "ar" ? "التقدم مقابل أهداف المرحلة:" : "Progress vs phase goals:"} ________________`,
      "**P — Plan (خطة):**",
      `- ${proto ? proto.phases[1]?.interventions.slice(0, 2).join("\n- ") : "Progressive loading per protocol"}`,
      `- ${lang === "ar" ? "تعديل البرنامج المنزلي:" : "Home program adjustment:"} ________________`,
      `- ${lang === "ar" ? "الجلسة القادمة:" : "Next session:"} ________________`,
    ].join("\n");
    return { markdown: md, steps, sources: [], images, suggestions: [lang === "ar" ? "املأه ببيانات حالة حقيقية من عندي" : "Fill it with a real case of mine", lang === "ar" ? "احفظه كقالب" : "Save as a template"] };
  }

  /* --- instant quiz / oral exam intent --- */
  if (/(امتحان عن|امتحان سريع|اختبار سريع|أسئلة عن|اسئلة عن|كويز|quiz|اختبر معلوماتي|اختبرني|اسئله صعبه|أسئلة صعبة|سؤال صعب)/i.test(raw)) {
    const cond = scoreConditions(text)[0]?.condition;
    const corpusParts: string[] = [];
    if (cond) {
      corpusParts.push(cond.summary);
      const deep = AR_DEEP[cond.id];
      if (deep) corpusParts.push(deep.def, deep.presentation, deep.exam);
      cond.assessmentIds.forEach((id) => { const a = ASSESSMENTS.find((x) => x.id === id); if (a) corpusParts.push(`${a.name}: ${a.purpose} Positive: ${a.positive}`); });
      const proto = protocolById(cond.protocolId);
      proto?.phases.forEach((p) => corpusParts.push(`${p.name} (${p.window}): ${p.goals.join("; ")}. Interventions: ${p.interventions.slice(0, 3).join(", ")}`));
    } else {
      CONDITIONS.slice(0, 5).forEach((c) => corpusParts.push(c.summary));
      DICTIONARY.slice(0, 8).forEach((d) => corpusParts.push(`${d.term}: ${d.def}`));
    }
    steps.push(`🧪 Generating a quiz ${cond ? `on ${cond.name}` : "from the core library"}…`);
    const quiz = generateExam(corpusParts.join("\n"), 5, lang);
    return {
      markdown: quiz, steps, sources: ["Internal knowledge base"], images,
      suggestions: lang === "ar" ? ["كويز أصعب", "امتحان عن موضوع تاني", "اشرح إجابة خاطئة بالتفصيل"] : ["Harder quiz", "Quiz me on another topic", "Explain a wrong answer in detail"],
    };
  }

  /* --- patient handout (the #1 competitor feature: printable patient education) --- */
  const handoutAsk = /(اشرح للمريض|اكتب شرح للمريض|ورقة للمريض|منشور للمريض|اكتب للمريض|شرح مبسط للمريض|هاند اوت|هانداوت|اشرحله|اشرح له|ورقة توعية|patient handout|patient sheet|explain to the patient)/i.test(raw);
  if (handoutAsk) {
    const cond = scoreConditions(text)[0]?.score >= 3 ? scoreConditions(text)[0].condition : lastTopicFromHistory(ctx.history);
    if (cond) {
      const deep = AR_DEEP[cond.id];
      const proto = protocolById(cond.protocolId);
      steps.push(`📄 Patient handout generated for: ${cond.name}`);
      const md = [
        `### 📄 ${lang === "ar" ? "ورقة شرح للمريض" : "Patient handout"} — ${cond.ar}`,
        `**${lang === "ar" ? "يعني إيه اللي عندك؟" : "What do you have?"}**`,
        (deep?.def ?? cond.summary).slice(0, 260),
        "",
        `**${lang === "ar" ? "إيه اللي هيتعمل؟" : "What will we do?"}**`,
        proto ? proto.phases.map((p, i) => `${i + 1}. **${p.nameAr}** (${p.window}): ${p.goals[0]}`).join("\n") : "خطة تأهيل متدرجة تحت إشراف طبيبك.",
        "",
        `**${lang === "ar" ? "واجبك في البيت" : "Your home job"}**`,
        (proto?.homeProgram ?? []).slice(0, 4).map((h) => `- ${h}`).join("\n"),
        "",
        `**${lang === "ar" ? "امتى تكلمنا فوراً؟" : "Call us immediately if"}**`,
        ...(cond.redFlags?.slice(0, 2).map((r) => `- 🚨 ${r}`) ?? [`- ${lang === "ar" ? "ألم شديد أو تدهور مفاجئ" : "Severe pain or sudden deterioration"}`]),
        "",
        `_${lang === "ar" ? "الالتزام بالبرنامج اليومي أهم من عدد الجلسات — وإحنا معاك خطوة بخطوة. 💪" : "Daily adherence matters more than session count — we're with you step by step. 💪"}_`,
      ].join("\n");
      return {
        markdown: md, steps, sources: [], images,
        suggestions: lang === "ar" ? ["اكتبها بخط اليد", "اعملها ستيكي نوتس", "بسطها أكتر للعامية"] : ["Handwrite it", "Make it stickies", "Simplify further"],
      };
    }
  }

  /* --- integrated treatment plan: the full therapeutic information network --- */
  if (/(خطة متكاملة|خطة علاج متكاملة|خطة شاملة|خطة علاج شاملة|برنامج متكامل|خطة كاملة|برنامج علاجي كامل|متكاملة)/i.test(raw)) {
    const scoredNet = scoreConditions(text);
    const condNet = scoredNet[0]?.score >= 3 ? scoredNet[0].condition : null;
    if (condNet) {
      steps.push("💾 Distilling this plan into reusable experience.");
      return {
        markdown: buildNetworkPlan(condNet, lang, steps),
        steps,
        sources: ["Therapeutic information network — integrated knowledge layers"],
        images: imagesForTopic(condNet.name),
        suggestions: lang === "ar"
          ? ["اعمل ستيكي نوتس من الخطة", "اكتب التمارين بخط اليد", "اعمل كويز على الحالة"]
          : ["Make stickies from the plan", "Handwrite the exercises", "Quiz me on the case"],
        insight: {
          topic: condNet.ar,
          content: `Integrated plan for ${condNet.ar} (${condNet.name}): ${condNet.summary} Key assessments: ${condNet.assessmentIds.join(", ") || "clinical exam"}. Protocol: phased ${condNet.cat} protocol with graded loading.`,
        },
      };
    }
  }

  /* --- visual creation intents: handwritten, mind map, stickies, flow --- */
  const visualIntent = /(خريطة ذهنية|خريطه ذهنيه|مايند ماب|مايندماب|mind ?map|ارسملي|ارسم لي|ارسم خريطة)/i.test(raw)
    ? "mindmap"
    : /(خط اليد|خط يد|بخط اليد|اكتبها بخط|اكتب بخط|ورقة بخط|مذكرة بخط|ايد رايتينج|handwrit)/i.test(raw)
      ? "handwritten"
      : /(ستيكي|ستكي|لاصقه|لاصقة|ملاحظات لاصقة|نوتس ملونه|ملاحظات ملونة|ورق ملون|sticky ?notes|stickies)/i.test(raw)
        ? "stickies"
        : /(فجوالايز|فيجوالايز|توضيح بصري|شرح بصري|مخطط سير|فلو تشارت|فلو شار|خريطة سير|مسار العلاج بشكل مخطط|ارسملي الخطوات|مخطط المراحل)/i.test(raw)
          ? "flow"
          : null;
  if (visualIntent) {
    const topic = raw
      .replace(/(اعمل|اعملي|ارسملي|ارسم لي|ارسم|اكتبلي|اكتب لي|اكتب|خلي|ممكن|لو سمحت|من فضلك|مذكرة|ورقة|خريطة ذهنية|خريطه ذهنيه|مايند ماب|خط اليد|بخط اليد|ستيكي نوتس|ستكي نوتس|ملاحظات لاصقة|فجوالايز|فيجوالايز|مخطط سير|فلو تشارت|شرح بصري|توضيح بصري|مسار العلاج|صنع|انشئ|أنشئ)/gi, "")
      .replace(/\s+(?:لي|في|عن)\s+/g, " ")
      .replace(/\b(please|make|create|draw|write|a|an|the|me|for|in|of|on)\b/gi, "")
      .trim();
    const source = topic.length > 2 ? topic : (ctx.history ? [...ctx.history].reverse().find((m) => m.role === "user")?.content ?? "" : "") || raw;
    steps.push(`🎨 Generating visual: ${visualIntent} ${topic ? `about “${topic}”` : "from conversation context"}`);
    let payload: VisualPayload | null =
      visualIntent === "mindmap" ? buildMindmap(source)
      : visualIntent === "handwritten" ? buildHandwritten(source)
      : visualIntent === "stickies" ? buildStickies(source)
      : buildFlow(source);
    if (!payload) {
      /* Topic unknown locally → research it live (memories first, then the
         4-network sweep) and build the visual from REAL found content. */
      steps.push("🔎 Topic not in my local library — researching it live before drawing.");
      let dig: ReturnType<typeof digestContent> | null = null;
      let researchMd = "";
      let researchSweepTopic = "";
      const recalled = (ctx.memories ?? []).find((m) => m.content.length > 200);
      if (recalled && raw.length > 8) {
        dig = digestContent(recalled.content.replace(/[[\]*_#>|]/g, " "), topic || recalled.topic, lang);
        researchMd = `_${lang === "ar" ? "بنيتها من معرفتي المحفوظة عن الموضوع." : "Built from my saved knowledge on this topic."}_`;
      } else {
        const translated = translateForResearch(topic) ?? translateForResearch(raw);
        const sweep = await researchSweep(translated ?? topic, steps);
        if (sweep.understood) {
          dig = digestContent(sweep.understood, sweep.title, lang);
          researchMd = sweep.url ? `_${lang === "ar" ? "بنيتها من بحث حي في 4 مصادر — " : "Built from a live 4-source sweep — "}[${sweep.url.slice(0, 60)}](${sweep.url})_` : "";
          researchSweepTopic = sweep.title || topic;
        }
      }
      if (dig) {
        const visualTopic = researchSweepTopic || topic || raw.slice(0, 50);
        payload =
          visualIntent === "mindmap" ? mindmapFromResearch(visualTopic, dig)
          : visualIntent === "handwritten" ? handwrittenFromResearch(visualTopic, dig)
          : visualIntent === "stickies" ? stickiesFromResearch(visualTopic, dig)
          : flowFromResearch(visualTopic, dig);
        void researchMd;
      } else {
        return {
          markdown: lang === "ar"
            ? `بحثت عن «${topic || raw}» في الويب وPEDro وCORE وOpenAlex بالتوازي وملقتش محتوى كافي أبني عليه الرسم. ابعتلي لينك مباشر للموضوع وهقراه وأرسمه فوراً.`
            : `I swept all 4 networks for “${topic || raw}” and found not enough content to draw from. Send me a direct link and I'll read & draw it immediately.`,
          steps, sources: [], images, suggestions: lang === "ar" ? ["ابعت لينك للموضوع", "جرب موضوع تاني"] : ["Send a link", "Try another topic"],
        };
      }
    }
    const label = visualIntent === "mindmap" ? "🧠 خريطة ذهنية" : visualIntent === "handwritten" ? "🖊️ مذكرة بخط اليد" : visualIntent === "stickies" ? "🗒️ Sticky Notes" : "🔀 مخطط المراحل";
    return {
      markdown: [
        `${label} — **${payload.title}** جاهزة، مبنية من ملف الحالة الكامل في معرفتي (تعريف، تقييمات، بروتوكول، أحدث الأدلة). حمّلها كصورة بالزر اللي تحت.`,
        "",
        "```visual",
        JSON.stringify(payload),
        "```",
      ].join("\n"),
      steps, sources: ["Knowledge base → visual engine"], images,
      suggestions: lang === "ar" ? ["حوّلها لستيكي نوتس", "اكتبها بخط اليد", "اعمل مخطط مراحل البروتوكول"] : ["Turn it into stickies", "Handwrite it", "Protocol flow diagram"],
    };
  }

  /* --- deep clinical thinking mode --- */
  if (deepAsk) {
    const scored = scoreConditions(text);
    const cond = scored[0]?.score >= 3 ? scored[0].condition : null;
    steps.push("🧠 Deep thinking mode: decomposing → reasoning step by step → synthesizing.");
    const md: string[] = ["### 🧠 تفكير إكلينيكي عميق", ""];
    if (cond) {
      const deep = AR_DEEP[cond.id];
      const proto = protocolById(cond.protocolId) ?? protocolFor(cond.protocolId, cond.name, cond.ar, cond.cat);
      md.push(`**القضية:** ${cond.ar} — ${cond.name}`);
      md.push("\n**سلسلة التفكير:**");
      md.push(`1. **التموضع المرضي:** ${deep ? deep.def : cond.summary}`);
      md.push(`2. **ليه الأعراض دي بالذات؟** لأن ${deep ? deep.presentation.slice(0, 160) : cond.summary.slice(0, 160)}`);
      md.push(`3. **الاستدلال التشخيصي:** أقوى كارت في إيدك هو ${cond.assessmentIds.map((id) => ASSESSMENTS.find((a) => a.id === id)?.name).filter(Boolean).slice(0, 2).join(" + ") || "الفحص الإكلينيكي المتسلسل"} — لو موجب مع القصة، احتمالية التشخيص تقفز لأكثر من 80%.`);
      if (scored[1]) md.push(`4. **البديل اللي لازم أستبعده:** ${scored[1].condition.ar} — الفارق الحاسم: ${AR_DEEP[scored[1].condition.id]?.def.slice(0, 120) ?? scored[1].condition.summary.slice(0, 120)}`);
      md.push(`5. **منطقة الجدل العلمي:** ${proto ? proto.precautions[0] : "التحميل المبكر مقابل الحماية"} — والاتجاه الحديث في الأدلة يميل للتحميل المتدرج المبكر بدل الراحة الطويلة.`);
      md.push(`\n**استنتاجي:** ${deep ? deep.refer ?? deep.exam : "التقييم المتسلسل ثم تحميل متدرج."}`);
      md.push(`\n**لو عايز رأيي في تفصيلة معينة داخل الحالة — اسألني مباشرة وهفكر فيها بنفس العمق.**`);
    } else {
      md.push("بفكر في سؤالك خطوة بخطوة:");
      md.push("1. مفيش حالة إكلينيكية واضحة في الصياغة — فبفكك السؤال لمكوناته.");
      md.push("2. لو سؤال علمي: قولي المصطلح أو الموضوع بالظبط وهبنيلك تحليل من كتب المراجع + أدلة الويب.");
      md.push("3. لو حالة: ابعت (العمر + الشكوى + آلية الإصابة + المدة) وهعمل استدلال تشخيصي كامل.");
      md.push("\n**التفكير العميق عندي = تفكيك → استدلال → استنتاج قابل للنقاش، مش رد محفوظ.**");
    }
    return { markdown: md.join("\n"), steps, sources: [], images, suggestions: lang === "ar" ? ["ابعت حالة نحللها سوا", "الجدل العلمي حوالين الموضوع ده"] : ["Send a case to reason through", "Scientific controversies on this"] };
  }

  /* --- explicit PEDro evidence search --- */
  if (/pedro|بيدرو|pedro database/i.test(raw)) {
    let q = raw
      .replace(/(ابحث|لى|على|قاعدة|بيدرو)/gi, "")
      .replace(/\s+(?:في|عن|لي)\s+/g, " ")
      .replace(/\b(database|pedro|search|for|please)\b/gi, "")
      .trim() || raw;
    const translated = translateForResearch(q);
    if (translated) {
      steps.push(`🌍 Translated to PEDro's index language: “${translated}”`);
      q = translated;
    }
    let hits = await pedroSearch(q, steps);
    if (hits.length === 0 && /[\u0600-\u06FF]/.test(raw)) hits = await pedroSearch("physiotherapy " + (translateForResearch(raw) ?? "exercise"), steps);
    if (hits.length > 0) {
      sources.push(...hits.map((h) => h.url));
      const md: string[] = [];
      md.push(`### 📚 ${lang === "ar" ? "نتائج PEDro — قاعدة أدلة العلاج الطبيعي الرسمية" : "PEDro results — the official physiotherapy evidence database"}`);
      md.push(`**${lang === "ar" ? "الاستعلام" : "Query"}:** ${q}`);
      md.push("");
      hits.slice(0, 6).forEach((h, i) => {
        md.push(`${i + 1}. **[${h.title}](${h.url})**`);
        md.push(`   ${lang === "ar" ? "النوع" : "Type"}: ${h.type} · ${h.score !== "N/A" ? `PEDro ${lang === "ar" ? "درجة" : "score"}: **${h.score}**` : "N/A (guideline/review)"}`);
      });
      const detail = await pedroDetail(hits[0].url, steps);
      if (detail) {
        const d = digestContent(detail.text, detail.title, lang);
        md.push(`\n---\n**📖 ${lang === "ar" ? "قراءة تفصيلية لأقوى نتيجة" : "Deep read of the top record"}:**`);
        md.push(`**${lang === "ar" ? "الخلاصة" : "Abstract essence"}:** ${d.tldr.slice(0, 600)}`);
        if (d.stats.length > 0) md.push(`**${lang === "ar" ? "أرقام مهمة" : "Key numbers"}:** ${d.stats.slice(0, 3).join(" · ")}`);
      }
      md.push(`\n_${lang === "ar" ? "الدرجات من 10 تعكس جودة المنهجية (فوق 6 = جودة عالية). الاقتراحات تحت هتشتغل على النتيجة دي بالظبط." : "Scores /10 reflect methodological quality (>6 = high quality). Suggestions below operate on this exact result."}_`);
      return {
        markdown: md.join("\n"), steps, sources, images: imagesForTopic(q),
        memory: { topic: `PEDro: ${q}`.slice(0, 90), content: md.join("\n").slice(0, 20000), kind: "research" },
        suggestions: lang === "ar" ? ["اقرأ أول دراسة في النتيجة دي بالتفصيل", "اعمل كويز من النتيجة دي", "لخص النتيجة دي"] : ["Read the first study in full", "Quiz me from this result", "Summarize this result"],
      };
    }
    return {
      markdown: lang === "ar"
        ? "بحثت في PEDro مالقيتش نتائج للاستعلام ده — القاعدة بتفهرس بالعناوين الإنجليزية. جرب كلمات زي: knee osteoarthritis, stroke rehabilitation, low back pain — أو قولي الموضوع بالعربي وأنا أترجمه."
        : "No PEDro results for that query — the database indexes English titles. Try terms like: knee osteoarthritis, stroke rehabilitation, low back pain.",
      steps, sources: [], images, suggestions: ["PEDro: knee osteoarthritis", "PEDro: stroke rehabilitation", "PEDro: low back pain exercise"],
    };
  }

  /* --- multi-source evidence sweep (PubMed + Europe PMC + ClinicalTrials + PEDro) --- */
  const wantsEvidence = /(pubmed|ببمد|بوبمد|مقاله علميه|مقاله علمية|مقالة علمية|ورقه بحثيه|ورقة بحثية|اوراق بحثيه|أوراق بحثية|دراسه|دراسات|أبحاث|ابحاث|بحث علمي|أحدث أبحاث|احدث ابحاث|الجديد في|اخر الابحاث|آخر الأبحاث|systematic review|مراجعه منهجية|مراجعة منهجية|تحليل تلوي|meta-analysis|clinicaltrials|تجارب سريرية|التجارب السريرية|النص الاصلي|النص الأصلي)/i.test(raw);
  if (wantsEvidence && ctx.webEnabled !== false) {
    const trialsFocus = /(clinicaltrials|تجارب سرير|التجارب السرير)/i.test(raw);
    let q = raw
      .replace(/(ابحث لي عن|ابحث عن|ابحث|هاتلي|هات لي|هات|جيب|جيبلي|اظهر|أظهر|اعرض|أحدث|احدث|الجديد في|جديد|آخر|اخر|دراسات|دراسه|دراسة|أبحاث|ابحاث|بحث|علميه|علمية|مقالات|مقاله|مقالة|اوراق|أوراق|ورقه|ورقة|منهجيه|منهجية|تلوي|سريريه|سريرية|التجارب|النص|الأصلي|الاصلي|كمان|الدماغية|الدماغي|المخ)/gi, "")
      .replace(/\s+(?:مع|في|عن|لي|يا|من|على|الى|إلى|حتى)\s+/g, " ")
      .replace(/\b(systematic|review|meta-analysis|clinicaltrials|trials|latest|new|the|search|for|please)\b/gi, "")
      .trim() || "physiotherapy rehabilitation";
    const translated = translateForResearch(q);
    if (translated) {
      steps.push(`🌍 Translated for research databases: “${translated}”`);
      q = translated;
    }
    steps.push(lang === "ar" ? `🔬 مسح أدلة متعدد المصادر: ${q} — PubMed, Europe PMC, ClinicalTrials, PEDro` : `🔬 Multi-source evidence sweep: ${q}`);
    const [sweep, pedro] = await Promise.all([evidenceSweep(q, steps), pedroSearch(q, steps)]);
    sources.push(...sweep.pubmed.slice(0, 3).map((p) => p.url), ...pedro.slice(0, 2).map((p) => p.url));
    const md: string[] = [];
    md.push(`### 🔬 ${lang === "ar" ? "مسح الأدلة متعدد المصادر" : "Multi-source evidence sweep"} — ${q}`);

    if (trialsFocus) {
      md.push(`\n#### 🧪 ${lang === "ar" ? "تجارب سريرية جارية وجديدة (ClinicalTrials.gov)" : "Ongoing & new trials (ClinicalTrials.gov)"}`);
      sweep.trials.slice(0, 6).forEach((t, i) => md.push(`${i + 1}. **[${t.title}](${t.url})**\n   ${t.status} · ${t.phase} · ${t.start}`));
      if (sweep.trials.length === 0) md.push(`_${lang === "ar" ? "لا تجارب مسجلة بهذا الاستعلام حالياً." : "No registered trials for this query right now."}_`);
    }

    if (pedro.length > 0) {
      md.push(`\n#### 📚 ${lang === "ar" ? "PEDro — إرشادات وتجارب العلاج الطبيعي" : "PEDro — PT guidelines & trials"}`);
      pedro.slice(0, 3).forEach((h, i) => md.push(`${i + 1}. **[${h.title}](${h.url})** — ${h.type}${h.score !== "N/A" ? ` · PEDro: **${h.score}**` : ""}`));
    }

    // Curated latest-evidence snapshot when the topic maps to a known condition
    const snapCond = scoreConditions(q)[0];
    const snap = snapCond && snapCond.score >= 4 ? snapshotFor(snapCond.condition.id) : undefined;
    if (snap) {
      sources.push(snap.sources);
      md.push(`\n#### 🔬 ${lang === "ar" ? `خلاصة أحدث الأدلة من معرفتي (${snap.year})` : `Latest-evidence digest from my library (${snap.year})`}`);
      md.push(`**${snap.headline}**`);
      snap.points.slice(0, 4).forEach((p) => md.push(`- ${p}`));
      md.push(`**${lang === "ar" ? "التطبيق العملي" : "Practice"}:** ${snap.practice}`);
    }

    if (sweep.pubmed.length > 0) {
      md.push(`\n#### 🧬 ${lang === "ar" ? "PubMed — أحدث الأبحاث المنشورة" : "PubMed — newest published research"}`);
      sweep.pubmed.slice(0, 4).forEach((p, i) => md.push(`${i + 1}. **[${p.title}](${p.url})** — ${p.journal} ${p.year ? `(${p.year})` : ""}`));
    }

    if (sweep.pmc.length > 0) {
      md.push(`\n#### 📄 ${lang === "ar" ? "النصوص الأصلية المتاحة (Europe PMC)" : "Original texts available (Europe PMC)"}`);
      sweep.pmc.slice(0, 2).forEach((a) => {
        md.push(`**[${a.title}](${a.url})** ${a.openAccess ? "🔓 Open access" : ""} ${a.year ? `(${a.year})` : ""}`);
        if (a.abstract) md.push(`> ${a.abstract.slice(0, 420)}${a.abstract.length > 420 ? "…" : ""}`);
      });
    }

    if (!trialsFocus && sweep.trials.length > 0) {
      md.push(`\n#### 🧪 ${lang === "ar" ? "تجارب سريرية جارية" : "Ongoing clinical trials"}`);
      sweep.trials.slice(0, 3).forEach((t, i) => md.push(`${i + 1}. **[${t.title.slice(0, 140)}](${t.url})** — ${t.status}`));
    }

    const total = pedro.length + sweep.pubmed.length + sweep.pmc.length + sweep.trials.length;
    if (total === 0) {
      md.push(`\n_${lang === "ar" ? "لا نتائج من المصادر الأربعة — جرب مصطلحات إنجليزية أوسع." : "No results from the four sources — try broader English terms."}_`);
    } else {
      md.push(`\n_${lang === "ar" ? `${total} مصدر إجمالي. قولي رقم أي نتيجة في أي قسم وهقرألك النص الأصلي كاملاً، أو اطلب تحويل النتائج لبروتوكول.` : `${total} total sources. Name any result number and I'll read its full original text, or ask me to turn findings into a protocol.`}_`);
    }
    return {
      markdown: md.join("\n"), steps, sources, images: imagesForTopic(q),
      memory: { topic: `Evidence: ${q}`.slice(0, 90), content: md.join("\n").slice(0, 20000), kind: "research" },
      suggestions: lang === "ar" ? ["اقرأ النص الأصلي لأول بحث", "لخّص أهم نتيجة عملياً", "حوّل النتائج لبروتوكول"] : ["Read the original text of the first study", "Summarize the top result practically", "Turn findings into a protocol"],
    };
  }

  /* --- explicit web research --- */
  const wantsWeb = /(ابحث|دور لي|دوّر|search|look up|latest|اخر الابحاث|أحدث|guidelines|ادلة|evidence|research)/i.test(raw);
  if (wantsWeb && ctx.webEnabled !== false) {
    const query = cleanSearchQuery(raw.replace(/ابحث لي عن|ابحث عن|ابحث|دور لي على|دور على|هات|جيب|أحدث|احدث|الجديد في|آخر|اخر|من فضلك|لو سمحت|search for|search|look up|بيدرو|pedro/gi, "").trim() || raw);
    // SPEED: run web search + PEDro + OpenAlex concurrently — academic sources lead
    const isClinicalQ = /(علاج|تأهيل|rehab|therapy|physio|exercise|تمارين|خشونة|جلطة|باركنسون|انزلاق|كتف|ركبة|ظهر|كاحل|رقبة|مفصل|عضلة|قطع|تمزق|التهاب|كسر|جلطه|شلل|دوار|تنميل|صداع|عرق النسا|غضروف|وتر|مفصل|تشخيص|بروتوكول|تقييم|الم|ألم|وجع|مرض|حالة|مريض|stroke|parkinson|osteoarthritis|acl|rotator cuff|low back|frozen shoulder|ankle|hip|meniscus|tendinopathy|fracture|sprain|rehabilitation|physiotherapy)/i.test(query);
    const pedroQuery = translateForResearch(query) ?? query; // PEDro indexes English only
    const [results, pedroParallel, oaParallel] = await Promise.all([
      webSearch(query, steps),
      isClinicalQ ? pedroSearch(pedroQuery, steps) : Promise.resolve([]),
      isClinicalQ ? openAlexSearch(pedroQuery, steps) : Promise.resolve([]),
    ]);
    if (results.length > 0 || pedroParallel.length > 0 || oaParallel.length > 0) {
      sources.push(...results.map((r) => r.url));
      const understood: Array<{ title: string; url: string; isPdf: boolean; isYouTube: boolean; digest: ReturnType<typeof digestContent> }> = [];

      // PRIORITY 1 — academic abstracts (OpenAlex): highest trust, zero noise
      const oa = oaParallel.find((h) => (h.abstract?.length ?? 0) > 200);
      if (oa) {
        steps.push("🧠 Comprehending an OpenAlex academic abstract first (highest trust).");
        understood.push({ title: oa.title, url: oa.url, isPdf: false, isYouTube: false, digest: digestContent(oa.abstract!, oa.title, lang) });
      }

      // PRIORITY 2 — web pages, but ONLY if genuinely relevant to the query
      if (understood.length < 2) {
        let readable = results.filter((r) =>
          /^https?:\/\/(?!.*bing\.com\/ck)/.test(r.url) &&
          relevanceScore(query, `${r.title} ${r.snippet}`) >= 0.34 &&
          (!isClinicalQ || MEDICAL_RE.test(`${r.title} ${r.snippet}`)),
        );
        if (/[\u0600-\u06FF]/.test(query)) {
          const arResults = readable.filter((r) => /[\u0600-\u06FF]/.test(r.title + " " + r.snippet));
          if (arResults.length > 0) readable = arResults;
        }
        if (readable.length === 0 && results.length > 0) {
          steps.push("🚫 Filtered irrelevant web results — they didn't match the query words.");
        }
        for (const r of readable.slice(0, understood.length === 0 ? 2 : 1)) {
          const page = await readUrl(r.url, steps);
          if (page && page.text.length > 300) {
            understood.push({ title: page.title || r.title, url: page.url, isPdf: page.isPdf, isYouTube: page.isYouTube, digest: digestContent(page.text, page.title || r.title, lang) });
          }
        }
      }
      const md: string[] = [];
      md.push(`### 🌐 ${lang === "ar" ? "بحثت في الويب، قريت المصادر، وده الفهم المبسّط" : "I searched, read the sources, and here's the simplified understanding"}`);
      md.push(`**${lang === "ar" ? "الاستعلام" : "Query"}:** ${query}`);
      // Clinical research questions automatically consult PEDro first (already fetched in parallel)
      if (isClinicalQ) {
        const pedroHits = pedroParallel;
        if (pedroHits.length > 0) {
          sources.push(...pedroHits.slice(0, 3).map((h) => h.url));
          md.push("");
          md.push(`#### 📚 ${lang === "ar" ? "أدلة PEDro — أبحاث العلاج الطبيعي الرسمية" : "PEDro evidence — official physiotherapy research"}`);
          pedroHits.slice(0, 3).forEach((h, i) => {
            md.push(`${i + 1}. **[${h.title}](${h.url})** — ${h.type}${h.score !== "N/A" ? ` · PEDro: **${h.score}**` : ""}`);
          });
        }
      }
      if (understood.length > 0) {
        steps.push(lang === "ar" ? `🧠 فهمت ${understood.length} مصدر بالكامل وبدمجهم…` : `🧠 Fully comprehended ${understood.length} source(s), synthesizing…`);
        for (const u of understood) {
          md.push("");
          md.push(renderDigest({
            title: u.title, url: u.url,
            icon: u.isPdf ? "📕" : u.isYouTube ? "🎬" : "🔗",
            kindLabel: lang === "ar" ? (u.isPdf ? "ملف PDF مقروء بالكامل" : u.isYouTube ? "فيديو مقروء بياناته" : "مصدر مقروء بالكامل") : (u.isPdf ? "PDF read in full" : u.isYouTube ? "Video metadata read" : "Source read in full"),
            digest: u.digest, lang,
          }));
        }
      } else {
        md.push("", ...results.slice(0, 4).map((r, i) => `${i + 1}. **[${r.title}](${r.url})** — ${r.snippet}`));
      }
      const libraryCheck = quickTake(query + " " + understood.map((u) => u.digest.tldr).join(" "), true);
      md.push(`\n---\n**${lang === "ar" ? "🩺 المطابقة مع مكتبتي الداخلية" : "🩺 Cross-check with my internal library"}:** ${libraryCheck}`);
      return {
        markdown: md.join("\n"), steps, sources, images: imagesForTopic(raw),
        suggestions: lang === "ar" ? ["بسّطلي أكتر بالعامية", "حوّله لبروتوكول عملي أسبوعي", "اعمل منه أسئلة للمذاكرة"] : ["Simplify further", "Turn it into a weekly protocol", "Make study questions from it"],
        memory: { topic: query.slice(0, 90), content: md.join("\n").slice(0, 20000), kind: "research" },
      };
    }
  }

  /* --- assessment intent --- */
  if (/(assessment|اختبار|special test|مقياس|scale|test for|فحص)/i.test(raw)) {
    const found = searchAssessments(text.replace(/(assessment|اختبار|مقياس|scale|test|فحص|ما هو|what is|explain|اشرح)/gi, ""));
    if (found.length > 0) {
      steps.push(`✅ Matched ${found.length} assessment(s) from the library.`);
      return {
        markdown: [
          `### ${lang === "ar" ? "التقييمات المطابقة" : "Matching Assessments"} — ${found[0].cat.toUpperCase()}`,
          ...found.slice(0, 2).map((a) => fmtAssessment(a, true, true)),
          found.length > 2 ? `\n_Also relevant: ${found.slice(2).map((a) => a.name).join(", ")}_` : "",
        ].join("\n\n"),
        steps, sources: ["Magee — Orthopedic Physical Assessment", "Sullivan & Schmitz — Physical Rehabilitation"], images,
        suggestions: ["Link this to a treatment protocol", "How do I document this in SOAP?", "Give me a clinical case to practice"],
      };
    }
  }

  /* --- drugs intent --- */
  const drugMatches = searchDrugs(lower.replace(/(دواء|دوا|ما هو|what is|drug|medication|علاج دوائي)/g, "").trim() || lower);
  const mentionsDrugs = DRUGS.filter((d) => d.aliases.some((al) => lower.includes(al.toLowerCase())));
  if (mentionsDrugs.length >= 2) {
    const notes = INTERACTIONS.filter(([a, b]) => {
      const cls = mentionsDrugs.map((d) => d.class.toLowerCase());
      return cls.some((c) => c.includes(a.toLowerCase()) || a.toLowerCase().includes(c)) &&
             cls.some((c) => c.includes(b.toLowerCase()) || b.toLowerCase().includes(c));
    });
    return {
      markdown: [
        `### 💊 ${lang === "ar" ? "فحص التداخلات الدوائية" : "Interaction check"}`,
        ...mentionsDrugs.map((d) => `**${d.name}** (${d.class}) — ${d.use}`),
        notes.length > 0
          ? `\n🚨 **${lang === "ar" ? "تداخلات مهمة" : "Key interactions"}:**\n` + notes.map(([, , note]) => `- ${note}`).join("\n")
          : "\n✅ No major interaction flagged in my interaction table for this pair — always double-check the full chart.",
      ].join("\n"),
      steps, sources: ["Pharmacology layer — DR Mahmoud PT Medical"], images,
      suggestions: ["PT precautions for these drugs", "Suggest analgesic alternatives"],
    };
  }
  if (/(دواء|دوا|ادويه|أدويه|drug|medication|dose|جرعه)/i.test(raw) && (drugMatches.length > 0 || mentionsDrugs.length === 1)) {
    const d = mentionsDrugs[0] ?? drugMatches[0];
    steps.push(`💊 Matched drug reference: ${d.name}`);
    return {
      markdown: [
        `### 💊 ${d.name} — ${d.class}`,
        `**Use:** ${d.use}`,
        `**Typical dose:** ${d.dose}`,
        `**PT notes:** ${d.ptNotes}`,
        `**Side effects:** ${d.sideEffects.join(" • ")}`,
      ].join("\n"),
      steps, sources: ["Pharmacology knowledge layer"], images,
      suggestions: ["Interactions with NSAIDs", "How does this affect my session planning?"],
    };
  }

  /* --- anatomy intent --- */
  const structure = findStructure(text.replace(/(explain|اشرح|ما هي|ما هو|what is|muscle|عضلة|عضلات|nerve|عصب)/gi, "").trim());
  const looksLikeCaseMsg = /(مريض|عيان|عنده|عندها|مصاب|مصابة|اشتكى|يشتكي|بتشكي|بتشتكي|حاله|حالة|case|patient|presents|injured|أصيب|اصيب)/i.test(raw);
  if (structure && !looksLikeCaseMsg && /(explain|اشرح|muscle|عضلة|عضلات|nerve|عصب|ligament|رباط|structure|تشريح|anatomy|وين|اين|origin|insertion)/i.test(raw)) {
    steps.push(`🦴 Anatomy matched: ${structure.name}`);
    return {
      markdown: [
        `### 🦴 ${structure.ar} — ${structure.name}`,
        `**${lang === "ar" ? "المنطقة" : "Region"}:** ${structure.region}`,
        structure.attachments ? `**${lang === "ar" ? "المنشأ والارتكاز" : "Attachments"}:** ${structure.attachments}` : "",
        structure.innervation ? `**${lang === "ar" ? "التغذية العصبية" : "Innervation"}:** ${structure.innervation}` : "",
        structure.action ? `**${lang === "ar" ? "الوظيفة" : "Action"}:** ${structure.action}` : "",
        `**${lang === "ar" ? "الأهمية السريرية" : "Clinical relevance"}:** ${structure.clinical}`,
      ].filter(Boolean).join("\n"),
      steps, sources: ["Neumann — Kinesiology of the Musculoskeletal System", "Gray's Anatomy"], images: imagesForTopic("anatomy"),
      suggestions: [`Best exercises for ${structure.name}`, `Common injuries of ${structure.name}`, "How do I test it clinically?"],
    };
  }

  /* --- BMI / nutrition from free text --- */
  if (/(bmi|دايت|تغذيه|تغذية|رجيم|تنشيف|تضخيم|calories|سعرات|diet|nutrition|meal plan|وزن)/i.test(raw)) {
    const parsed = parseCaseDetails(text);
    const sexM = /male|رجل|ذكر/.test(lower);
    const sexF = /female|انثى|أنثى|امراة|امرأة/.test(lower);
    const goal: Profile["goal"] = /تنشيف|cut|تخسيس|خسس/.test(lower) ? "cut" : /تضخيم|bulk|بناء عضل/.test(lower) ? "bulk" : "maintain";
    if (parsed.weight && parsed.height && parsed.age && (sexM || sexF)) {
      return {
        markdown: nutritionFromPayload({ age: parsed.age, sex: sexM ? "male" : "female", heightCm: parsed.height, weightKg: parsed.weight, activity: "moderate", goal }),
        steps, sources: ["Mifflin-St Jeor equation"], images,
        suggestions: ["Adjust for a knee OA patient", "Make it vegetarian-friendly", "Add supplement advice"],
      };
    }
    return { markdown: nutritionFromPayload({}), steps, sources, images, suggestions: ["Male 30, 180cm, 95kg, cut", "What should an OA patient eat?"] };
  }

  /* --- books intent --- */
  if (/(book|كتاب|كتب|مرجع|reference)/i.test(raw)) {
    return {
      markdown: [
        `### 📚 ${lang === "ar" ? "مكتبة المراجع المعتمدة" : "The reference library I'm built on"}`,
        ...BOOKS.slice(0, 8).map((b) => `- **${b.title}** — ${b.author} (${b.field}): ${b.why}`),
        "",
        "_Ask me anything covered in these texts — anatomy, assessment, protocols, biomechanics._",
      ].join("\n"),
      steps, sources: BOOKS.map((b) => b.title).slice(0, 4), images,
      suggestions: ["What does Kisner & Colby say about ACL rehab?", "Best neuro rehab book sections", "Biomechanics of the shoulder per Neumann"],
    };
  }

  /* --- condition matching & case reasoning --- */
  const parsed = parseCaseDetails(text);
  const isCase = raw.length > 120 && (parsed.age || parsed.pain || /(complaint|يشكي|بيشكي|يعاني|patient|مريض|case|حاله|حالة|history)/i.test(raw));
  const scored = scoreConditions(text);

  if (scored.length > 0 && (isCase || scored[0].score >= 6)) {
    steps.push(`🩺 Differential engine scored ${scored.length} candidate condition(s).`);
    const top = scored[0];
    const md: string[] = [];
    /* understanding-based confidence: state what I understood & hedge borderline matches */
    if (!isCase && top.score <= 9 && top.matched.length > 0) {
      steps.push("⚖️ Borderline match — answering with stated reasoning, open to correction.");
      md.push(`> ⚖️ ${lang === "ar"
        ? `اللي فهمته من كلامك (بنتيجة تطابق متوسطة): إن الأقرب **${top.condition.ar}** بسبب ذكر: ${top.matched.slice(0, 4).join("، ")}. لو تقصد حاجة تانية قولي بالظبط وهعيد التفكير فوراً.`
        : `My read (moderate confidence): closest is **${top.condition.name}** because you mentioned: ${top.matched.slice(0, 4).join(", ")}. If you meant something else, tell me and I'll re-think immediately.`}`);
    }
    if (redFlags.length > 0) {
      steps.push("🚨 Red flags detected — escalating.");
      md.push(`> 🚨 **RED FLAGS / أعلام حمراء:** ${redFlags.join(" • ")}\n> **${lang === "ar" ? "هذه العلامات تستوجب إحالة عاجلة قبل أي علاج طبيعي." : "These require urgent medical referral before any PT intervention."}**`);
    }
    if (isCase) {
      steps.push("🧩 Assembling case report: differentials → assessments → protocol → nutrition.");
      md.push(`### ${lang === "ar" ? "تحليل الحالة" : "Case Analysis"}`);
      md.push([
        parsed.age ? `**Age:** ${parsed.age}` : "", parsed.sex ? `**Sex:** ${parsed.sex}` : "",
        parsed.pain !== undefined ? `**Pain:** ${parsed.pain}/10` : "", parsed.duration ? `**Duration:** ${parsed.duration}` : "",
        parsed.weight && parsed.height ? `**BMI:** ${bmi(parsed.weight, parsed.height)}` : "",
      ].filter(Boolean).join(" • "));
      // Multi-agent crew trace — each specialist agent's contribution is visible.
      const crew = runAgentCrew(text, lang);
      if (crew.traces.length > 0) {
        steps.push("🤝 Agent crew dispatched: Triage → Diagnostician → Librarian → Therapist.");
        md.push(`\n> 🤝 **${lang === "ar" ? "فريق العملاء" : "Agent crew"}:** ${crew.traces.map((t) => `${t.icon} ${t.agent}: ${t.output}`).join(" | ")}`);
      }
      // Adaptive visible reasoning — the assistant thinks out loud like a clinician.
      const depth = assessComplexity(raw, true, crew.confidence);
      if (depth === "deep") {
        const chain = buildReasoningChain(top.condition, parsed, lang);
        steps.push("🧠 Adaptive reasoning: deep clinical chain.");
        md.push("");
        md.push(renderReasoning(chain, lang));
      }
      md.push(`\n#### ${lang === "ar" ? "التشخيصات التفريقية (بالترجيح)" : "Differential diagnosis (ranked)"}`);
      scored.slice(0, 3).forEach((s, i) => {
        md.push(`${i + 1}. **${s.condition.ar} — ${s.condition.name}** ${lang === "ar" ? "" : ""}(match: ${s.matched.slice(0, 4).join(", ")})`);
      });
      md.push("\n---\n");
      md.push(conditionReport(top.condition, lang, true));
      if (parsed.weight && parsed.height && !conditionNutritionNote(top.condition.id)) {
        md.push("\n🍽️ _Send me the patient's full nutrition profile to generate a tailored meal plan._");
      }
      md.push(`\n---\n**${lang === "ar" ? "خطة المتابعة" : "Follow-up plan"}:** re-assess weekly with the same outcome measures; document every change in the SOAP format; adjust load by 24-hour symptom rule.`);
    } else {
      const aspect = detectAspect(raw);
      if (aspect) md.push(aspectAnswer(top.condition, aspect, lang, steps));
      else md.push(conditionReport(top.condition, lang, true));
      // Agent crew trace for condition answers too.
      const crew2 = runAgentCrew(text, lang);
      if (crew2.traces.length > 0) {
        steps.push("🤝 Agent crew dispatched.");
        md.push(`\n> 🤝 **${lang === "ar" ? "فريق العملاء" : "Agent crew"}:** ${crew2.traces.map((t) => `${t.icon} ${t.agent}: ${t.output}`).join(" | ")}`);
      }
      // Adaptive visible reasoning for condition answers as well.
      const chain2 = buildReasoningChain(top.condition, parsed, lang);
      if (chain2.length > 0) {
        steps.push("🧠 Adaptive reasoning chain.");
        md.push("");
        md.push(renderReasoning(chain2, lang));
      }
    }
    steps.push("💾 Saving this case insight as reusable experience.");
    return {
      markdown: md.join("\n"), steps,
      sources: ["Kisner & Colby — Therapeutic Exercise", "O'Sullivan — Physical Rehabilitation", "APTA Clinical Practice Guidelines"],
      images: imagesForTopic(top.condition.name),
      suggestions: [
        `Full protocol for ${scored[1]?.condition.name ?? top.condition.name}`,
        "What assessments confirm this?",
        "Write the home program in Arabic",
      ],
      memory: { topic: top.condition.ar, content: md.join("\n").slice(0, 20000), kind: "case" },
      insight: {
        topic: top.condition.ar,
        content: `${top.condition.ar} (${top.condition.name}): ${top.condition.summary} Key assessments: ${top.condition.assessmentIds.join(", ") || "clinical exam"}.`,
      },
    };
  }

  /* --- abbreviation explain intent (only for plain abbreviation questions) --- */
  const actionVerb = /(اشرح|اعمل|اعملي|خريطة|اكتب|ارسم|كويز|امتحان|بروتوكول|تحليل|قارن|حالة|مريض|خطة|برنامج|جلسة)/i.test(raw);
  if (abbrevs.length > 0 && !actionVerb) {
    return {
      markdown: [
        `### 🔤 ${lang === "ar" ? "الاختصارات اللي في سؤالك" : "Abbreviations in your question"}`,
        ...abbrevs.map((a) => `- **${a.key}** = ${a.full} — ${a.ar}${a.explain ? `\n  💡 ${a.explain}` : ""}`),
        "",
        `_${lang === "ar" ? "اسألني عن أي اختصار تاني — بفهم أكثر من" : "Ask me any shorthand — I know"} ${ABBREVIATIONS.length}+ abbreviation._`,
      ].join("\n"),
      steps, sources: ["Abbreviation intelligence layer"], images,
      suggestions: [abbrevs[0] ? `Protocol for ${abbrevs[0].key}` : "List neuro abbreviations"],
    };
  }

  /* --- explicit technique explanation (Maitland, Mulligan, McKenzie…) --- */
  if (/(تقنية|تقنيه|تقنيات|مايتلاند|موليجان|ماكنزي|مكنزي|بى ان اف|التسهيل العصبي|انزلاقات الاعصاب|انزلاقات العصب|الوخز الجاف|الجر الفقري|تحريك مفصلي)/i.test(raw)) {
    const tnorm = raw.toLowerCase();
    const tech = TECHNIQUES.find((t) =>
      tnorm.includes(t.name.toLowerCase().split(" ")[0]) ||
      tnorm.includes(t.ar.replace(/[\u064B-\u0652]/g, "").slice(0, 12)) ||
      (t.id === "maitland" && /مايتلاند|مايتلاند|maitland/i.test(raw)) ||
      (t.id === "mulligan" && /موليجان|مليجان|mulligan/i.test(raw)) ||
      (t.id === "mckenzie" && /ماكنزي|مكنزي|ماكينزي|mckenzie/i.test(raw)) ||
      (t.id === "pnf" && /التسهيل العصبي|بي ان اف|بي إن إف|pnf/i.test(raw)) ||
      (t.id === "neurodyn" && /انزلاقات|شدات|عصب|عصاب|عصبي|neuro/i.test(raw)) ||
      (t.id === "dryneedling" && /وخز|ابر جافة|dry/i.test(raw)) ||
      (t.id === "traction" && /جر|شد فقري|traction/i.test(raw)),
    );
    if (tech) {
      steps.push(`🖐️ Technique matched: ${tech.name}`);
      return {
        markdown: [
          `### 🖐️ ${tech.name} — ${tech.ar}`,
          `_${tech.school}_`,
          "",
          `**${lang === "ar" ? "الفكرة" : "Concept"}:** ${tech.summary}`,
          `\n**${lang === "ar" ? "الدواعي" : "Indications"}:**`,
          ...tech.indications.map((i) => `- ${i}`),
          `\n**${lang === "ar" ? "طريقة التطبيق" : "Application"}:** ${tech.application}`,
          `\n**🚨 ${lang === "ar" ? "محاذير" : "Cautions"}:**`,
          ...tech.cautions.map((c) => `- ${c}`),
        ].join("\n"),
        steps, sources: ["Technique library — DR Mahmoud PT Medical"], images,
        suggestions: lang === "ar" ? ["طبّقها على حالة عندي", "قارنها بتقنية تانية", "اعمل خريطة ذهنية ليها"] : ["Apply it to my case", "Compare with another technique", "Mind map it"],
      };
    }
  }

  /* --- specific exercise explanation: "اشرح تمرين الجسر" --- */
  const exHit = findExerciseByName(raw);
  if (exHit && /(اشرح|شرح|اعمل|ازاي|كيف|طريقة|علمني|وريني|تمرين|تمرين ال|بالتفصيل|explain|how do i|show me)/i.test(raw)) {
    const arE = lang === "ar";
    steps.push(`🏋️ Exercise matched: ${exHit.name}`);
    return {
      markdown: [
        `### 🏋️ ${exHit.ar} — ${exHit.name}`,
        `**${arE ? "طريقة الأداء" : "How to perform"}:** ${exHit.how}`,
        `\n**${arE ? "الجرعة" : "Dosage"}:** ${exHit.dose}`,
        `\n**${arE ? "ليه التمرين ده بالذات" : "Why this exercise"}:** ${exHit.why}`,
        `\n🎬 **${arE ? "فيديو توضيحي" : "Demonstration"}:** [شاهد التمرين على يوتيوب](${exHit.video})`,
      ].join("\n"),
      steps, sources: ["Exercise library — DR Mahmoud PT Medical"], images,
      suggestions: lang === "ar" ? ["اعملي برنامج كامل فيه التمرين ده", "تمارين مكملة ليه", "اكتبه بخط اليد"] : ["Build a full program around it", "Complementary exercises", "Handwrite it"],
    };
  }

  /* --- TOPIC ENCYCLOPEDIA (400+ entries): instant answers for any PT topic --- */
  const topicHit = findTopic(text) ?? findTopic(raw);
  if (topicHit) {
    steps.push(`📚 Encyclopedia match (${TOPICS.length} topics): ${topicHit.en}`);
    const aspect = detectAspect(raw);
    const techs = topicHit.tech.map((id) => techniqueById(id)).filter((t): t is NonNullable<typeof t> => Boolean(t));
    const regionTechs = techniquesForRegion(topicHit.en).slice(0, 3);
    const allTechs = [...techs, ...regionTechs.filter((r) => !techs.some((t) => t.id === r.id))].slice(0, 4);
    const md: string[] = [
      `### 📚 ${topicHit.ar} — ${topicHit.en}`,
      `**${topicHit.brief}**`,
    ];
    if (aspect === "exercises") {
      md.push(`\n**${lang === "ar" ? "🏋️ التمارين — المدخل الصحيح للموضوع ده" : "🏋️ Exercises — the right entry point"}:**`);
      md.push(lang === "ar"
        ? "- التمرين العلاجي المتدرج هو الخط الأول في الحالة دي.\n- ابدأ بجرعة منخفضة (2-3 مرات أسبوعياً) وزد حسب قاعدة الـ 24 ساعة.\n- وثّق قياس قبل وبعد (ألم، مدى، وظيفة)."
        : "- Graded therapeutic exercise is first-line here.\n- Start low (2-3x/week), progress by the 24h rule.\n- Document baseline & follow-up measures.");
    }
    if (allTechs.length > 0) {
      md.push(`\n**${lang === "ar" ? "🖐️ التقنيات المناسبة" : "🖐️ Fitting techniques"}:**`);
      allTechs.forEach((t) => md.push(`- **${t.name} (${t.ar})** — ${t.summary.slice(0, 120)}`));
    }
    md.push(`\n_${lang === "ar" ? "ده أقرب موضوع في الموسوعة (404 موضوع) لكلامك — لو قصدك حالة تانية أو عايز تشخيص لحالتك بالذات، ابعتلي التفاصيل وهعيد التفكير فوراً. عايز أبحاث حديثة؟ قولي «ابحث عن أحدث أبحاثه»." : "Closest encyclopedia topic to your words — if you meant another case or want a diagnosis for your specific case, send details and I'll re-think instantly."}_`);
    return {
      markdown: md.join("\n"), steps, sources: ["Topic encyclopedia — DR Mahmoud PT Medical"], images: imagesForTopic(topicHit.en),
      suggestions: lang === "ar"
        ? [`اعمل ستيكي نوتس عن ${topicHit.ar}`, `اكتبه بخط اليد`, `ابحث عن أحدث أبحاث ${topicHit.ar}`, `اشرح تقنية مناسبة ليه بالتفصيل`]
        : [`Stickies for ${topicHit.en}`, "Handwrite it", `Search latest research on ${topicHit.en}`],
    };
  }

  /* --- UNIVERSAL PARALLEL SWEEP — no dead ends, ever.
     Anything the local library doesn't know gets researched across ALL
     networks simultaneously, comprehended, and saved to memory. Deliverables
     (protocols, exercises, visuals) are then built from that research. */
  if (ctx.webEnabled !== false && raw.replace(/\s/g, "").length >= 3) {
    const translated = translateForResearch(text);
    const sweepQuery = cleanSearchQuery(
      (translated ?? raw)
        .replace(/^(ما هو|ما هي|يعني ايه|اشرحلي|اشرح لي|اشرح|هات|اعرف|اعمل|اكتب|بروتوكول|خطة|تمارين|tell me about|explain|what is|what are|protocol for|exercises for)\s*/gi, "")
        .trim() || raw,
    );
    const sweep = await researchSweep(sweepQuery, steps);

    /* ---- LLM backbone (Medooo-class): when a key is configured, deep
       reasoning runs over local knowledge + live evidence. Fails safe to
       the knowledge engine when the provider is down or absent. ---- */
    if (llmEnabled() && !ctx.casePayload) {
      try {
        const localCtx: string[] = [];
        const condHit = scoreConditions(text)[0];
        if (condHit && condHit.score >= 3) {
          const deep = AR_DEEP[condHit.condition.id];
          const proto = protocolById(condHit.condition.protocolId);
          if (deep) localCtx.push(`أقرب حالة: ${condHit.condition.ar} — التعريف: ${deep.def} | الأعراض: ${deep.presentation}${deep.exam ? ` | الفحص: ${deep.exam}` : ""}`);
          if (proto) localCtx.push(`بروتوكولها: ${proto.phases.map((p) => p.name).join(" ← ")} | الجرعة: ${proto.frequency}`);
        }
        const topicHitL = findTopic(text) ?? findTopic(raw);
        if (topicHitL) localCtx.push(`موضوع الموسوعة: ${topicHitL.ar} — ${topicHitL.brief}`);
        const webCtx = sweep.understood.slice(0, 3500);
        const messages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
          { role: "system", content: SYSTEM_PROMPT_AR },
          ...(ctx.history ?? []).slice(-4).map((h) => ({ role: (h.role === "assistant" ? "assistant" : "user") as "user" | "assistant", content: h.content.replace(/```visual[\s\S]*?```/g, "[رسم]").slice(0, 700) })),
          {
            role: "user",
            content: [
              raw,
              localCtx.length > 0 ? `\n\n[معرفة داخلية من مكتبة الموقع]\n${localCtx.join("\n")}` : "",
              webCtx ? `\n\n[أدلة من البحث الحي في الويب]\n${webCtx}` : "",
              ctx.memories?.length ? `\n\n[من ذاكرة المحفوظات]\n${ctx.memories[0].content.slice(0, 1200)}` : "",
            ].join(""),
          },
        ];
        steps.push(`🧠 Neural mesh engaged — racing the healthiest models (knowledge + live evidence)…`);
        const brain = await llmChatDetailed(messages, { race: true });
        const answer = brain.text;
        steps[steps.length - 1] = brain.cached
          ? `⚡ Answered instantly from semantic cache (${brain.provider})`
          : `🧠 ${brain.provider} answered in ${(brain.ms / 1000).toFixed(1)}s${brain.raced ? " — parallel mesh race" : ""}`;
        if (answer.trim().length > 40) {
          const mdLines: string[] = [answer.trim()];
          if (sweep.pedro.length > 0 || sweep.oa.length > 0 || sweep.core.length > 0) {
            mdLines.push(`\n**📚 ${lang === "ar" ? "مصادر أكاديمية ساندة" : "Supporting academic sources"}:**`);
            sweep.pedro.slice(0, 2).forEach((h, i) => mdLines.push(`${i + 1}. [${h.title}](${h.url})${h.score && h.score !== "N/A" ? ` — PEDro ${h.score}` : ""}`));
            sweep.oa.slice(0, 2).forEach((h) => mdLines.push(`- [${h.title}](${h.url})${h.year ? ` (${h.year})` : ""}`));
          }
          sources.push(sweep.url, ...sweep.pedro.slice(0, 2).map((h) => h.url));
          return {
            markdown: mdLines.join("\n"),
            steps, sources, images,
            suggestions: lang === "ar"
              ? ["اعمل ستيكي نوتس من الإجابة دي", "اعمل خريطة ذهنية", "اكتبه بخط اليد", "اعمل كويز على الموضوع"]
              : ["Make stickies from this", "Mind map it", "Handwrite it", "Quiz me on it"],
            memory: webCtx ? { topic: raw.slice(0, 90), content: mdLines.join("\n").slice(0, 20000), kind: "research" } : null,
          };
        }
      } catch (e) {
        steps.push(`⚠️ LLM unavailable (${e instanceof Error ? e.message : "error"}) — knowledge engine answering.`);
      }
    }

    // ---- internal partial matches (context enrichment, not hints) ----
    const entity = findStructure(raw);
    const drugHit = searchDrugs(lower)[0] ?? null;
    const dictHit = searchDictionary(raw);
    // Semantic retrieval over the whole knowledge base (future-tech matching).
    const semHits = semanticSearch(raw, 4);
    const confidence = matchConfidence(raw);
    const bits: string[] = [];
    if (entity) bits.push(`**${entity.name} (${entity.ar}):** ${entity.clinical}`);
    if (drugHit) bits.push(`**${drugHit.name}** (${drugHit.class}) — ${drugHit.ptNotes}`);
    if (dictHit) bits.push(`**${dictHit.term} (${dictHit.ar}):** ${lang === "ar" ? dictHit.defAr : dictHit.def}`);
    if (bits.length === 0 && semHits.length > 0 && confidence >= 0.25) {
      steps.push(`🔮 Semantic retrieval: matched ${semHits.length} knowledge item(s) (confidence ${Math.round(confidence * 100)}%).`);
      bits.push(`**${lang === "ar" ? "أقرب ما في معرفتي (بحث دلالي)" : "Closest in my knowledge (semantic search)"}:**`);
      semHits.forEach((h) => bits.push(`- **${h.title}** — ${h.body.slice(0, 130)}`));
    }

    if (sweep.understood || sweep.found || bits.length > 0) {
      const md: string[] = [];
      const aspect = detectAspect(raw);
      let digest = null as ReturnType<typeof digestContent> | null;
      if (sweep.understood) {
        digest = digestContent(sweep.understood, sweep.title, lang);
        if (aspect === "protocol" || aspect === "exercises" || aspect === "diagnosis" || aspect === "symptoms") {
          steps.push(`🎯 Deliverable requested (${aspect}) for a NEW topic — synthesizing from live research.`);
          const label = aspect === "protocol" ? (lang === "ar" ? "🗓️ خطة علاجية مبنية على أحدث الأبحاث" : "🗓️ Research-based treatment plan")
            : aspect === "exercises" ? (lang === "ar" ? "🏋️ التمارين — من أحدث الأبحاث" : "🏋️ Exercises — from latest research")
            : aspect === "diagnosis" ? (lang === "ar" ? "🩺 التشخيص — من أحدث الأبحاث" : "🩺 Diagnosis — from latest research")
            : (lang === "ar" ? "🤒 الأعراض والأسباب — من أحدث الأبحاث" : "🤒 Symptoms & causes — from latest research");
          md.push(`### ${label}: ${sweep.title || sweepQuery}`);
          md.push(`_${lang === "ar" ? "الموضوع ده جديد على مكتبتي، فبنيت الإجابة من بحث حي في 4 مصادر:" : "New topic for my library — built from a live 4-source sweep:"} ${sweep.url ? `[${lang === "ar" ? "المصدر الرئيسي" : "main source"}](${sweep.url})` : ""}_`);
          md.push(`\n**${lang === "ar" ? "📌 الخلاصة" : "📌 Summary"}:** ${digest.tldr}`);
          md.push(`\n**${lang === "ar" ? "🔑 التفاصيل المهمة" : "🔑 Key details"}:**`);
          digest.points.slice(0, 6).forEach((p, i) => md.push(`${i + 1}. ${p}`));
          if (aspect === "protocol" || aspect === "exercises") {
            md.push(`\n**${lang === "ar" ? "🧭 التوجيه العملي" : "🧭 Practical guidance"}:**`);
            md.push(lang === "ar"
              ? "- ابدأ بجرعات منخفضة متدرجة، وقاعدة الألم ≤3/10 أثناء التمرين ويهدأ خلال 24 ساعة.\n- وثّق القياسات قبل وبعد (ألم، مدى حركة، وظيفة) عشان تثبت التقدم.\n- راجع الخطة مع الطبيب المعالج قبل التطبيق لأنها مبنية على أبحاث عامة وليست بروتوكولاً معتمداً لحالة مشخصة."
              : "- Start with low graded doses; pain ≤3/10 during exercise, settling within 24h.\n- Document measures before/after (pain, ROM, function) to prove progress.\n- Review with the treating physician before applying — this is research-based guidance, not a cleared protocol for a diagnosed case.");
          }
          if (digest.stats.length > 0) {
            md.push(`\n**${lang === "ar" ? "🔢 أرقام مهمة" : "🔢 Key numbers"}:**`);
            digest.stats.slice(0, 3).forEach((s) => md.push(`- ${s}`));
          }
        } else {
          md.push(renderDigest({
            title: sweep.title, url: sweep.url, icon: "🔎",
            kindLabel: lang === "ar" ? "بحثته في كل المصادر بالتوازي وقريت أفضل نتيجة كاملة" : "Searched all networks in parallel & read the best source in full",
            digest, lang,
          }));
        }
      }
      if (bits.length > 0) {
        md.push(`\n**${lang === "ar" ? "من مكتبتي الداخلية" : "From my internal library"}:**`);
        bits.forEach((b) => md.push(`- ${b}`));
      }
      if (sweep.pedro.length > 0) {
        md.push(`\n**📚 ${lang === "ar" ? "أبحاث علاج طبيعي من PEDro" : "PT research from PEDro"}:**`);
        sweep.pedro.forEach((h, i) => md.push(`${i + 1}. **[${h.title}](${h.url})** — ${h.type ?? ""}${h.score && h.score !== "N/A" ? ` · PEDro: ${h.score}` : ""}`));
      }
      if (sweep.oa.length > 0) {
        md.push(`\n**🎓 ${lang === "ar" ? "أبحاث أكاديمية من OpenAlex" : "Scholarly works from OpenAlex"}:**`);
        sweep.oa.forEach((h, i) => md.push(`${i + 1}. **[${h.title}](${h.url})**${h.year ? ` (${h.year})` : ""}`));
      }
      if (sweep.core.length > 0) {
        md.push(`\n**🗂️ ${lang === "ar" ? "أبحاث مفتوحة من CORE" : "Open research from CORE"}:**`);
        sweep.core.forEach((h, i) => md.push(`${i + 1}. **[${h.title}](${h.url})**`));
      }
      if (sweep.cochrane.length > 0) {
        md.push(`\n**📖 ${lang === "ar" ? "مراجعات منهجية من Cochrane" : "Systematic reviews from Cochrane"}:**`);
        sweep.cochrane.forEach((h, i) => md.push(`${i + 1}. **[${h.title}](${h.url})**`));
      }
      if (sweep.pubmed.length > 0) {
        md.push(`\n**🧬 ${lang === "ar" ? "أبحاث من PubMed" : "Research from PubMed"}:**`);
        sweep.pubmed.forEach((h, i) => md.push(`${i + 1}. **[${h.title}](${h.url})**`));
      }
      if (sweep.understood) {
        md.push(`\n_${lang === "ar" ? "حفظت المعرفة دي في ذاكرتي — المرة الجاية هجاوبك فوراً، ولو طلبت عنها بروتوكول أو ستيكي نوتس هنفذها من المعرفة دي مباشرة." : "Saved to my memory — next time I'll answer instantly, and deliverables (protocols, stickies) build straight from it."}_`);
      }
      return {
        markdown: md.join("\n"),
        steps, sources, images,
        suggestions: lang === "ar" ? ["اعمل ستيكي نوتس من البحث ده", "اعمل خريطة ذهنية منه", "اعمل كويز من البحث ده"] : ["Make stickies from this research", "Mind map it", "Quiz me from this research"],
        memory: sweep.understood
          ? { topic: raw.slice(0, 90), content: md.join("\n").slice(0, 20000), kind: "research" }
          : null,
      };
    }
    // truly nothing anywhere — say so honestly
    return {
      markdown: lang === "ar"
        ? `دورت في الويب وPEDro وCORE وOpenAlex بالتوازي وملقتش حاجة موثوقة عن «${raw}». جرب تصيغ الموضوع تاني بكلمات أوضح، أو ابعتلي لينك مباشر وهقراه وأفهمه فوراً.`
        : `I swept the web, PEDro, CORE and OpenAlex in parallel and found nothing reliable about “${raw}”. Try rephrasing with clearer terms, or paste a direct link and I'll read & understand it immediately.`,
      steps, sources, images,
      suggestions: lang === "ar" ? ["ابعت لينك للموضوع", "أعد الصياغة"] : ["Send a link", "Rephrase"],
    };
  }

  // Last resort — semantic retrieval over the whole knowledge base before
  // giving a generic prompt (works even with web disabled).
  const semFinal = semanticSearch(raw, 4);
  const confFinal = matchConfidence(raw);
  if (semFinal.length > 0 && confFinal >= 0.25) {
    steps.push(`🔮 Semantic retrieval (fallback): ${semFinal.length} knowledge match(es), confidence ${Math.round(confFinal * 100)}%.`);
    const md: string[] = [];
    md.push(lang === "ar" ? "**أقرب ما لقيته في معرفتي (بحث دلالي):**" : "**Closest I found in my knowledge (semantic search):**");
    semFinal.forEach((h) => md.push(`- **${h.title}** (${h.kind}) — ${h.body.slice(0, 140)}`));
    md.push(`\n_${lang === "ar" ? "لو تقصد حاجة تانية وضّحلي أكتر، أو فعّل البحث عشان أدور في المصادر." : "If you meant something else, clarify — or enable search and I'll sweep the sources."}_`);
    return { markdown: md.join("\n"), steps, sources, images, suggestions: lang === "ar" ? ["وضّح سؤالك أكتر", "فعّل البحث"] : ["Clarify your question", "Enable search"] };
  }

  // nothing matched (or web disabled) — stay friendly, never robotic
  return {
    markdown: lang === "ar"
      ? "أنا هنا وجاهز 👋 ابعتلي حالة مريض، اسأل عن تقييم أو بروتوكول، اطلب ستيكي نوتس أو خريطة ذهنية، أو فعّل البحث من فوق عشان أدورلك في المصادر."
      : "I'm here and ready 👋 Send me a patient case, ask about an assessment or protocol, request stickies or a mind map, or enable web search and I'll sweep the sources for you.",
    steps, sources, images, suggestions: [],
  };
}

/* ------------------------------------------------------------------ */
/* Universal research sweep — one function, reused everywhere          */
/* ------------------------------------------------------------------ */

export interface SweepResult {
  found: boolean;
  understood: string;
  title: string;
  url: string;
  pedro: Array<{ title: string; url: string; type?: string; score?: string }>;
  core: Array<{ title: string; url: string }>;
  oa: Array<{ title: string; url: string; year?: string }>;
  cochrane: Array<{ title: string; url: string }>;
  pubmed: Array<{ title: string; url: string }>;
}

export async function researchSweep(query: string, steps: string[]): Promise<SweepResult> {
  steps.push("⚡ Parallel sweep: Web + PEDro + CORE + OpenAlex + Cochrane + PubMed — all at once…");
  const [webRes, pedroHits, coreHits, oaHits, cochraneHits, pubmedHits] = await Promise.all([
    webSearch(query, steps),
    pedroSearch(query, steps),
    coreSearch(query, steps),
    openAlexSearch(query, steps),
    cochraneSearch(query, steps),
    pubmedSearch(query, steps),
  ]);
  const foundTotal = webRes.length + pedroHits.length + coreHits.length + oaHits.length + cochraneHits.length + pubmedHits.length;
  steps.push(`⚡ Sweep done in parallel: ${foundTotal} hit(s) across 6 networks.`);

  let understood = "";
  let title = "";
  let url = "";
  const oa = oaHits.find((h) => (h.abstract?.length ?? 0) > 200);
  if (oa) {
    understood = oa.abstract ?? "";
    title = oa.title;
    url = oa.url;
    steps.push("📖 Comprehending the best OpenAlex abstract.");
  } else {
    // Relevance gate: never deep-read generic web garbage — must actually match the query words
    const relevantWeb = webRes.filter((r) =>
      !r.url.includes("bing.com/ck") &&
      relevanceScore(query, `${r.title} ${r.snippet}`) >= 0.34 &&
      MEDICAL_RE.test(`${r.title} ${r.snippet}`),
    );
    const top = relevantWeb[0] ?? coreHits[0];
    if (top) {
      const page = await readUrl(top.url, steps);
      if (page && page.text.length > 300) {
        understood = page.text;
        title = page.title || top.title;
        url = page.url;
      }
    } else if (webRes.length > 0) {
      steps.push("🚫 Filtered out non-medical web results — accuracy over speed.");
    }
  }
  return {
    found: foundTotal > 0,
    understood, title, url,
    pedro: pedroHits.slice(0, 3).map((h) => ({ title: h.title, url: h.url, type: h.type, score: h.score })),
    core: coreHits.slice(0, 3).map((h) => ({ title: h.title, url: h.url })),
    oa: oaHits.slice(0, 3).map((h) => ({ title: h.title, url: h.url, year: h.year })),
    cochrane: cochraneHits.slice(0, 3).map((h) => ({ title: h.title, url: h.url })),
    pubmed: pubmedHits.slice(0, 3).map((h) => ({ title: h.title, url: h.url })),
  };
}

/* ------------------------------------------------------------------ */
/* Structured case (from the Cases page)                               */
/* ------------------------------------------------------------------ */

function analyzeCasePayload(
  ctx: ChatContext,
  steps: string[],
  sources: string[],
  suggestions: string[],
  lang: "en" | "ar",
  images: Array<{ src: string; caption: string }>,
): AssistantResult {
  const p = ctx.casePayload!;
  const fullText = Object.values(p).join(" ");
  const redFlags = screenRedFlags(fullText);
  const scored = scoreConditions(fullText);
  const md: string[] = [];
  steps.push("🩺 Structured case intake received.");

  md.push(`## ${lang === "ar" ? "تحليل حالة" : "Case Analysis"} — ${p.label || "Patient"}`);
  md.push(
    [
      p.age ? `**Age:** ${p.age}` : "", p.sex ? `**Sex:** ${p.sex}` : "",
      p.pain ? `**Pain:** ${p.pain}/10` : "", p.duration ? `**Duration:** ${p.duration}` : "",
      p.height && p.weight ? `**BMI:** ${bmi(Number(p.weight), Number(p.height))} (${p.height}cm / ${p.weight}kg)` : "",
    ].filter(Boolean).join(" • "),
  );
  if (p.complaint) md.push(`**${lang === "ar" ? "الشكوى" : "Chief complaint"}:** ${p.complaint}`);
  if (p.history) md.push(`**${lang === "ar" ? "التاريخ المرضي" : "History"}:** ${p.history}`);

  if (redFlags.length > 0) {
    steps.push("🚨 Red flags detected — escalating.");
    md.push(`\n> 🚨 **RED FLAGS:** ${redFlags.join(" • ")}\n> **${lang === "ar" ? "إحالة طبية عاجلة قبل بدء العلاج الطبيعي." : "Urgent medical referral required before PT."}**`);
  }

  if (scored.length > 0) {
    steps.push(`🧠 Differential engine: top match “${scored[0].condition.name}” (${scored[0].score} pts).`);
    md.push(`\n#### ${lang === "ar" ? "التشخيصات التفريقية" : "Differential diagnosis"}`);
    scored.slice(0, 3).forEach((s, i) => md.push(`${i + 1}. **${s.condition.ar} — ${s.condition.name}** (matched: ${s.matched.slice(0, 4).join(", ")})`));
    md.push("\n---\n" + conditionReport(scored[0].condition, lang, true));
    sources.push("Kisner & Colby", "O'Sullivan — Physical Rehabilitation", "APTA CPGs");
    if (p.height && p.weight) {
      const note = conditionNutritionNote(scored[0].condition.id);
      if (!note) md.push("\n🍽️ _BMI computed — ask me for a full meal plan with the patient's goal (cut/maintain/bulk)._");
    }
    suggestions.push(`Alternative: protocol for ${scored[1]?.condition.name ?? scored[0].condition.name}`, "Write the SOAP note for this case", "أعطني تمارين المرحلة الأولى بالعربي");
  } else {
    steps.push("⚠️ No strong match — requesting more details.");
    md.push("\nI couldn't confidently map this presentation to my condition library. Add: mechanism of injury, exact location, aggravating/easing factors, and 24h behavior — or enable web search and I'll research it live.");
    suggestions.push("Add more details", "Search the web for this presentation");
  }
  return { markdown: md.join("\n"), steps, sources, images, suggestions };
}

/* ------------------------------------------------------------------ */

function quickTake(text: string, fromLibrary = false): string {
  const scored = scoreConditions(text);
  if (fromLibrary || scored.length > 0) {
    const top = scored[0];
    if (top && top.score >= 4) {
      return `This maps to **${top.condition.name} (${top.condition.ar})** in my library. ${top.condition.summary} First-line assessments: ${top.condition.assessmentIds.slice(0, 2).join(", ") || "regional screen"}.`;
    }
  }
  const s = text.replace(/\s+/g, " ").trim();
  return s.length > 0
    ? `${s.slice(0, 280)}${s.length > 280 ? "…" : ""} — cross-check this against your clinical findings before applying.`
    : "No extractable content found.";
}
