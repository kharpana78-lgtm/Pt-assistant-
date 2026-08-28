"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import AppShell from "@/components/AppShell";

const FIELDS: Array<{ key: string; label: string; type: "text" | "number" | "select" | "textarea"; options?: string[]; placeholder?: string }> = [
  { key: "label", label: "Patient code / name", type: "text", placeholder: "e.g. AH-245" },
  { key: "age", label: "Age", type: "number", placeholder: "45" },
  { key: "sex", label: "Sex", type: "select", options: ["male", "female"] },
  { key: "height", label: "Height (cm)", type: "number", placeholder: "172" },
  { key: "weight", label: "Weight (kg)", type: "number", placeholder: "80" },
  { key: "pain", label: "Pain (0-10)", type: "number", placeholder: "6" },
  { key: "duration", label: "Duration", type: "text", placeholder: "3 weeks" },
  { key: "complaint", label: "Chief complaint", type: "textarea", placeholder: "Knee pain since a twisting injury, giving-way episodes…" },
  { key: "mechanism", label: "Mechanism / onset", type: "text", placeholder: "Twisting while playing football" },
  { key: "history", label: "Medical history & medications", type: "textarea", placeholder: "HTN on amlodipine, DM type 2…" },
  { key: "goals", label: "Patient goals", type: "text", placeholder: "Return to running" },
];

export default function CasesPage() {
  const [form, setForm] = useState<Record<string, string>>({ sex: "male" });
  const [result, setResult] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function set(key: string, v: string) {
    setForm((f) => ({ ...f, [key]: v }));
  }

  async function analyze() {
    setBusy(true);
    setResult(null);
    try {
      const payload: Record<string, string> = {};
      for (const f of FIELDS) if (form[f.key]?.trim()) payload[f.key] = form[f.key].trim();
      const summary = Object.entries(payload).map(([k, v]) => `${k}: ${v}`).join(", ");
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: `Structured case intake — ${summary.slice(0, 200)}`, casePayload: payload }),
      });
      const data = await res.json();
      setResult(data.markdown ?? "Analysis failed.");
      if (data.markdown) {
        await fetch("/api/records", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ kind: "case", title: payload.label || payload.complaint?.slice(0, 60) || "Case analysis", data: { payload, result: data.markdown } }),
        });
      }
    } catch {
      setResult("⚠️ Connection error — try again.");
    } finally {
      setBusy(false);
    }
  }

  function continueInAssistant() {
    if (!result) return;
    localStorage.setItem("ptm-handoff", JSON.stringify({ text: "Continue working on my last case: refine the home program and give me the SOAP note." }));
    window.location.href = "/assistant";
  }

  return (
    <AppShell>
      <div className="p-5 lg:p-8 max-w-6xl mx-auto w-full">
        <header className="mb-6">
          <p className="text-teal text-xs font-bold tracking-[0.18em] uppercase mb-1">Case Analyzer</p>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">Structured patient intake → full clinical program</h1>
          <p className="text-mute text-sm mt-2 max-w-2xl">
            Fill what you know. The engine screens red flags, scores differential diagnoses, selects assessments,
            builds the phased protocol and adds nutrition guidance — all in one report.
          </p>
        </header>

        <div className="grid lg:grid-cols-2 gap-5">
          <section className="card p-5">
            <div className="grid grid-cols-2 gap-3">
              {FIELDS.filter((f) => f.type !== "textarea").map((f) => (
                <div key={f.key} className={f.key === "complaint" ? "col-span-2" : ""}>
                  <label className="label">{f.label}</label>
                  {f.type === "select" ? (
                    <select className="input" value={form[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)}>
                      {f.options!.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input className="input" type={f.type} value={form[f.key] ?? ""} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} />
                  )}
                </div>
              ))}
            </div>
            {FIELDS.filter((f) => f.type === "textarea").map((f) => (
              <div key={f.key} className="mt-3">
                <label className="label">{f.label}</label>
                <textarea className="input resize-none" rows={2} value={form[f.key] ?? ""} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} />
              </div>
            ))}
            <button onClick={analyze} disabled={busy} className="btn btn-primary w-full mt-5">
              {busy ? "Reasoning through the case…" : "🩺 Run full analysis"}
            </button>
          </section>

          <section className="card p-5 min-h-[400px]">
            {!result && !busy && (
              <div className="text-mute text-sm leading-relaxed">
                <h2 className="font-display font-bold text-ink mb-3">What you&apos;ll get back</h2>
                <ul className="space-y-2">
                  <li>🚨 Automatic red-flag screening with referral guidance</li>
                  <li>🧠 Ranked differential diagnosis with matched clinical cues</li>
                  <li>📋 Recommended assessments with Arabic step-by-step procedures</li>
                  <li>🗓️ Complete phased treatment protocol with progression criteria</li>
                  <li>🍽️ Nutrition layer (BMI computed automatically)</li>
                  <li>📝 Follow-up &amp; documentation plan</li>
                </ul>
              </div>
            )}
            {busy && (
              <div className="flex items-center gap-2 text-mute text-sm">
                <span className="thinking-dot w-2 h-2 rounded-full bg-teal inline-block" />
                <span className="thinking-dot w-2 h-2 rounded-full bg-teal inline-block" />
                <span className="thinking-dot w-2 h-2 rounded-full bg-teal inline-block" />
                <span className="ml-2">Screening → differential scoring → protocol assembly…</span>
              </div>
            )}
            {result && (
              <>
                <div className="md max-h-[65vh] overflow-y-auto pr-1"><ReactMarkdown>{result}</ReactMarkdown></div>
                <div className="flex gap-2 mt-4 pt-3 border-t border-line">
                  <button onClick={continueInAssistant} className="btn btn-primary flex-1">✦ Continue in Assistant</button>
                  <button onClick={() => navigator.clipboard.writeText(result)} className="btn btn-ghost">Copy</button>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
