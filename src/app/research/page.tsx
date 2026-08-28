"use client";

import { useState } from "react";
import AppShell from "@/components/AppShell";

interface Hit { title: string; url: string; type: string; score: string; meta?: string }

const TOPICS = ["stroke rehabilitation", "low back pain", "knee osteoarthritis", "ACL reconstruction", "Parkinson disease", "frozen shoulder", "ankle sprain", "neck pain exercise"];

const SOURCES = [
  { id: "pedro", label: "📚 PEDro", desc: "PT trials, reviews & guidelines" },
  { id: "pubmed", label: "🧬 PubMed", desc: "Latest biomedical research" },
  { id: "trials", label: "🧪 ClinicalTrials", desc: "Ongoing & new trials" },
] as const;

export default function ResearchPage() {
  const [q, setQ] = useState("");
  const [source, setSource] = useState<(typeof SOURCES)[number]["id"]>("pedro");
  const [hits, setHits] = useState<Hit[]>([]);
  const [busy, setBusy] = useState(false);
  const [detail, setDetail] = useState<{ title: string; text: string } | null>(null);
  const [loadingDetail, setLoadingDetail] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  async function search(term?: string, src = source) {
    const query = (term ?? q).trim();
    if (!query || busy) return;
    if (term) setQ(term);
    setBusy(true);
    setDetail(null);
    setSearched(true);
    try {
      const res = await fetch(`/api/research?q=${encodeURIComponent(query)}&source=${src}`);
      const data = await res.json();
      setHits(data.results ?? []);
    } catch {
      setHits([]);
    } finally {
      setBusy(false);
    }
  }

  async function openDetail(h: Hit) {
    setLoadingDetail(h.url);
    try {
      const res = await fetch(`/api/research?q=x&detail=${encodeURIComponent(h.url)}`);
      const data = await res.json();
      setDetail(data.detail ?? null);
    } catch {
      setDetail(null);
    } finally {
      setLoadingDetail(null);
    }
  }

  function discuss(h: Hit) {
    localStorage.setItem("ptm-handoff", JSON.stringify({ text: `اقرا دراسة PEDro دي وافهمني إياها بالتفصيل مع تطبيقاتها العملية: ${h.url}` }));
    window.location.href = "/assistant";
  }

  function scoreBadge(score: string) {
    if (score === "N/A") return <span className="text-[10px] px-2 py-0.5 rounded-full border border-line text-mute">Guideline / review</span>;
    const n = Number(score.split("/")[0]);
    const cls = n >= 6 ? "border-mint/50 bg-mint/10 text-mint" : n >= 4 ? "border-amber/50 bg-amber/10 text-amber" : "border-danger/50 bg-danger/10 text-danger";
    return <span className={`text-[10px] px-2 py-0.5 rounded-full border font-bold ${cls}`}>PEDro {score}</span>;
  }

  return (
    <AppShell>
      <div className="p-5 lg:p-8 max-w-5xl mx-auto w-full">
        <header className="mb-6">
          <p className="text-teal text-xs font-bold tracking-[0.18em] uppercase mb-1">Research Hub · PEDro</p>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">Four research networks. One search box.</h1>
          <p className="text-mute text-sm mt-2 max-w-2xl">
            PEDro (physiotherapy evidence), PubMed (latest biomedical research), and ClinicalTrials.gov (ongoing &amp;
            new trials) — search any of them, then hand a study to the assistant to read the original text and turn it
            into practice. PEDro scores /10 rate methodological quality (≥6 = high quality).
          </p>
        </header>

        <div className="flex flex-wrap gap-2 mb-4">
          {SOURCES.map((s) => (
            <button key={s.id} onClick={() => { setSource(s.id); if (q.trim()) search(q, s.id); }} className={`chip !py-2 ${source === s.id ? "!border-teal/60 !text-teal" : ""}`}>
              <span>{s.label}</span><span className="text-mute/70 hidden sm:inline">· {s.desc}</span>
            </button>
          ))}
        </div>

        <div className="flex items-end gap-2 mb-4">
          <input className="input flex-1" placeholder="e.g. exercise therapy for knee osteoarthritis…" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && search()} />
          <button onClick={() => search()} disabled={busy} className="btn btn-primary">{busy ? "Searching…" : `Search ${SOURCES.find((s) => s.id === source)?.label ?? ""}`}</button>
        </div>
        <div className="flex flex-wrap gap-2 mb-6">
          {TOPICS.map((t) => <button key={t} className="chip" onClick={() => search(t)}>{t}</button>)}
        </div>

        {searched && hits.length === 0 && !busy && <p className="text-mute text-sm">No results — try broader English terms (PEDro indexes English titles).</p>}

        <div className="space-y-3">
          {hits.map((h) => (
            <article key={h.url} className="card card-hover p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <a href={h.url} target="_blank" rel="noreferrer" className="font-semibold text-sm leading-snug hover:text-teal">{h.title}</a>
                  <p className="text-[11px] text-mute mt-1 capitalize">{h.type}{h.meta ? ` · ${h.meta}` : ""}</p>
                </div>
                {source === "pedro" ? scoreBadge(h.score) : <span className="text-[10px] px-2 py-0.5 rounded-full border border-line text-mute shrink-0">{h.score}</span>}
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {source === "pedro" && (
                  <button className="btn btn-ghost text-xs" onClick={() => openDetail(h)}>
                    {loadingDetail === h.url ? "Reading…" : detail?.title === h.title ? "Hide abstract" : "📖 Abstract"}
                  </button>
                )}
                <button className="btn btn-primary text-xs" onClick={() => discuss(h)}>✦ Assistant reads this study</button>
                <a className="btn btn-ghost text-xs" href={h.url} target="_blank" rel="noreferrer">Open original ↗</a>
              </div>
              {detail?.title === h.title && (
                <pre className="mt-3 text-xs text-mute whitespace-pre-wrap max-h-56 overflow-y-auto rounded-lg border border-line bg-panel2 p-3 fade-up">{detail.text.slice(0, 3000)}</pre>
              )}
            </article>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
