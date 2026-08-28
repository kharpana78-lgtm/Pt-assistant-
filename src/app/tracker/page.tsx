"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import AppShell from "@/components/AppShell";

interface Entry {
  id: string; patient: string; metric: string; value: number; note: string | null; createdAt: string;
}

const METRICS = ["VAS pain (0-10)", "Berg Balance (0-56)", "TUG (seconds)", "ROM degrees", "MMT grade (0-5)", "6MWT (meters)", "Grip strength (kg)", "HEP adherence (%)", "Sessions completed", "Custom"];
const LOWER_BETTER = ["VAS pain (0-10)", "TUG (seconds)"];

export default function TrackerPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [form, setForm] = useState({ patient: "", metric: METRICS[0], value: "", note: "" });
  const [view, setView] = useState<{ patient: string; metric: string } | null>(null);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/trackers");
      if (res.ok) setEntries(((await res.json()).entries ?? []) as Entry[]);
    } catch { /* noop */ }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function add() {
    const value = Number(form.value);
    if (!form.patient.trim() || form.value === "" || Number.isNaN(value)) {
      setMsg("⚠️ Fill patient name and a numeric value.");
      return;
    }
    await fetch("/api/trackers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ patient: form.patient.trim(), metric: form.metric, value, note: form.note.trim() || undefined }),
    });
    setForm((f) => ({ ...f, value: "", note: "" }));
    setMsg("✅ Logged.");
    setView({ patient: form.patient.trim(), metric: form.metric });
    load();
  }

  async function remove(id: string) {
    await fetch(`/api/trackers?id=${id}`, { method: "DELETE" });
    load();
  }

  const pairs = useMemo(() => {
    const map = new Map<string, Entry[]>();
    for (const e of entries) {
      const key = `${e.patient}||${e.metric}`;
      map.set(key, [...(map.get(key) ?? []), e]);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [entries]);

  const series = view ? entries.filter((e) => e.patient === view.patient && e.metric === view.metric) : [];
  const first = series[0]?.value ?? 0;
  const last = series[series.length - 1]?.value ?? 0;
  const deltaPct = first !== 0 ? Math.round(((last - first) / Math.abs(first)) * 100) : 0;
  const improvesWhen = LOWER_BETTER.includes(view?.metric ?? "") ? deltaPct < 0 : deltaPct > 0;

  return (
    <AppShell>
      <div className="p-5 lg:p-8 max-w-6xl mx-auto w-full">
        <header className="mb-6">
          <p className="text-teal text-xs font-bold tracking-[0.18em] uppercase mb-1">Outcome Tracker</p>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">Measure progress. Prove the treatment works.</h1>
          <p className="text-mute text-sm mt-2 max-w-2xl">
            Log outcome measures visit by visit (VAS, Berg, TUG, ROM, MMT, 6MWT…) and watch the trend per patient.
          </p>
        </header>

        <div className="grid lg:grid-cols-3 gap-5">
          <section className="card p-5">
            <h2 className="font-display font-bold text-sm mb-3">Log a measurement</h2>
            <div className="space-y-3">
              <div><label className="label">Patient</label><input className="input" list="patients" value={form.patient} onChange={(e) => setForm((f) => ({ ...f, patient: e.target.value }))} placeholder="Patient code" />
                <datalist id="patients">{Array.from(new Set(entries.map((e) => e.patient))).map((p) => <option key={p} value={p} />)}</datalist>
              </div>
              <div><label className="label">Metric</label>
                <select className="input" value={form.metric} onChange={(e) => setForm((f) => ({ ...f, metric: e.target.value }))}>
                  {METRICS.map((m) => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div><label className="label">Value</label><input className="input" type="number" step="0.1" value={form.value} onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))} placeholder="e.g. 42" /></div>
              <div><label className="label">Note (optional)</label><input className="input" value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} placeholder="post-session 3" /></div>
              <button onClick={add} className="btn btn-primary w-full">📈 Log entry</button>
              {msg && <p className="text-xs text-mute">{msg}</p>}
            </div>
          </section>

          <section className="card p-5 lg:col-span-2">
            {series.length > 0 && view ? (
              <div className="fade-up">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-display font-bold text-sm">{view.patient} — {view.metric}</h2>
                  <span className={`text-xs px-3 py-1 rounded-full border ${improvesWhen ? "text-mint border-mint/40 bg-mint/10" : "text-danger border-danger/40 bg-danger/10"}`}>
                    {deltaPct === 0 ? "→ stable" : improvesWhen ? `▲ improving ${Math.abs(deltaPct)}%` : `▼ worsening ${Math.abs(deltaPct)}%`}
                  </span>
                </div>
                <Sparkline values={series.map((e) => e.value)} />
                <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                  {[["First", first], ["Latest", last], ["Entries", series.length]].map(([l, v]) => (
                    <div key={String(l)} className="rounded-lg border border-line bg-panel2 p-2">
                      <p className="font-display font-bold text-teal">{v}</p>
                      <p className="text-[10px] text-mute">{l}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-3 space-y-1 max-h-40 overflow-y-auto">
                  {series.slice().reverse().map((e) => (
                    <div key={e.id} className="flex items-center gap-2 text-xs border-b border-line/50 pb-1">
                      <span className="text-teal font-bold w-14">{e.value}</span>
                      <span className="text-mute">{new Date(e.createdAt).toLocaleDateString()}</span>
                      <span className="text-mute/70 truncate flex-1">{e.note ?? ""}</span>
                      <button onClick={() => remove(e.id)} className="text-danger/70 hover:text-danger">✕</button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <p className="text-mute text-sm mb-3">All tracked series — select one to view its chart:</p>
                <div className="space-y-2">
                  {pairs.map(([key, list]) => {
                    const [p, m] = key.split("||");
                    return (
                      <button key={key} onClick={() => setView({ patient: p, metric: m })} className="w-full card-hover card p-3 flex items-center justify-between text-left">
                        <span>
                          <span className="block text-sm font-semibold">{p}</span>
                          <span className="block text-[11px] text-mute">{m} · {list.length} entries</span>
                        </span>
                        <MiniSpark values={list.map((e) => e.value)} />
                      </button>
                    );
                  })}
                  {pairs.length === 0 && <p className="text-mute text-xs">No measurements yet. Log the first one on the left — e.g. baseline VAS for a new patient.</p>}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}

function Sparkline({ values }: { values: number[] }) {
  if (values.length === 0) return null;
  const w = 560, h = 120, pad = 10;
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => {
    const x = pad + (i * (w - pad * 2)) / Math.max(1, values.length - 1);
    const y = h - pad - ((v - min) / span) * (h - pad * 2);
    return [x, y] as const;
  });
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full rounded-xl border border-line bg-panel2">
      <path d={path} fill="none" stroke="#2dd4bf" strokeWidth={2.5} strokeLinecap="round" />
      {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={3.5} fill={i === pts.length - 1 ? "#34d399" : "#0f766e"} />)}
    </svg>
  );
}

function MiniSpark({ values }: { values: number[] }) {
  if (values.length < 2) return <span className="text-mute text-[10px]">{values.length} entry</span>;
  const w = 90, h = 28;
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => `${(i * (w - 4)) / (values.length - 1) + 2},${h - 3 - ((v - min) / span) * (h - 6)}`).join(" ");
  return <svg width={w} height={h}><polyline points={pts} fill="none" stroke="#2dd4bf" strokeWidth={2} /></svg>;
}
