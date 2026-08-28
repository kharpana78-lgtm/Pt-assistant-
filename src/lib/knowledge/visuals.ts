/**
 * ENGINE LAYER — visual creation brain (v2).
 * Every visual is built from REAL knowledge (deep clinical pictures,
 * protocols, assessments, latest evidence) — never empty placeholders.
 */

import { scoreConditions, type Condition } from "@/lib/knowledge/conditions";
import { protocolById } from "@/lib/knowledge/protocols";
import { ASSESSMENTS } from "@/lib/knowledge/assessments";
import { AR_DEEP } from "@/lib/knowledge/deep";
import { snapshotFor } from "@/lib/knowledge/evidence";
import { findStructure } from "@/lib/knowledge/anatomy";
import { findTopic, type Topic } from "@/lib/knowledge/topics";
import { techniqueById } from "@/lib/knowledge/techniques";

/* ---------- topic-encyclopedia based visuals ---------- */

export function stickiesFromTopic(t: Topic): VisualPayload {
  const techs = t.tech.map((id) => techniqueById(id)).filter(Boolean);
  const notes: VisualPayload["notes"] = [
    { title: "📌 التعريف", text: t.brief.slice(0, 140), color: STICKY_COLORS[0] },
    { title: "🖐️ التقنيات", text: techs.length ? techs.map((x) => x!.name).join("\n") : "التمرين العلاجي المتدرج", color: STICKY_COLORS[2] },
    { title: "🏋️ المدخل", text: "جرعة منخفضة متدرجة + قاعدة الـ 24 ساعة + توثيق القياسات", color: STICKY_COLORS[3] },
    { title: "🔍 ابحث أعمق", text: "اطلب من المساعد «أحدث أبحاث» هذا الموضوع لمسح المصادر الأربعة", color: STICKY_COLORS[5] },
  ];
  return { type: "stickies", title: `${t.ar}`, notes };
}

export function handwrittenFromTopic(t: Topic): VisualPayload {
  const techs = t.tech.map((id) => techniqueById(id)).filter(Boolean);
  const lines: string[] = [
    `✎ الموضوع: ${t.ar} (${t.en})`,
    `✎ التعريف: ${t.brief}`,
    `✎ التقنيات: ${techs.length ? techs.map((x) => x!.name).join(" + ") : "تمرين علاجي متدرج"}`,
    "✎ القاعدة: ابدأ منخفضاً وتدرج حسب استجابة 24 ساعة",
    "✎ المصدر: موسوعة الموقع (400+ موضوع)",
  ];
  return { type: "handwritten", title: t.ar, subtitle: t.en, lines };
}

export function mindmapFromTopic(t: Topic): VisualPayload {
  const techs = t.tech.map((id) => techniqueById(id)).filter(Boolean);
  return {
    type: "mindmap", title: t.ar, subtitle: t.en,
    branches: [
      { label: "التعريف", items: [t.brief.slice(0, 80)] },
      { label: "التقنيات", items: techs.length ? techs.slice(0, 3).map((x) => x!.name) : ["التمرين المتدرج"] },
      { label: "التصنيف", items: [t.cat] },
      { label: "الخطوة الجاية", items: ["اطلب أحدث الأبحاث أو البروتوكول"] },
    ],
  };
}

export function flowFromTopic(t: Topic): VisualPayload {
  return {
    type: "flow", title: `${t.ar} — خطة التعامل`, subtitle: t.en,
    steps: [
      { title: "التقييم", window: "أولاً", detail: t.brief.slice(0, 90) },
      { title: "التقنيات", window: "ثانياً", detail: t.tech.map((id) => techniqueById(id)?.name ?? id).join(" · ") || "تمرين متدرج" },
      { title: "التحميل", window: "ثالثاً", detail: "جرعة منخفضة متدرجة بقاعدة 24 ساعة" },
      { title: "المتابعة", window: "رابعاً", detail: "قياسات قبل وبعد وتحديث حسب الاستجابة" },
    ],
  };
}

export interface VisualPayload {
  type: "handwritten" | "mindmap" | "stickies" | "flow";
  title: string;
  subtitle?: string;
  lines?: string[]; // handwritten
  branches?: Array<{ label: string; items: string[] }>; // mindmap
  notes?: Array<{ title: string; text: string; color: string }>; // stickies
  steps?: Array<{ title: string; window: string; detail: string }>; // flow
}

const STICKY_COLORS = ["#fef3c7", "#fce7f3", "#dbeafe", "#dcfce7", "#fee2e2", "#ede9fe", "#ffedd5"];

function condFrom(text: string): Condition | null {
  const s = scoreConditions(text)[0];
  return s && s.score >= 3 ? s.condition : null;
}

/** Handwritten study note — dense, labeled, exam-worthy lines. */
export function buildHandwritten(text: string): VisualPayload | null {
  const cond = condFrom(text);
  const lines: string[] = [];
  if (cond) {
    const deep = AR_DEEP[cond.id];
    const proto = protocolById(cond.protocolId);
    const snap = snapshotFor(cond.id);
    const firstAssess = cond.assessmentIds.map((id) => ASSESSMENTS.find((a) => a.id === id)).filter(Boolean)[0];
    if (deep) lines.push(`✎ التعريف: ${deep.def.slice(0, 150)}`);
    if (deep) lines.push(`✎ المريض بيجي بـ: ${deep.presentation.slice(0, 150)}`);
    if (firstAssess) lines.push(`✎ أهم اختبار: ${firstAssess!.name} — موجب لما: ${firstAssess!.positive.slice(0, 120)}`);
    if (proto) lines.push(`✎ خطة العلاج: ${proto.phases.map((p) => p.nameAr || p.name).join(" ← ")}`);
    if (proto) lines.push(`✎ الجرعة: ${proto.frequency.slice(0, 110)}`);
    if (proto) lines.push(`✎ الواجب المنزلي: ${proto.homeProgram.slice(0, 2).join(" + ")}`);
    if (cond.redFlags?.[0]) lines.push(`✎ ⚠️ علم أحمر: ${cond.redFlags[0].slice(0, 130)}`);
    if (snap) lines.push(`✎ أحدث الأدلة (${snap.year}): ${snap.headline.slice(0, 130)}`);
    return { type: "handwritten", title: `${cond.name}`, subtitle: cond.ar, lines: lines.slice(0, 9) };
  }
  const st = findStructure(text);
  if (st) {
    if (st.attachments) lines.push(`✎ المنشأ والارتكاز: ${st.attachments.slice(0, 140)}`);
    if (st.innervation) lines.push(`✎ التغذية العصبية: ${st.innervation.slice(0, 120)}`);
    if (st.action) lines.push(`✎ الوظيفة: ${st.action.slice(0, 120)}`);
    lines.push(`✎ إكلينيكياً: ${st.clinical.slice(0, 150)}`);
    return { type: "handwritten", title: st.name, subtitle: st.ar, lines };
  }
  const tp = findTopic(text);
  if (tp) return handwrittenFromTopic(tp);
  return null; // nothing real to write — the engine will ask for a topic
}

/** Mind map — rich branches sourced from the full clinical picture. */
export function buildMindmap(text: string): VisualPayload | null {
  const cond = condFrom(text);
  if (cond) {
    const deep = AR_DEEP[cond.id];
    const proto = protocolById(cond.protocolId);
    const snap = snapshotFor(cond.id);
    const branches: VisualPayload["branches"] = [];
    if (deep) branches.push({ label: "الأعراض", items: [deep.presentation.slice(0, 85)] });
    branches.push({
      label: "التقييمات",
      items: cond.assessmentIds.slice(0, 3).map((id) => ASSESSMENTS.find((a) => a.id === id)?.name ?? id),
    });
    if (proto) branches.push({ label: "مراحل العلاج", items: proto.phases.map((p) => `${p.name}`).slice(0, 4) });
    if (cond.redFlags?.length) branches.push({ label: "أعلام حمراء", items: cond.redFlags.map((r) => r.slice(0, 60)).slice(0, 2) });
    if (proto?.homeProgram.length) branches.push({ label: "المنزل", items: proto.homeProgram.slice(0, 2) });
    if (snap) branches.push({ label: `أدلة ${snap.year}`, items: [snap.headline.slice(0, 75)] });
    return { type: "mindmap", title: cond.name, subtitle: cond.ar, branches };
  }
  const st = findStructure(text);
  if (st) {
    return {
      type: "mindmap", title: st.name, subtitle: st.ar,
      branches: [
        { label: "الارتكازات", items: st.attachments ? [st.attachments.slice(0, 75)] : [] },
        { label: "التعصيب", items: st.innervation ? [st.innervation.slice(0, 75)] : [] },
        { label: "الوظيفة", items: st.action ? [st.action.slice(0, 75)] : [] },
        { label: "إكلينيكي", items: [st.clinical.slice(0, 75)] },
      ].filter((b) => b.items.length > 0),
    };
  }
  const tp = findTopic(text);
  if (tp) return mindmapFromTopic(tp);
  return null;
}

/** Sticky notes — titled, colorful recall cards, each with real content. */
export function buildStickies(text: string): VisualPayload | null {
  const cond = condFrom(text);
  if (cond) {
    const deep = AR_DEEP[cond.id];
    const proto = protocolById(cond.protocolId);
    const snap = snapshotFor(cond.id);
    const firstAssess = cond.assessmentIds.map((id) => ASSESSMENTS.find((a) => a.id === id)).filter(Boolean)[0];
    const notes: VisualPayload["notes"] = [];
    if (deep) notes.push({ title: "📌 التعريف", text: deep.def.slice(0, 130), color: STICKY_COLORS[0] });
    if (deep) notes.push({ title: "🤒 الأعراض", text: deep.presentation.slice(0, 130), color: STICKY_COLORS[2] });
    if (firstAssess) notes.push({ title: "🧪 الاختبار", text: `${firstAssess!.name}\nموجب: ${firstAssess!.positive.slice(0, 100)}`, color: STICKY_COLORS[3] });
    if (proto) notes.push({ title: "🗓️ الجرعة", text: proto.frequency.slice(0, 120), color: STICKY_COLORS[1] });
    if (proto) notes.push({ title: "🏠 المنزلي", text: proto.homeProgram.slice(0, 3).join("\n"), color: STICKY_COLORS[6] });
    if (cond.redFlags?.[0]) notes.push({ title: "🚨 احذر", text: cond.redFlags[0].slice(0, 120), color: STICKY_COLORS[4] });
    if (snap) notes.push({ title: "🔬 أحدث دليل", text: snap.headline.slice(0, 120), color: STICKY_COLORS[5] });
    return { type: "stickies", title: cond.name, notes: notes.slice(0, 6) };
  }
  const st = findStructure(text);
  if (st) {
    return {
      type: "stickies", title: st.name,
      notes: [
        { title: "🔗 الارتكازات", text: st.attachments?.slice(0, 120) ?? "", color: STICKY_COLORS[0] },
        { title: "⚡ التعصيب", text: st.innervation?.slice(0, 100) ?? "", color: STICKY_COLORS[2] },
        { title: "💪 الوظيفة", text: st.action?.slice(0, 100) ?? "", color: STICKY_COLORS[3] },
        { title: "🩺 إكلينيكي", text: st.clinical.slice(0, 120), color: STICKY_COLORS[4] },
      ].filter((n) => n.text.length > 0),
    };
  }
  const tp = findTopic(text);
  if (tp) return stickiesFromTopic(tp);
  return null;
}

/** Flow — protocol phases as a step diagram. */
export function buildFlow(text: string): VisualPayload | null {
  const cond = condFrom(text);
  const proto = cond ? protocolById(cond.protocolId) : null;
  if (proto && cond) {
    return {
      type: "flow", title: `${cond.name} — rehab pathway`, subtitle: proto.frequency,
      steps: proto.phases.map((p) => ({ title: p.name, window: p.window, detail: p.goals.slice(0, 2).join(" · ") })),
    };
  }
  const tp = findTopic(text);
  if (tp) return flowFromTopic(tp);
  return null;
}

/* =====================================================================
   RESEARCH-BACKED BUILDERS — visuals for topics that live OUTSIDE the
   local library. They are fed by the parallel research sweep so even a
   brand-new topic produces a rich, correct visual.
   ===================================================================== */

export interface ResearchDigestInput {
  tldr: string;
  points: string[];
  stats: string[];
  clinical: string | null;
}

export function stickiesFromResearch(topic: string, d: ResearchDigestInput): VisualPayload {
  const notes: VisualPayload["notes"] = [];
  notes.push({ title: "📌 الخلاصة", text: d.tldr.slice(0, 150), color: STICKY_COLORS[0] });
  d.points.slice(0, 3).forEach((p, i) => {
    notes.push({ title: `🔑 نقطة ${i + 1}`, text: p.slice(0, 140), color: STICKY_COLORS[(i + 1) % STICKY_COLORS.length] });
  });
  if (d.stats.length > 0) notes.push({ title: "🔢 أرقام مهمة", text: d.stats.slice(0, 2).join("\n").slice(0, 140), color: STICKY_COLORS[5] });
  if (d.clinical) notes.push({ title: "🩺 ربط إكلينيكي", text: d.clinical.replace(/\*\*/g, "").slice(0, 140), color: STICKY_COLORS[4] });
  return { type: "stickies", title: topic, notes: notes.slice(0, 6) };
}

export function handwrittenFromResearch(topic: string, d: ResearchDigestInput): VisualPayload {
  const lines: string[] = [];
  lines.push(`✎ الخلاصة: ${d.tldr.slice(0, 160)}`);
  d.points.slice(0, 5).forEach((p, i) => lines.push(`✎ نقطة ${i + 1}: ${p.slice(0, 150)}`));
  if (d.stats.length > 0) lines.push(`✎ أرقام: ${d.stats.slice(0, 2).join(" · ").slice(0, 140)}`);
  if (d.clinical) lines.push(`✎ إكلينيكياً: ${d.clinical.replace(/\*\*/g, "").slice(0, 150)}`);
  lines.push("✎ المصدر: أبحاث حية — محفوظة في ذاكرة المساعد");
  return { type: "handwritten", title: topic, subtitle: "مبنية على بحث حي", lines };
}

export function mindmapFromResearch(topic: string, d: ResearchDigestInput): VisualPayload {
  const branches: VisualPayload["branches"] = [
    { label: "الخلاصة", items: [d.tldr.slice(0, 85)] },
    { label: "النقاط", items: d.points.slice(0, 3).map((p) => p.slice(0, 70)) },
  ];
  if (d.stats.length > 0) branches.push({ label: "أرقام", items: d.stats.slice(0, 2).map((s) => s.slice(0, 60)) });
  if (d.clinical) branches.push({ label: "إكلينيكي", items: [d.clinical.replace(/\*\*/g, "").slice(0, 80)] });
  return { type: "mindmap", title: topic, subtitle: "بحث حي", branches };
}

export function flowFromResearch(topic: string, d: ResearchDigestInput): VisualPayload {
  const items = [d.tldr, ...d.points].map((s) => s.slice(0, 110));
  return {
    type: "flow", title: `${topic} — خطة بحثية`, subtitle: "مراحل مبنية على أحدث المصادر",
    steps: items.slice(0, 4).map((it, i) => ({
      title: ["الفهم", "الأدلة", "الأرقام", "التطبيق"][i] ?? `مرحلة ${i + 1}`,
      window: ["الأساس", "المصادر", "القياس", "الخلاصة"][i] ?? "",
      detail: it,
    })),
  };
}
