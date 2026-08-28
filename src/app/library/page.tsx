"use client";

import { useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import { BOOKS, LEARNING_PATHS } from "@/lib/knowledge/books";
import { STRUCTURES, findStructure } from "@/lib/knowledge/anatomy";
import { DICTIONARY } from "@/lib/knowledge/dictionary";

export default function LibraryPage() {
  const [tab, setTab] = useState<"books" | "anatomy" | "dictionary" | "programs">("books");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [openPath, setOpenPath] = useState<string | null>("neuro");

  const books = useMemo(() => BOOKS.filter((b) => !q || `${b.title} ${b.author} ${b.field}`.toLowerCase().includes(q.toLowerCase())), [q]);
  const structures = useMemo(() => STRUCTURES.filter((s) => !q || `${s.name} ${s.ar} ${s.region} ${s.aliases.join(" ")}`.toLowerCase().includes(q.toLowerCase())), [q]);
  const active = selected ? STRUCTURES.find((s) => s.name === selected) ?? findStructure(q) : findStructure(q);

  function askAbout(text: string) {
    localStorage.setItem("ptm-handoff", JSON.stringify({ text }));
    window.location.href = "/assistant";
  }

  return (
    <AppShell>
      <div className="p-5 lg:p-8 max-w-6xl mx-auto w-full">
        <header className="mb-5">
          <p className="text-teal text-xs font-bold tracking-[0.18em] uppercase mb-1">Knowledge Base</p>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">Library &amp; Anatomy Explorer</h1>
          <p className="text-mute text-sm mt-2 max-w-2xl">
            The reference canon the assistant was built on, plus instant anatomy explanations — attachments,
            innervation, action and clinical relevance.
          </p>
        </header>

        <div className="flex flex-wrap items-center gap-2 mb-5">
          <button onClick={() => setTab("books")} className={`btn ${tab === "books" ? "btn-primary" : "btn-ghost"}`}>📚 Reference books ({BOOKS.length})</button>
          <button onClick={() => setTab("anatomy")} className={`btn ${tab === "anatomy" ? "btn-primary" : "btn-ghost"}`}>🦴 Anatomy ({STRUCTURES.length})</button>
          <button onClick={() => setTab("dictionary")} className={`btn ${tab === "dictionary" ? "btn-primary" : "btn-ghost"}`}>📖 Dictionary ({DICTIONARY.length})</button>
          <button onClick={() => setTab("programs")} className={`btn ${tab === "programs" ? "btn-primary" : "btn-ghost"}`}>🎓 Knowledge programs ({LEARNING_PATHS.length})</button>
          <input className="input !w-64 ml-auto" placeholder={tab === "books" ? "Search books…" : tab === "dictionary" ? "Search terms: ataxia, تنميل…" : "Search: quadriceps, ACL, النسا…"} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        {tab === "dictionary" && (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
            {DICTIONARY.filter((d) => !q || `${d.term} ${d.ar} ${d.aliases.join(" ")}`.toLowerCase().includes(q.toLowerCase())).map((d) => (
              <article key={d.term} className="card card-hover p-4">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-display font-bold text-sm">{d.term}</h2>
                  <button className="chip shrink-0" onClick={() => askAbout(`اشرحلي مصطلح ${d.term} بالتفصيل مع أمثلة إكلينيكية`)}>✦</button>
                </div>
                <p className="text-[11px] text-teal mt-0.5">{d.ar}</p>
                <p className="text-xs text-mute mt-2 leading-relaxed">{d.def}</p>
                <p className="text-xs text-mute/80 mt-1 leading-relaxed">{d.defAr}</p>
              </article>
            ))}
          </div>
        )}

        {tab === "programs" && (
          <div className="space-y-4">
            {LEARNING_PATHS.map((p) => (
              <article key={p.id} className="card p-5">
                <button className="w-full text-left" onClick={() => setOpenPath(openPath === p.id ? null : p.id)}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="w-2.5 h-2.5 rounded-full dot-live" style={{ background: p.color }} />
                      <div>
                        <h2 className="font-display font-bold">{p.title} <span className="text-mute font-normal text-sm">· {p.arTitle}</span></h2>
                        <p className="text-[11px] text-mute">{p.level}</p>
                      </div>
                    </div>
                    <span className="text-mute text-lg">{openPath === p.id ? "−" : "+"}</span>
                  </div>
                </button>
                {openPath === p.id && (
                  <div className="grid md:grid-cols-2 gap-3 mt-4 fade-up">
                    {p.weeks.map((w, wi) => (
                      <div key={w.title} className="rounded-lg border border-line bg-panel2 p-3">
                        <p className="text-sm font-bold" style={{ color: p.color }}>{w.title}</p>
                        <ul className="text-xs text-mute mt-1.5 list-disc pr-4 space-y-1">
                          {w.items.map((it) => <li key={it}>{it}</li>)}
                        </ul>
                        <button className="btn btn-ghost text-[11px] mt-2" onClick={() => askAbout(`ابدأ معايا ${w.title} من برنامج ${p.title}: اشرحلي كل نقطة واعملي أسئلة أختبر بيها نفسي في النهاية.`)}>
                          ✦ Start this week with the assistant
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        {tab === "books" && (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {books.map((b) => (
              <article key={b.title} className="card card-hover p-4 flex flex-col">
                <div className="h-28 rounded-lg mb-3 relative overflow-hidden border border-line" style={{ background: `linear-gradient(135deg, ${b.color}55, ${b.color}22)` }}>
                  <div className="absolute left-3 top-3 bottom-3 w-1 rounded-full" style={{ background: b.color }} />
                  <p className="absolute left-6 right-3 top-3 font-display font-bold text-sm leading-snug">{b.title}</p>
                  <p className="absolute left-6 right-3 bottom-2 text-[11px] text-mute">{b.author}</p>
                </div>
                <span className="chip !cursor-default w-fit">{b.field}</span>
                <p className="text-mute text-sm mt-2 leading-relaxed flex-1">{b.why}</p>
                <details className="mt-2 text-xs text-mute">
                  <summary className="cursor-pointer text-teal">Key sections</summary>
                  <ul className="list-disc pr-4 mt-1.5 space-y-0.5">{b.chapters.map((c) => <li key={c}>{c}</li>)}</ul>
                </details>
                <button onClick={() => askAbout(`Based on "${b.title}" by ${b.author}: explain the most clinically important principles and how to apply them.`)} className="btn btn-ghost text-xs mt-3">✦ Ask assistant about this book</button>
              </article>
            ))}
          </div>
        )}

        {tab === "anatomy" && (
          <div className="grid lg:grid-cols-5 gap-4">
            <section className="lg:col-span-2 card p-3 max-h-[70vh] overflow-y-auto">
              {structures.map((s) => (
                <button key={s.name} onClick={() => setSelected(s.name)} className={`w-full text-left rounded-lg px-3 py-2.5 border mb-1.5 transition ${selected === s.name ? "border-teal/50 bg-teal/5" : "border-transparent hover:bg-panel2"}`}>
                  <span className="block text-sm font-semibold">{s.name}</span>
                  <span className="block text-[11px] text-mute">{s.ar} · {s.region}</span>
                </button>
              ))}
              {structures.length === 0 && <p className="text-mute text-sm p-3">No structure found — ask the assistant directly, it can reason beyond this list.</p>}
            </section>
            <section className="lg:col-span-3 card p-5">
              {active ? (
                <div className="fade-up">
                  <h2 className="font-display text-xl font-bold">{active.name}</h2>
                  <p className="text-mute text-sm">{active.ar} · {active.region}</p>
                  <dl className="mt-4 space-y-3 text-sm">
                    {active.attachments && (<div><dt className="label">Attachments</dt><dd className="text-mute">{active.attachments}</dd></div>)}
                    {active.innervation && (<div><dt className="label">Innervation</dt><dd className="text-mute">{active.innervation}</dd></div>)}
                    {active.action && (<div><dt className="label">Action</dt><dd className="text-mute">{active.action}</dd></div>)}
                    <div><dt className="label">Clinical relevance</dt><dd className="text-mute">{active.clinical}</dd></div>
                  </dl>
                  <div className="flex flex-wrap gap-2 mt-5">
                    <button className="btn btn-primary" onClick={() => askAbout(`Give me the complete rehab guide for injuries of the ${active.name}: assessments, protocol phases and home program.`)}>✦ Rehab guide</button>
                    <button className="btn btn-ghost" onClick={() => askAbout(`What are the best strengthening exercises for the ${active.name}? Give dosage.`)}>Best exercises</button>
                  </div>
                </div>
              ) : (
                <div className="text-mute text-sm">
                  <img src="/images/anatomy.jpg" alt="Anatomy reference" className="w-full h-56 object-cover rounded-xl border border-line mb-4" />
                  Select a structure or search — try “gluteus medius”, “sciatic”, “ACL”, “الكفة المدورة”.
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </AppShell>
  );
}
