import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { CONDITIONS } from "@/lib/knowledge/conditions";
import { TOPICS } from "@/lib/knowledge/topics";
import { ASSESSMENTS } from "@/lib/knowledge/assessments";
import { PROTOCOLS } from "@/lib/knowledge/protocols";
import { EXERCISES } from "@/lib/knowledge/exercises";
import { TECHNIQUES, RAZI_METHOD } from "@/lib/knowledge/techniques";
import { DICTIONARY } from "@/lib/knowledge/dictionary";
import { ABBREVIATIONS } from "@/lib/knowledge/abbreviations";
import { DRUGS } from "@/lib/knowledge/drugs";
import { EVIDENCE_SNAPSHOTS } from "@/lib/knowledge/evidence";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export interface SearchHit {
  kind: string;
  title: string;
  sub: string;
  ask: string; // handoff question for the assistant
}

const norm = (s: string) => s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");

/** Universal search across EVERY knowledge layer on the server (fast, small payloads). */
export async function GET(req: NextRequest) {
  try {
    await requireAuth();
    const raw = req.nextUrl.searchParams.get("q")?.trim() ?? "";
    if (raw.length < 2) return NextResponse.json({ groups: [], total: 0 });
    const q = norm(raw);
    const has = (...fields: Array<string | undefined>) => fields.some((f) => f && norm(f).includes(q));
    const groups: { label: string; icon: string; hits: SearchHit[] }[] = [];

    const conditions = CONDITIONS.filter((c) => has(c.name, c.ar, c.summary)).slice(0, 5)
      .map((c): SearchHit => ({ kind: "حالة", title: `${c.ar} — ${c.name}`, sub: c.summary, ask: `اعمل تحليل كامل وبروتوكول عن ${c.ar}` }));
    if (conditions.length) groups.push({ label: "الحالات والبروتوكولات", icon: "🩺", hits: conditions });

    const topics = TOPICS.filter((t) => has(t.en, t.ar, t.brief)).slice(0, 8)
      .map((t): SearchHit => ({ kind: "موسوعة", title: `${t.ar} — ${t.en}`, sub: t.brief, ask: `قولي كل حاجة عن ${t.ar}` }));
    if (topics.length) groups.push({ label: `الموسوعة (${TOPICS.length} موضوع)`, icon: "📚", hits: topics });

    const assess = ASSESSMENTS.filter((a) => has(a.name, a.arName, a.purpose, a.tags.join(" "))).slice(0, 5)
      .map((a): SearchHit => ({ kind: "تقييم", title: `${a.name} — ${a.arName}`, sub: a.purpose, ask: `اشرح تقييم ${a.name} بالخطوات` }));
    if (assess.length) groups.push({ label: "التقييمات", icon: "📋", hits: assess });

    const protocols = PROTOCOLS.filter((p) => has(p.condition, p.conditionAr)).slice(0, 5)
      .map((p): SearchHit => ({ kind: "بروتوكول", title: `${p.conditionAr} — ${p.condition}`, sub: p.frequency, ask: `هات بروتوكول ${p.conditionAr} كاملاً بالمراحل` }));
    if (protocols.length) groups.push({ label: "البروتوكولات", icon: "🗓️", hits: protocols });

    const exercises = Object.values(EXERCISES).filter((e) => has(e.name, e.ar, e.how)).slice(0, 6)
      .map((e): SearchHit => ({ kind: "تمرين", title: `${e.ar} — ${e.name}`, sub: `${e.dose} · ${e.why}`, ask: `اشرح تمرين ${e.ar} بالتفصيل` }));
    if (exercises.length) groups.push({ label: "مكتبة التمارين", icon: "🏋️", hits: exercises });

    const techs = [...TECHNIQUES, RAZI_METHOD].filter((t) => has(t.name, t.ar, t.school, t.summary)).slice(0, 5)
      .map((t): SearchHit => ({ kind: "تقنية", title: `${t.name} — ${t.ar}`, sub: t.summary, ask: `اشرح تقنية ${t.name} بالتفصيل` }));
    if (techs.length) groups.push({ label: "التقنيات (ومنها منهج الرازي)", icon: "🖐️", hits: techs });

    const dict = DICTIONARY.filter((d) => has(d.term, d.ar, d.def, d.defAr)).slice(0, 5)
      .map((d): SearchHit => ({ kind: "قاموس", title: `${d.term} — ${d.ar}`, sub: d.defAr, ask: `اشرحلي مصطلح ${d.term} مع أمثلة إكلينيكية` }));
    if (dict.length) groups.push({ label: "القاموس الطبي", icon: "📖", hits: dict });

    const abbrs = ABBREVIATIONS.filter((a) => has(a.key, a.full, a.ar, a.explain)).slice(0, 5)
      .map((a): SearchHit => ({ kind: "اختصار", title: `${a.key} = ${a.full}`, sub: `${a.ar}${a.explain ? ` — ${a.explain}` : ""}`, ask: `يعني ايه ${a.key} وامتى أستخدمه` }));
    if (abbrs.length) groups.push({ label: "الاختصارات", icon: "🔤", hits: abbrs });

    const drugs = DRUGS.filter((d) => has(d.name, d.class, d.use)).slice(0, 5)
      .map((d): SearchHit => ({ kind: "دواء", title: `${d.name} (${d.class})`, sub: d.use, ask: `قولي كل حاجة عن دواء ${d.name} من منظور العلاج الطبيعي` }));
    if (drugs.length) groups.push({ label: "الأدوية", icon: "💊", hits: drugs });

    const evidence = EVIDENCE_SNAPSHOTS.filter((e) => has(e.headline, e.practice)).slice(0, 3)
      .map((e): SearchHit => ({ kind: "أحدث الأدلة", title: e.headline, sub: e.practice, ask: `فصلّي أحدث الأدلة: ${e.headline}` }));
    if (evidence.length) groups.push({ label: "أحدث الأدلة", icon: "🔬", hits: evidence });

    const total = groups.reduce((s, g) => s + g.hits.length, 0);
    return NextResponse.json({ groups, total });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}
