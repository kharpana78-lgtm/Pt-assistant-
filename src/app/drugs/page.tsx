"use client";

import { useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import { DRUGS, INTERACTIONS, type Drug } from "@/lib/knowledge/drugs";

export default function DrugsPage() {
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [open, setOpen] = useState<string | null>(null);

  const list = useMemo(
    () => DRUGS.filter((d) => !q || `${d.name} ${d.class} ${d.use} ${d.aliases.join(" ")}`.toLowerCase().includes(q.toLowerCase())),
    [q],
  );

  const selectedDrugs = DRUGS.filter((d) => selected.includes(d.name));
  const interactions = INTERACTIONS.filter(([a, b]) => {
    const cls = selectedDrugs.map((d) => d.class.toLowerCase());
    const hit = (k: string) => cls.some((c) => c.includes(k.toLowerCase()) || k.toLowerCase().includes(c.split(" ")[0]));
    return hit(a) && hit(b);
  });

  function toggle(d: Drug) {
    setSelected((s) => (s.includes(d.name) ? s.filter((x) => x !== d.name) : [...s, d.name].slice(-4)));
  }

  return (
    <AppShell>
      <div className="p-5 lg:p-8 max-w-6xl mx-auto w-full">
        <header className="mb-5">
          <p className="text-teal text-xs font-bold tracking-[0.18em] uppercase mb-1">Pharmacology for the Physiotherapist</p>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">Drug intelligence &amp; interaction checker</h1>
          <p className="text-mute text-sm mt-2 max-w-2xl">
            Every profile includes the PT-specific notes that actually change your session planning — sedation timing,
            tendon healing, fall risk, blood pressure responses.
          </p>
        </header>

        <div className="flex flex-wrap items-center gap-2 mb-5">
          <input className="input !w-80" placeholder="Search: NSAID, levodopa, ليريكا…" value={q} onChange={(e) => setQ(e.target.value)} />
          {selected.length > 0 && <span className="text-mute text-xs">Comparing {selected.length} drugs…</span>}
          {selected.length >= 2 && (
            <span className={`text-xs px-3 py-1.5 rounded-lg border ${interactions.length > 0 ? "border-danger/50 text-danger bg-danger/10" : "border-mint/50 text-mint bg-mint/10"}`}>
              {interactions.length > 0 ? `🚨 ${interactions.length} interaction flag(s)` : "✅ No major interaction in table"}
            </span>
          )}
        </div>

        {selected.length >= 2 && interactions.length > 0 && (
          <div className="card border-danger/40 p-4 mb-5">
            <p className="text-danger font-bold text-sm mb-2">Interaction flags</p>
            <ul className="text-sm text-mute list-disc pr-5 space-y-1">
              {interactions.map(([a, b, note]) => <li key={note}><strong className="text-ink">{a} × {b}:</strong> {note}</li>)}
            </ul>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-3">
          {list.map((d) => (
            <article key={d.name} className={`card card-hover p-4 cursor-pointer ${selected.includes(d.name) ? "!border-teal/50" : ""}`} onClick={() => toggle(d)}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display font-bold text-sm">{d.name}</h2>
                  <p className="text-[11px] text-teal mt-0.5">{d.class}</p>
                </div>
                <input type="checkbox" readOnly checked={selected.includes(d.name)} className="accent-[#2dd4bf] mt-1" />
              </div>
              <p className="text-xs text-mute mt-2">{d.use}</p>
              <button
                className="btn btn-ghost text-xs mt-3"
                onClick={(e) => { e.stopPropagation(); setOpen(open === d.name ? null : d.name); }}
              >
                {open === d.name ? "Hide details" : "PT notes & cautions"}
              </button>
              {open === d.name && (
                <div className="mt-3 pt-3 border-t border-line text-xs space-y-2 fade-up" onClick={(e) => e.stopPropagation()}>
                  <p><strong className="text-teal">Dose:</strong> <span className="text-mute">{d.dose}</span></p>
                  <p><strong className="text-amber">PT notes:</strong> <span className="text-mute">{d.ptNotes}</span></p>
                  <p><strong className="text-danger">Side effects:</strong> <span className="text-mute">{d.sideEffects.join(" · ")}</span></p>
                  <button
                    className="btn btn-primary text-xs"
                    onClick={() => { localStorage.setItem("ptm-handoff", JSON.stringify({ text: `How should I adapt my physiotherapy sessions for a patient taking ${d.name}? Cover timing, fall risk and exercise precautions.` })); window.location.href = "/assistant"; }}
                  >✦ Session planning with this drug</button>
                </div>
              )}
            </article>
          ))}
        </div>
        {list.length === 0 && <p className="text-mute text-sm mt-6">No matches — ask the assistant, its pharmacology layer goes beyond this list.</p>}
      </div>
    </AppShell>
  );
}
