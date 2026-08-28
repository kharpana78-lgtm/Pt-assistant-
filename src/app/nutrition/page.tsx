"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import AppShell from "@/components/AppShell";
import { DISEASE_OPTIONS } from "@/lib/knowledge/nutrition";

export default function NutritionPage() {
  const [form, setForm] = useState({ age: "30", sex: "male", heightCm: "175", weightKg: "80", activity: "moderate", goal: "cut" });
  const [conditions, setConditions] = useState<string[]>([]);
  const [result, setResult] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function set(k: string, v: string) { setForm((f) => ({ ...f, [k]: v })); }

  async function compute() {
    setBusy(true);
    setResult(null);
    try {
      const payload = {
        age: Number(form.age), sex: form.sex, heightCm: Number(form.heightCm), weightKg: Number(form.weightKg),
        activity: form.activity, goal: form.goal, conditions,
      };
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: `Nutrition plan request: ${form.goal} for ${form.sex}, ${form.age}y, ${form.heightCm}cm, ${form.weightKg}kg`, nutritionPayload: payload }),
      });
      const data = await res.json();
      setResult(data.markdown ?? "Failed.");
      if (data.markdown) {
        await fetch("/api/records", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ kind: "nutrition", title: `Nutrition plan — ${form.goal} (${form.heightCm}cm/${form.weightKg}kg)`, data: { payload, result: data.markdown } }),
        });
      }
    } catch {
      setResult("⚠️ Connection error.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell>
      <div className="p-5 lg:p-8 max-w-6xl mx-auto w-full">
        <header className="mb-6">
          <p className="text-teal text-xs font-bold tracking-[0.18em] uppercase mb-1">Clinical Nutrition Engine</p>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">Body composition → precision meal plans</h1>
          <p className="text-mute text-sm mt-2 max-w-2xl">
            BMI, BMR and TDEE via Mifflin-St Jeor, macro splits, 7-day meal plan and condition-aware adjustments
            (OA, stroke, Parkinson&apos;s, SCI, fracture healing…). For patients and for yourself.
          </p>
        </header>

        <div className="grid lg:grid-cols-3 gap-5">
          <section className="card p-5 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Age</label><input className="input" type="number" value={form.age} onChange={(e) => set("age", e.target.value)} /></div>
              <div>
                <label className="label">Sex</label>
                <select className="input" value={form.sex} onChange={(e) => set("sex", e.target.value)}>
                  <option value="male">Male</option><option value="female">Female</option>
                </select>
              </div>
              <div><label className="label">Height (cm)</label><input className="input" type="number" value={form.heightCm} onChange={(e) => set("heightCm", e.target.value)} /></div>
              <div><label className="label">Weight (kg)</label><input className="input" type="number" value={form.weightKg} onChange={(e) => set("weightKg", e.target.value)} /></div>
            </div>
            <div>
              <label className="label">Activity level</label>
              <select className="input" value={form.activity} onChange={(e) => set("activity", e.target.value)}>
                <option value="sedentary">Sedentary (desk, no training)</option>
                <option value="light">Light (1-3 sessions/wk)</option>
                <option value="moderate">Moderate (3-5 sessions/wk)</option>
                <option value="active">Active (6-7 sessions/wk)</option>
                <option value="athlete">Athlete (2x/day)</option>
              </select>
            </div>
            <div>
              <label className="label">Goal</label>
              <div className="grid grid-cols-3 gap-2">
                {[["cut", "تنشيف Cut"], ["maintain", "تثبيت Maintain"], ["bulk", "تضخيم Bulk"]].map(([v, l]) => (
                  <button key={v} onClick={() => set("goal", v)} className={`chip justify-center ${form.goal === v ? "!border-teal/60 !text-teal" : ""}`}>{l}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Medical conditions (reshape the whole plan)</label>
              <div className="flex flex-wrap gap-1.5">
                {DISEASE_OPTIONS.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => setConditions((s) => (s.includes(d.id) ? s.filter((x) => x !== d.id) : [...s, d.id]))}
                    className={`chip ${conditions.includes(d.id) ? "!border-amber/60 !text-amber" : ""}`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
            <button onClick={compute} disabled={busy} className="btn btn-primary w-full mt-2">{busy ? "Computing…" : "🍽️ Generate full plan"}</button>
            <p className="text-mute/70 text-xs leading-relaxed">
              Plans are saved to your clinical records. Ask the assistant to adapt any plan for diabetes, hypertension or injury healing.
            </p>
          </section>

          <section className="card p-5 lg:col-span-2 min-h-[420px]">
            {!result && !busy && (
              <div className="text-mute text-sm leading-relaxed space-y-2">
                <h2 className="font-display font-bold text-ink">How the engine works</h2>
                <p>1️⃣ BMI classification (WHO cutoffs)</p>
                <p>2️⃣ BMR via Mifflin-St Jeor — the most validated equation</p>
                <p>3️⃣ TDEE with activity multipliers</p>
                <p>4️⃣ Goal adjustment: −450 kcal cutting / +350 kcal bulking</p>
                <p>5️⃣ Macros: 1.7-2.0 g/kg protein, 28% fat, carbs fill the rest</p>
                <p>6️⃣ 7-day meal plan with Egyptian-friendly options + weekly recheck rule (0.5-1% body weight/week)</p>
              </div>
            )}
            {busy && <p className="text-mute text-sm">Crunching the numbers…</p>}
            {result && <div className="md max-h-[70vh] overflow-y-auto pr-1 fade-up"><ReactMarkdown>{result}</ReactMarkdown></div>}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
