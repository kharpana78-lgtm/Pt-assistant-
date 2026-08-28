"use client";

import { useState } from "react";
import AppShell from "@/components/AppShell";
import { CONDITIONS } from "@/lib/knowledge/conditions";
import { PROTOCOLS } from "@/lib/knowledge/protocols";
import { ASSESSMENTS } from "@/lib/knowledge/assessments";

const NEURO_IDS = ["stroke", "sci", "parkinson", "ms", "gbs", "cp"];

export default function NeuroPage() {
  const [openId, setOpenId] = useState<string>("stroke");
  const conditions = CONDITIONS.filter((c) => NEURO_IDS.includes(c.id));

  return (
    <AppShell>
      <div className="p-5 lg:p-8 max-w-6xl mx-auto w-full">
        <header className="mb-6">
          <p className="text-teal text-xs font-bold tracking-[0.18em] uppercase mb-1">Neurological Rehabilitation Unit</p>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">Neuro pathways — stroke to Parkinson&apos;s</h1>
          <p className="text-mute text-sm mt-2 max-w-2xl">
            Complete rehabilitation tracks for hemiplegia, paraplegia/tetraplegia, Parkinson&apos;s, MS, GBS and cerebral
            palsy — with staging systems, scales and phased programs.
          </p>
        </header>

        <div className="relative rounded-2xl overflow-hidden border border-line mb-6">
          <img src="/images/neuro-rehab.jpg" alt="Neuro rehabilitation" className="w-full h-44 object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg/90 to-transparent" />
          <p className="absolute bottom-3 left-4 text-sm font-display font-bold">
            “The brain reorganizes in response to experience — high-repetition, task-specific practice is our tool.”
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-5">
          {conditions.map((c) => (
            <button key={c.id} onClick={() => setOpenId(c.id)} className={`chip ${openId === c.id ? "!border-teal/60 !text-teal" : ""}`}>
              {c.ar} · {c.name}
            </button>
          ))}
        </div>

        {conditions.filter((c) => c.id === openId).map((c) => {
          const protocol = PROTOCOLS.find((p) => p.id === c.protocolId);
          const scales = c.assessmentIds.map((id) => ASSESSMENTS.find((a) => a.id === id)).filter(Boolean);
          return (
            <div key={c.id} className="grid lg:grid-cols-3 gap-4 fade-up">
              <section className="card p-5 lg:col-span-2">
                <h2 className="font-display text-xl font-bold">{c.name}</h2>
                <p className="text-mute text-sm">{c.ar}</p>
                <p className="text-sm mt-3 text-mute leading-relaxed">{c.summary}</p>
                {c.prognosis && <p className="text-xs mt-3 text-teal">📈 {c.prognosis}</p>}
                {c.redFlags && (
                  <div className="mt-4 rounded-lg border border-danger/40 bg-danger/5 p-3">
                    <p className="text-danger text-xs font-bold uppercase tracking-wider mb-1.5">Red flags</p>
                    <ul className="text-xs text-mute list-disc pr-4 space-y-1">{c.redFlags.map((r) => <li key={r}>{r}</li>)}</ul>
                  </div>
                )}
                {protocol && (
                  <div className="mt-4 space-y-2.5">
                    {protocol.phases.map((ph) => (
                      <div key={ph.name} className="rounded-lg border border-line bg-panel2 p-3">
                        <p className="text-sm font-bold text-teal">{ph.name} <span className="text-mute font-normal text-xs">· {ph.nameAr} · {ph.window}</span></p>
                        <ul className="text-xs text-mute mt-1.5 list-disc pr-4 space-y-0.5">{ph.interventions.slice(0, 5).map((iv) => <li key={iv}>{iv}</li>)}</ul>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex gap-2 mt-5">
                  <button className="btn btn-primary" onClick={() => { localStorage.setItem("ptm-handoff", JSON.stringify({ text: `Build a complete weekly program for ${c.name} patient: session structure, dosage and outcome measures.` })); window.location.href = "/assistant"; }}>
                    ✦ Generate weekly program
                  </button>
                  <button className="btn btn-ghost" onClick={() => { localStorage.setItem("ptm-handoff", JSON.stringify({ text: `Patient case: new ${c.name}. Walk me through the first assessment session step by step.` })); window.location.href = "/assistant"; }}>
                    First-session guide
                  </button>
                </div>
              </section>

              <section className="card p-5">
                <h3 className="font-display font-bold mb-3">Scales &amp; assessments</h3>
                <div className="space-y-3">
                  {scales.map((s) => s && (
                    <div key={s.id} className="rounded-lg border border-line p-3">
                      <p className="text-sm font-bold">{s.name}</p>
                      <p className="text-[11px] text-mute">{s.arName}</p>
                      <p className="text-xs text-mute mt-1.5">{s.positive}</p>
                    </div>
                  ))}
                </div>
                {protocol && (
                  <div className="mt-4 rounded-lg border border-amber/40 bg-amber/5 p-3">
                    <p className="text-amber text-xs font-bold uppercase tracking-wider mb-1">Precautions</p>
                    <ul className="text-xs text-mute list-disc pr-4 space-y-1">{protocol.precautions.map((p) => <li key={p}>{p}</li>)}</ul>
                  </div>
                )}
              </section>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
