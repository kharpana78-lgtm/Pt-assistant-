"use client";

import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import AppShell from "@/components/AppShell";
import { CONDITIONS } from "@/lib/knowledge/conditions";
import { PROTOCOLS } from "@/lib/knowledge/protocols";

export default function PlannerPage() {
  const [patient, setPatient] = useState("");
  const [condId, setCondId] = useState(CONDITIONS[0].id);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [duration, setDuration] = useState(60);
  const [equipment, setEquipment] = useState<Record<string, boolean>>({ "Basic gym": true });
  const [plan, setPlan] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const cond = useMemo(() => CONDITIONS.find((c) => c.id === condId)!, [condId]);
  const protocol = useMemo(() => PROTOCOLS.find((p) => p.id === cond.protocolId) ?? PROTOCOLS[0], [cond]);
  const phase = protocol.phases[Math.min(phaseIdx, protocol.phases.length - 1)];
  const EQUIPMENT = ["Basic gym", "Resistance bands", "Electrotherapy", "Balance board", "Treadmill/Bike", "Pool"];

  function generate() {
    setBusy(true);
    const prep = Math.max(5, Math.round(duration * 0.1));
    const modality = equipment["Electrotherapy"] ? Math.max(8, Math.round(duration * 0.15)) : 0;
    const cooldown = 7;
    const main = duration - prep - modality - cooldown;
    const exercises = phase.interventions.slice(0, Math.min(6, Math.max(3, Math.floor(main / 8))));
    const lines: string[] = [];
    lines.push(`## 🗓️ Session Plan — ${patient || "Patient"} (${cond.name})`);
    lines.push(`**Phase:** ${phase.name} · ${phase.nameAr} (${phase.window}) · **Total:** ${duration} min`);
    lines.push(`**Session goals:** ${phase.goals.slice(0, 3).join("; ")}`);
    lines.push("");
    lines.push(`### ⏱️ Block 1 — Check-in & warm-up (${prep} min)`);
    lines.push("- Vitals & symptom check (pain 0-10, 24h response to last session)");
    lines.push("- Review home program adherence");
    lines.push("- Warm-up: light bike/walk + dynamic mobility of the target region");
    if (modality > 0) {
      lines.push("");
      lines.push(`### ⚡ Block 2 — Modalities (${modality} min)`);
      lines.push(`- ${protocol.modalities.slice(0, 2).join("\n- ")}`);
    }
    lines.push("");
    lines.push(`### 💪 Block 3 — Main loading (${main} min)`);
    exercises.forEach((ex, i) => lines.push(`${i + 1}. **${ex}** — 3 sets, rest 60-90s, pain ≤3/10 rule`));
    if (equipment["Balance board"]) lines.push(`- Balance/proprioception finisher on balance board — 3×45s`);
    if (equipment["Treadmill/Bike"]) lines.push(`- Cardio block on treadmill/bike — ${Math.max(6, Math.round(main / 4))} min at RPE 12-14`);
    lines.push("");
    lines.push(`### 🧊 Block 4 — Cooldown & plan (${cooldown} min)`);
    lines.push("- Stretching of loaded structures, 30s holds");
    lines.push("- Assign home program & confirm understanding");
    lines.push("- Agree next-session goal");
    lines.push("");
    lines.push(`### 📝 Documentation (SOAP)`);
    lines.push(`- **S:** patient-reported symptoms today\n- **O:** exercises completed, load, ROM/MMT values\n- **A:** response vs 24h rule\n- **P:** progression for next session`);
    lines.push("");
    lines.push(`**Precautions:** ${protocol.precautions[0] ?? "—"}`);
    setPlan(lines.join("\n"));
    setBusy(false);
  }

  async function save() {
    if (!plan) return;
    await fetch("/api/records", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "protocol", title: `Session plan — ${patient || "patient"} (${cond.name})`, data: { result: plan } }),
    });
    alert("✅ Saved to Clinical Records.");
  }

  return (
    <AppShell>
      <div className="p-5 lg:p-8 max-w-6xl mx-auto w-full">
        <header className="mb-6">
          <p className="text-teal text-xs font-bold tracking-[0.18em] uppercase mb-1">Session Planner</p>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">Build today&apos;s treatment session in seconds</h1>
          <p className="text-mute text-sm mt-2 max-w-2xl">
            Pick the condition and its phase — the planner times every block, pulls the phase-correct exercises from
            the protocol library and prepares your SOAP note.
          </p>
        </header>

        <div className="grid lg:grid-cols-3 gap-5">
          <section className="card p-5 space-y-3">
            <div><label className="label">Patient label</label><input className="input" value={patient} onChange={(e) => setPatient(e.target.value)} placeholder="e.g. AH-245" /></div>
            <div>
              <label className="label">Condition</label>
              <select className="input" value={condId} onChange={(e) => { setCondId(e.target.value); setPhaseIdx(0); }}>
                {CONDITIONS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Protocol phase</label>
              <select className="input" value={phaseIdx} onChange={(e) => setPhaseIdx(Number(e.target.value))}>
                {protocol.phases.map((p, i) => <option key={p.name} value={i}>{i + 1}. {p.name} ({p.window})</option>)}
              </select>
            </div>
            <div>
              <label className="label">Session length: {duration} min</label>
              <input type="range" min={30} max={90} step={5} value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="w-full accent-[#2dd4bf]" />
            </div>
            <div>
              <label className="label">Available equipment</label>
              <div className="flex flex-wrap gap-1.5">
                {EQUIPMENT.map((eq) => (
                  <button key={eq} onClick={() => setEquipment((s) => ({ ...s, [eq]: !s[eq] }))} className={`chip ${equipment[eq] ? "!border-teal/60 !text-teal" : ""}`}>{eq}</button>
                ))}
              </div>
            </div>
            <button onClick={generate} disabled={busy} className="btn btn-primary w-full">🗓️ Generate session plan</button>
          </section>

          <section className="card p-5 lg:col-span-2 min-h-[420px]">
            {!plan && <p className="text-mute text-sm">Your timed session plan will appear here — blocks, dosage, SOAP note and precautions included.</p>}
            {plan && (
              <>
                <div className="md max-h-[62vh] overflow-y-auto pr-1 fade-up"><ReactMarkdown>{plan}</ReactMarkdown></div>
                <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-line">
                  <button onClick={save} className="btn btn-primary">💾 Save to records</button>
                  <button onClick={() => navigator.clipboard.writeText(plan)} className="btn btn-ghost">Copy</button>
                  <button onClick={() => { localStorage.setItem("ptm-handoff", JSON.stringify({ text: `Adapt this session plan for a more irritable patient:\n${plan.slice(0, 2000)}` })); window.location.href = "/assistant"; }} className="btn btn-ghost">✦ Adapt with Assistant</button>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
