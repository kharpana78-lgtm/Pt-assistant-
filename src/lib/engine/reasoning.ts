/**
 * ENGINE LAYER — adaptive visible-reasoning engine.
 * The single most "future" capability: the assistant thinks out loud like a
 * brilliant clinician, and the depth of thinking adapts to the complexity of
 * the question. Trivial → instant. Complex case → full clinical reasoning
 * chain. Pure logic, zero extra server weight.
 */

import type { Condition } from "@/lib/knowledge/conditions";
import { AR_DEEP } from "@/lib/knowledge/deep";
import { ASSESSMENTS } from "@/lib/knowledge/assessments";
import { snapshotFor } from "@/lib/knowledge/evidence";

export type ReasonDepth = "shallow" | "medium" | "deep";

/** Decide how hard to think based on the query shape. */
export function assessComplexity(query: string, hasCase: boolean, matchedConfidence: number): ReasonDepth {
  if (hasCase) return "deep";
  const wordCount = query.trim().split(/\s+/).length;
  if (wordCount <= 4) return "shallow";
  if (matchedConfidence > 0.6) return "medium";
  return wordCount > 12 ? "deep" : "medium";
}

/** Build a visible clinical-reasoning chain for a case. */
export function buildReasoningChain(
  cond: Condition,
  parsed: { age?: number; sex?: string; pain?: number; duration?: string },
  lang: "en" | "ar",
): string[] {
  const ar = lang === "ar";
  const deep = AR_DEEP[cond.id];
  const snap = snapshotFor(cond.id);
  const firstAssess = cond.assessmentIds
    .map((id) => ASSESSMENTS.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a))[0];

  const steps: string[] = [];

  // Step 1 — what I noticed
  const cues: string[] = [];
  if (parsed.age) cues.push(`${ar ? "العمر" : "age"} ${parsed.age}`);
  if (parsed.sex) cues.push(parsed.sex);
  if (parsed.pain !== undefined) cues.push(`${ar ? "ألم" : "pain"} ${parsed.pain}/10`);
  if (parsed.duration) cues.push(`${ar ? "المدة" : "duration"} ${parsed.duration}`);
  steps.push(
    ar
      ? `ببص على المعطيات: ${cues.length ? cues.join("، ") : "القصة الإكلينيكية"} — دي بتقولي إننا قدام **${cond.ar}**.`
      : `Reading the inputs: ${cues.length ? cues.join(", ") : "the clinical story"} — this points to **${cond.name}**.`,
  );

  // Step 2 — clinical interpretation
  if (deep) {
    steps.push(
      ar
        ? `بفسرها: ${deep.def.slice(0, 150)}`
        : `Interpreting: ${deep.def.slice(0, 150)}`,
    );
    if (deep.presentation) {
      steps.push(
        ar
          ? `عشان كده متوقع أشوف: ${deep.presentation.slice(0, 150)}`
          : `So I expect to find: ${deep.presentation.slice(0, 150)}`,
      );
    }
  }

  // Step 3 — what to confirm
  if (firstAssess) {
    steps.push(
      ar
        ? `لازم أتأكد بـ **${firstAssess.name}** — لو موجب (${firstAssess.positive.slice(0, 80)}) ده يثبّت التشخيص.`
        : `I must confirm with **${firstAssess.name}** — positive if ${firstAssess.positive.slice(0, 80)}.`,
    );
  }

  // Step 4 — red flags I'm ruling out
  if (cond.redFlags?.length) {
    steps.push(
      ar
        ? `بعمل حسابي للأعلام الحمراء: ${cond.redFlags[0].slice(0, 100)} — لو موجودة إحالة فورية قبل أي علاج.`
        : `Ruling out red flags: ${cond.redFlags[0].slice(0, 100)} — if present, urgent referral first.`,
    );
  }

  // Step 5 — evidence-informed conclusion
  if (snap) {
    steps.push(
      ar
        ? `وأخيراً بأستند لأحدث الأدلة (${snap.year}): ${snap.practice.slice(0, 150)}`
        : `Finally, grounding in latest evidence (${snap.year}): ${snap.practice.slice(0, 150)}`,
    );
  } else {
    steps.push(
      ar
        ? `الخلاصة: تقييم متسلسل ثم تحميل متدرج بقاعدة الـ 24 ساعة، مع إعادة تقييم أسبوعي.`
        : `Conclusion: sequential assessment then graded loading by the 24-hour rule, with weekly re-assessment.`,
    );
  }

  return steps;
}

/** Render the reasoning chain as a collapsible block. */
export function renderReasoning(steps: string[], lang: "en" | "ar"): string {
  const ar = lang === "ar";
  const L: string[] = [];
  L.push(`> 🧠 **${ar ? "سلسلة تفكيري" : "My reasoning chain"}:**`);
  steps.forEach((s, i) => L.push(`> ${i + 1}. ${s}`));
  return L.join("\n");
}
