"use client";

import { useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import { ASSESSMENTS } from "@/lib/knowledge/assessments";
import { PROTOCOLS } from "@/lib/knowledge/protocols";
import { CONDITIONS } from "@/lib/knowledge/conditions";
import { AR_PROTO, AR_DEEP } from "@/lib/knowledge/deep";
import { TOPICS } from "@/lib/knowledge/topics";
import { TECHNIQUES, RAZI_METHOD } from "@/lib/knowledge/techniques";
import { EXERCISES, PROGRAMS } from "@/lib/knowledge/exercises";

const CATS = ["all", "neuro", "ortho", "sport", "cardio", "pediatric"] as const;
const CAT_COLORS: Record<string, string> = {
  neuro: "text-[#a78bfa] border-[#a78bfa]/40 bg-[#a78bfa]/10",
  ortho: "text-amber border-amber/40 bg-amber/10",
  sport: "text-mint border-mint/40 bg-mint/10",
  cardio: "text-danger border-danger/40 bg-danger/10",
  pediatric: "text-teal border-teal/40 bg-teal/10",
};

export default function ClinicalPage() {
  const [tab, setTab] = useState<"assessments" | "protocols" | "topics" | "techniques" | "exercises">("assessments");
  const [cat, setCat] = useState<(typeof CATS)[number]>("all");
  const [topicCat, setTopicCat] = useState("all");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [topicLimit, setTopicLimit] = useState(40);

  const topicCats = ["all", ...Array.from(new Set(TOPICS.map((t) => t.cat)))];
  const filteredTopics = TOPICS.filter((t) => {
    if (topicCat !== "all" && t.cat !== topicCat) return false;
    if (!q) return true;
    const ql = q.toLowerCase();
    return t.en.toLowerCase().includes(ql) || t.ar.includes(q) || t.brief.includes(q);
  });
  const allTechniques = [...TECHNIQUES, RAZI_METHOD];
  const exerciseList = Object.values(EXERCISES).filter((ex) => {
    if (!q) return true;
    const ql = q.toLowerCase();
    return ex.name.toLowerCase().includes(ql) || ex.ar.includes(q) || ex.how.includes(q);
  });

  const filteredAssessments = useMemo(() => {
    return ASSESSMENTS.filter((a) => {
      if (cat !== "all" && a.cat !== cat) return false;
      if (!q) return true;
      const hay = `${a.name} ${a.arName} ${a.purpose} ${a.region} ${a.tags.join(" ")}`.toLowerCase();
      return q.toLowerCase().split(/\s+/).every((t) => hay.includes(t));
    });
  }, [cat, q]);

  return (
    <AppShell>
      <div className="p-5 lg:p-8 max-w-6xl mx-auto w-full">
        <header className="mb-5">
          <p className="text-teal text-xs font-bold tracking-[0.18em] uppercase mb-1">Clinical Engine Library</p>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">Assessments &amp; Treatment Protocols</h1>
          <p className="text-mute text-sm mt-2 max-w-2xl">
            Every assessment includes Arabic step-by-step procedure and interpretation. Every protocol is phased with
            goals, dosage and progression criteria. These are the same data the Assistant pulls into case plans.
          </p>
        </header>

        <div className="flex flex-wrap items-center gap-2 mb-5">
          <button onClick={() => setTab("assessments")} className={`btn ${tab === "assessments" ? "btn-primary" : "btn-ghost"}`}>📋 التقييمات ({ASSESSMENTS.length})</button>
          <button onClick={() => setTab("protocols")} className={`btn ${tab === "protocols" ? "btn-primary" : "btn-ghost"}`}>🗓️ البروتوكولات ({PROTOCOLS.length})</button>
          <button onClick={() => setTab("topics")} className={`btn ${tab === "topics" ? "btn-primary" : "btn-ghost"}`}>📚 الموسوعة ({TOPICS.length})</button>
          <button onClick={() => setTab("techniques")} className={`btn ${tab === "techniques" ? "btn-primary" : "btn-ghost"}`}>🖐️ التقنيات ({allTechniques.length})</button>
          <button onClick={() => setTab("exercises")} className={`btn ${tab === "exercises" ? "btn-primary" : "btn-ghost"}`}>🏋️ التمارين ({Object.keys(EXERCISES).length})</button>
          <input className="input !w-64 ml-auto" placeholder="ابحث في القسم المفتوح…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        {tab === "exercises" && (
          <>
            <p className="text-mute text-sm mb-4">
              كل تمرين مكتوب بطريقة أدائه وجرعته وسببه ورابط فيديو — والبروتوكولات تحتها بتربط التمارين بالمراحل لكل حالة ({PROGRAMS.length} برنامج).
            </p>
            <div className="grid md:grid-cols-2 gap-3 mb-8">
              {exerciseList.map((ex) => (
                <article key={ex.id} className="card card-hover p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-display font-bold text-sm leading-snug">{ex.ar}</h2>
                    <a href={ex.video} target="_blank" rel="noreferrer" className="chip shrink-0 !text-[10px]">🎬 فيديو</a>
                  </div>
                  <p className="text-[11px] text-teal mt-0.5">{ex.name}</p>
                  <p className="text-sm text-mute mt-2">{ex.how}</p>
                  <div className="flex flex-wrap gap-2 mt-3 text-[11px]">
                    <span className="chip !cursor-default">💊 {ex.dose}</span>
                    <span className="chip !cursor-default flex-1">🎯 {ex.why.slice(0, 60)}</span>
                  </div>
                  <button
                    className="chip mt-3"
                    onClick={() => { localStorage.setItem("ptm-handoff", JSON.stringify({ text: `اشرح تمرين ${ex.ar} بالتفصيل واعملهالي برنامج` })); window.location.href = "/assistant"; }}
                  >✦ اشرحه في المساعد</button>
                </article>
              ))}
            </div>
            <h3 className="font-display font-bold mb-3">📊 برامج الحالات بالمراحل ({PROGRAMS.length})</h3>
            <div className="grid md:grid-cols-2 gap-3">
              {PROGRAMS.map((p) => {
                const cond = CONDITIONS.find((c) => c.id === p.conditionId);
                return (
                  <article key={p.conditionId} className="card p-4">
                    <h4 className="font-display font-bold text-sm">{cond?.ar ?? p.conditionId}</h4>
                    <ul className="text-xs text-mute mt-2 space-y-1">
                      {p.phases.map((ph) => (
                        <li key={ph.label}><span className="text-teal">{ph.label}:</span> {ph.items.length} تمارين محددة</li>
                      ))}
                    </ul>
                    <button
                      className="chip mt-3"
                      onClick={() => { localStorage.setItem("ptm-handoff", JSON.stringify({ text: `هات التمارين المحددة لحالة ${cond?.ar ?? p.conditionId} بالمراحل والجرعات` })); window.location.href = "/assistant"; }}
                    >✦ اطلب البرنامج كامل</button>
                  </article>
                );
              })}
            </div>
          </>
        )}

        {tab === "topics" && (
          <>
            <div className="flex flex-wrap gap-2 mb-4">
              {topicCats.map((c) => (
                <button key={c} onClick={() => { setTopicCat(c); setTopicLimit(40); }} className={`chip ${topicCat === c ? "!border-teal/60 !text-teal" : ""}`}>
                  {c === "all" ? `الكل (${TOPICS.length})` : c}
                </button>
              ))}
            </div>
            <div className="grid md:grid-cols-2 gap-3">
              {filteredTopics.slice(0, topicLimit).map((t) => (
                <article key={t.en} className="card card-hover p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-display font-bold text-sm leading-snug">{t.ar}</h2>
                    <span className="text-[10px] px-2 py-0.5 rounded-full border border-line text-mute shrink-0">{t.cat}</span>
                  </div>
                  <p className="text-[11px] text-teal mt-0.5">{t.en}</p>
                  <p className="text-sm text-mute mt-2">{t.brief}</p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {t.tech.map((id) => <span key={id} className="chip !cursor-default !text-[10px]">{id}</span>)}
                    <button
                      className="chip !text-[10px] ml-auto"
                      onClick={() => { localStorage.setItem("ptm-handoff", JSON.stringify({ text: `اعمل برووتوكول كامل عن ${t.ar}` })); window.location.href = "/assistant"; }}
                    >✦ اطلب برووتوكول</button>
                  </div>
                </article>
              ))}
            </div>
            {filteredTopics.length > topicLimit && (
              <button onClick={() => setTopicLimit((l) => l + 40)} className="btn btn-ghost w-full mt-4">عرض المزيد ({filteredTopics.length - topicLimit} متبقي)</button>
            )}
            {filteredTopics.length === 0 && <p className="text-mute text-sm">مفيش مواضيع مطابقة.</p>}
          </>
        )}

        {tab === "techniques" && (
          <div className="grid md:grid-cols-2 gap-3">
            {allTechniques.filter((t) => !q || `${t.name} ${t.ar} ${t.summary}`.toLowerCase().includes(q.toLowerCase())).map((t) => (
              <article key={t.id} className="card p-4">
                <h2 className="font-display font-bold">{t.name}</h2>
                <p className="text-[11px] text-teal">{t.ar} · {t.school}</p>
                <p className="text-sm text-mute mt-2">{t.summary}</p>
                <button className="btn btn-ghost text-xs mt-3" onClick={() => setOpenId(openId === t.id ? null : t.id)}>
                  {openId === t.id ? "إخفاء التفاصيل" : "الدواعي والمحاذير وطريقة التطبيق"}
                </button>
                {openId === t.id && (
                  <div className="mt-3 pt-3 border-t border-line space-y-2 text-xs fade-up">
                    <div><p className="font-bold text-mint mb-1">الدواعي</p><ul className="list-disc pr-4 text-mute space-y-0.5">{t.indications.map((i) => <li key={i}>{i}</li>)}</ul></div>
                    <div><p className="font-bold text-amber mb-1">التطبيق</p><p className="text-mute">{t.application}</p></div>
                    <div><p className="font-bold text-danger mb-1">محاذير</p><ul className="list-disc pr-4 text-mute space-y-0.5">{t.cautions.map((c) => <li key={c}>{c}</li>)}</ul></div>
                    <button
                      className="btn btn-primary"
                      onClick={() => { localStorage.setItem("ptm-handoff", JSON.stringify({ text: `اشرح تقنية ${t.name} بالتفصيل وطبقها على حالة عندي` })); window.location.href = "/assistant"; }}
                    >✦ اشرحها في المساعد</button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        {tab === "assessments" && (
          <>
            <div className="flex flex-wrap gap-2 mb-4">
              {CATS.map((c) => (
                <button key={c} onClick={() => setCat(c)} className={`chip ${cat === c ? "!border-teal/60 !text-teal" : ""}`}>{c === "all" ? "All specialties" : c.toUpperCase()}</button>
              ))}
            </div>
            <div className="grid md:grid-cols-2 gap-3">
              {filteredAssessments.map((a) => (
                <article key={a.id} className="card card-hover p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-display font-bold text-sm leading-snug">{a.name}</h2>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border shrink-0 ${CAT_COLORS[a.cat]}`}>{a.cat}</span>
                  </div>
                  <p className="text-mute text-xs mt-0.5">{a.arName} · {a.region}</p>
                  <p className="text-sm text-mute mt-2">{a.purpose}</p>
                  <button onClick={() => setOpenId(openId === a.id ? null : a.id)} className="btn btn-ghost mt-3 text-xs">
                    {openId === a.id ? "Hide procedure" : "الخطوات بالعربي + التفسير"}
                  </button>
                  {openId === a.id && (
                    <div className="mt-3 pt-3 border-t border-line text-sm space-y-2 fade-up">
                      <ol className="space-y-1.5 list-decimal pr-5 text-mute">
                        {a.stepsAr.map((s, i) => <li key={i}>{s}</li>)}
                      </ol>
                      <p className="text-mint text-xs"><strong>Positive:</strong> {a.positive}</p>
                      <p className="text-amber text-xs"><strong>Interpretation:</strong> {a.interpretation}</p>
                      <button
                        className="btn btn-primary text-xs mt-1"
                        onClick={() => { localStorage.setItem("ptm-handoff", JSON.stringify({ text: `Apply ${a.name} (${a.arName}) in a treatment plan and tell me how to document it in SOAP.` })); window.location.href = "/assistant"; }}
                      >✦ Use in Assistant</button>
                    </div>
                  )}
                </article>
              ))}
              {filteredAssessments.length === 0 && <p className="text-mute text-sm">No assessments match — try another term.</p>}
            </div>
          </>
        )}

        {tab === "protocols" && (
          <div className="space-y-3">
            {PROTOCOLS.filter((p) => !q || `${p.condition} ${p.conditionAr}`.toLowerCase().includes(q.toLowerCase())).map((p) => {
              const cond = CONDITIONS.find((c) => c.protocolId === p.id);
              return (
                <article key={p.id} className="card p-4">
                  <button className="w-full text-left" onClick={() => setOpenId(openId === p.id ? null : p.id)}>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display font-bold">{p.condition}</h2>
                      <span className="text-mute text-lg">{openId === p.id ? "−" : "+"}</span>
                    </div>
                    <p className="text-mute text-xs mt-0.5">{p.conditionAr} · {p.frequency}</p>
                  </button>
                  {openId === p.id && (
                    <div className="mt-4 fade-up">
                      {AR_PROTO[p.id] && (
                        <div className="rounded-xl border border-teal/30 bg-teal/5 p-4 mb-4">
                          <p className="font-display font-bold text-teal text-sm mb-1">🗣️ الخلاصة بالعربي</p>
                          <p className="text-sm text-mute leading-relaxed">{AR_PROTO[p.id]}</p>
                        </div>
                      )}
                      {cond && AR_DEEP[cond.id] && (
                        <div className="rounded-xl border border-line bg-panel2 p-4 mb-4">
                          <p className="font-display font-bold text-amber text-sm mb-2">🔍 الصورة الإكلينيكية — {cond.ar}</p>
                          <dl className="text-sm space-y-2">
                            <div><dt className="label">ما هو</dt><dd className="text-mute leading-relaxed">{AR_DEEP[cond.id].def}</dd></div>
                            <div><dt className="label">كيف يأتي المريض</dt><dd className="text-mute leading-relaxed">{AR_DEEP[cond.id].presentation}</dd></div>
                            <div><dt className="label">الفحص الإكلينيكي</dt><dd className="text-mute leading-relaxed">{AR_DEEP[cond.id].exam}</dd></div>
                            {AR_DEEP[cond.id].imaging && <div><dt className="label">التصوير</dt><dd className="text-mute leading-relaxed">{AR_DEEP[cond.id].imaging}</dd></div>}
                            {AR_DEEP[cond.id].refer && <div><dt className="label">متى تحوّل</dt><dd className="text-mute leading-relaxed">{AR_DEEP[cond.id].refer}</dd></div>}
                          </dl>
                        </div>
                      )}
                      <div className="grid lg:grid-cols-2 gap-4">
                        <div className="space-y-3">
                          {p.phases.map((ph) => (
                          <div key={ph.name} className="rounded-lg border border-line bg-panel2 p-3">
                            <p className="text-teal text-sm font-bold">{ph.name} <span className="text-mute font-normal">· {ph.nameAr}</span></p>
                            <p className="text-[11px] text-mute mb-2">{ph.window}</p>
                            <p className="text-xs"><strong className="text-ink">Goals:</strong> <span className="text-mute">{ph.goals.join(" · ")}</span></p>
                            <ul className="text-xs text-mute mt-1.5 list-disc pr-4 space-y-0.5">
                              {ph.interventions.map((iv) => <li key={iv}>{iv}</li>)}
                            </ul>
                            <p className="text-xs mt-1.5 text-amber">▲ Progression: {ph.progression}</p>
                          </div>
                        ))}
                      </div>
                      <div className="space-y-3 text-sm">
                        <div className="rounded-lg border border-line p-3">
                          <p className="font-bold text-teal text-xs uppercase tracking-wider mb-1.5">Modalities</p>
                          <p className="text-mute text-xs">{p.modalities.join(" · ")}</p>
                        </div>
                        <div className="rounded-lg border border-line p-3">
                          <p className="font-bold text-danger text-xs uppercase tracking-wider mb-1.5">Precautions</p>
                          <ul className="text-mute text-xs list-disc pr-4 space-y-1">{p.precautions.map((pr) => <li key={pr}>{pr}</li>)}</ul>
                        </div>
                        <div className="rounded-lg border border-line p-3">
                          <p className="font-bold text-mint text-xs uppercase tracking-wider mb-1.5">Home program</p>
                          <ul className="text-mute text-xs list-disc pr-4 space-y-1">{p.homeProgram.map((h) => <li key={h}>{h}</li>)}</ul>
                        </div>
                        {cond && (
                          <button className="btn btn-primary w-full" onClick={() => { localStorage.setItem("ptm-handoff", JSON.stringify({ text: `Give me the full clinical workup for ${cond.name}: differential, assessments and weekly follow-up plan.` })); window.location.href = "/assistant"; }}>
                            ✦ Full case workup in Assistant
                          </button>
                        )}
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
