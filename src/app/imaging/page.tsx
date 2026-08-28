"use client";

import { useMemo, useRef, useState } from "react";
import AppShell from "@/components/AppShell";
import { REGIONS } from "@/lib/knowledge/imaging";

interface ImageStats {
  name: string;
  width: number;
  height: number;
  meanDensity: number; // 0-100 (inverted brightness, X-ray style)
  contrast: number;
  asymmetry: number; // left vs right half difference %
  preview: string;
}

/** Finding → likely diagnoses with weights (drives the impression engine). */
const IMPRESSIONS: Record<string, Array<{ dx: string; ar: string; w: number; plan: string }>> = {
  "jsn": [{ dx: "Knee Osteoarthritis", ar: "خشونة الركبة", w: 9, plan: "GLA:D exercise program + weight management; unloader brace if unicompartmental." }],
  "osteophytes": [{ dx: "Osteoarthritis", ar: "خشونة المفصل", w: 8, plan: "Strength + aerobic program; flare-management rules." }],
  "effusion": [{ dx: "Acute joint injury / hemarthrosis", ar: "إصابة حادة / ارتشاح دموي", w: 8, plan: "Protect, compression, rule out ACL/fracture with MRI before loading." }],
  "fracture": [{ dx: "Fracture", ar: "كسر", w: 10, plan: "Orthopedic referral; rehab respects fixation & weight-bearing orders." }],
  "acl-mri": [{ dx: "ACL Tear", ar: "قطع الرباط الصليبي الأمامي", w: 10, plan: "Prehab → reconstruction decision; 9-12 month RTS pathway." }],
  "meniscus-mri": [{ dx: "Meniscal Tear", ar: "تمزق غضروفي", w: 9, plan: "Conservative loading first unless locking; correlate with McMurray." }],
  "bme": [{ dx: "Bone marrow edema / overload", ar: "ارتشاح نخاعي / حمل زائد", w: 6, plan: "Reduce impact 2-4 weeks then progressive reloading." }],
  "ddh": [{ dx: "Degenerative disc disease", ar: "تنكس غضروفي", w: 5, plan: "Treat the patient, not the scan — active therapy first." }],
  "bulge": [{ dx: "Disc herniation", ar: "انزلاق غضروفي", w: 8, plan: "Directional preference (McKenzie) + stay active; screen radicular signs." }],
  "stenosis": [{ dx: "Spinal canal stenosis", ar: "ضيق القناة الشوكية", w: 8, plan: "Flexion-biased program; avoid extension loading." }],
  "spondy": [{ dx: "Spondylolisthesis", ar: "انزلاق فقاري", w: 8, plan: "Stabilization focus; no hyperextension in high grades." }],
  "compression": [{ dx: "Compression fracture", ar: "كسر انضغاطي", w: 9, plan: "Osteoporosis screen; graded mobilization, avoid loaded flexion." }],
  "cuff-tear": [{ dx: "Rotator cuff tear", ar: "قطع الكمة المدورة", w: 9, plan: "Degenerative → structured loading first; acute traumatic full-thickness → surgical consult." }],
  "calcific": [{ dx: "Calcific tendinopathy", ar: "اعتلال وتري تكلسي", w: 7, plan: "Shockwave candidate; continue isometric loading." }],
  "acromion-iii": [{ dx: "Subacromial impingement", ar: "تصادم تحت الأخرمي", w: 6, plan: "Scapular control + subacromial space strategies." }],
  "hill-sachs": [{ dx: "Glenohumeral instability", ar: "عدم ثبات الكتف", w: 8, plan: "Dynamic stabilizer program post-dislocation." }],
  "atfl": [{ dx: "Lateral ankle sprain", ar: "التواء الكاحل", w: 9, plan: "POLICE → early proprioception; grade-dependent protection." }],
  "achilles-mri": [{ dx: "Achilles tendinopathy", ar: "اعتلال وتر أكيلس", w: 8, plan: "Load management (heavy slow resistance); no local steroid." }],
  "plantar": [{ dx: "Plantar fasciopathy", ar: "التهاب اللفافة الأخمصية", w: 8, plan: "Rathleff high-load protocol + taping." }],
  "ischemic": [{ dx: "Ischemic stroke", ar: "جلطة دماغية إقفارية", w: 10, plan: "Early mobilization 24-48h per stability; task-specific high-repetition practice." }],
  "hemorrhagic": [{ dx: "Hemorrhagic stroke", ar: "جلطة نزفية", w: 10, plan: "Slower progression per neurosurgical clearance; BP priority." }],
  "mass": [{ dx: "Space-occupying lesion", ar: "أورام", w: 9, plan: "Oncology coordination; fatigue-aware programming; seizure precautions." }],
  "cord-signal": [{ dx: "Cervical myelopathy", ar: "اعتلال النخاع العنقي", w: 10, plan: "URGENT spine referral — no manipulation; screen gait & hand function." }],
  "foraminal": [{ dx: "Cervical radiculopathy", ar: "انضغاط جذري عنقي", w: 8, plan: "Traction + directional exercises; dermatome mapping." }],
  "whiplash": [{ dx: "Whiplash-associated disorder", ar: "إصابة تسارعية للرقبة", w: 6, plan: "Early active mobility beats collar rest." }],
};

export default function ImagingPage() {
  const [regionId, setRegionId] = useState(REGIONS[0].id);
  const [modality, setModality] = useState(REGIONS[0].modalities[0]);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [notes, setNotes] = useState("");
  const [savedMsg, setSavedMsg] = useState("");
  const [img, setImg] = useState<ImageStats | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const region = useMemo(() => REGIONS.find((r) => r.id === regionId)!, [regionId]);

  function pickRegion(id: string) {
    setRegionId(id);
    const r = REGIONS.find((x) => x.id === id)!;
    setModality(r.modalities[0]);
    setChecked({});
    setNotes("");
  }

  async function handleImage(file: File) {
    if (!file.type.startsWith("image/")) { alert("Upload an image file (X-ray, MRI or CT slice)."); return; }
    setAnalyzing(true);
    try {
      const url = URL.createObjectURL(file);
      const image = await loadImage(url);
      const scale = 256 / Math.max(image.width, image.height);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let sum = 0, sumSq = 0, leftSum = 0, rightSum = 0, leftN = 0, rightN = 0;
      const n = canvas.width * canvas.height;
      for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
          const i = (y * canvas.width + x) * 4;
          const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          const density = 255 - lum; // X-ray style: bone = bright on film = dense
          sum += density; sumSq += density * density;
          if (x < canvas.width / 2) { leftSum += density; leftN++; } else { rightSum += density; rightN++; }
        }
      }
      const mean = sum / n;
      const variance = sumSq / n - mean * mean;
      const asym = Math.abs(leftSum / Math.max(1, leftN) - rightSum / Math.max(1, rightN));
      setImg({
        name: file.name,
        width: image.width, height: image.height,
        meanDensity: Math.round((mean / 255) * 100),
        contrast: Math.round(Math.sqrt(Math.max(0, variance))),
        asymmetry: Math.round((asym / 255) * 1000) / 10,
        preview: url,
      });
    } catch {
      alert("Couldn't process this image.");
    } finally {
      setAnalyzing(false);
    }
  }

  const selected = region.findings.filter((f) => checked[f.id]);
  const impression = useMemo(() => {
    const score = new Map<string, { ar: string; w: number; plan: string }>();
    for (const f of selected) {
      for (const d of IMPRESSIONS[f.id] ?? []) {
        const cur = score.get(d.dx);
        if (!cur || d.w > cur.w) score.set(d.dx, { ar: d.ar, w: d.w, plan: d.plan });
      }
    }
    return Array.from(score.entries()).sort((a, b) => b[1].w - a[1].w);
  }, [selected]);

  function buildReport(): string {
    return [
      `IMAGING CO-READ REPORT — ${region.name} (${modality})`,
      img ? `IMAGE: ${img.name} (${img.width}×${img.height}px) — mean density ${img.meanDensity}%, contrast ${img.contrast}, L/R asymmetry ${img.asymmetry}%${img.asymmetry > 8 ? " ⚠️ notable asymmetry — compare sides clinically" : ""}` : "IMAGE: none attached.",
      `Systematic review: ${region.systematic.join(" → ")}`,
      selected.length > 0 ? `FINDINGS:\n${selected.map((f) => `- ${f.label}: ${f.implication}`).join("\n")}` : "FINDINGS: none flagged.",
      impression.length > 0 ? `AI IMPRESSION (ranked):\n${impression.map(([dx, d], i) => `${i + 1}. ${dx} (${d.ar}) — confidence ${d.w * 10}%. ${d.plan}`).join("\n")}` : "",
      notes ? `NOTES: ${notes}` : "",
      "Clinical correlation required before program design.",
    ].filter(Boolean).join("\n");
  }

  async function saveReport() {
    const res = await fetch("/api/records", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "imaging", title: `${region.name} ${modality} — ${selected.length || "no"} findings${img ? " + image" : ""}`, data: { report: buildReport(), region: region.id, modality, findings: selected.map((s) => s.id), imageStats: img ? { name: img.name, width: img.width, height: img.height, meanDensity: img.meanDensity, asymmetry: img.asymmetry } : null } }),
    });
    if (res.ok) setSavedMsg("✅ Report saved to your clinical records.");
  }

  function discuss() {
    localStorage.setItem("ptm-handoff", JSON.stringify({ text: `Review my imaging report:\n${buildReport()}\n\nGive me the rehab implications, the starting protocol, and what to re-check in 2 weeks.` }));
    window.location.href = "/assistant";
  }

  return (
    <AppShell>
      <div className="p-5 lg:p-8 max-w-6xl mx-auto w-full">
        <header className="mb-6">
          <p className="text-teal text-xs font-bold tracking-[0.18em] uppercase mb-1">Imaging Workstation</p>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">Upload the film. Co-read it. Get the impression.</h1>
          <p className="text-mute text-sm mt-2 max-w-2xl">
            Attach the X-ray / MRI / CT image — the workstation measures it (density, contrast, left-right symmetry),
            then walks you through the systematic reading order. Flag what you see and the impression engine ranks
            likely diagnoses with the matching rehab pathway.
          </p>
        </header>

        <div className="flex flex-wrap gap-2 mb-5">
          {REGIONS.map((r) => (
            <button key={r.id} onClick={() => pickRegion(r.id)} className={`chip ${r.id === regionId ? "!border-teal/60 !text-teal" : ""}`}>{r.name}</button>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-5">
          {/* Left: image + reading order */}
          <section className="card p-5">
            <h2 className="font-display font-bold mb-3">1 · Attach &amp; measure the image</h2>
            <input ref={fileRef} type="file" hidden accept="image/*" onChange={(e) => e.target.files?.[0] && handleImage(e.target.files[0])} />
            {!img ? (
              <button onClick={() => fileRef.current?.click()} className="w-full rounded-xl border border-dashed border-line2 hover:border-teal p-8 text-center transition">
                <span className="text-3xl block mb-2">🩻</span>
                <span className="text-sm font-semibold">{analyzing ? "Measuring the image…" : "Upload X-ray / MRI / CT image"}</span>
                <span className="block text-mute text-xs mt-1">JPG, PNG, WEBP — processed on-device, never leaves your session</span>
              </button>
            ) : (
              <div className="fade-up">
                <div className="relative rounded-xl overflow-hidden border border-line bg-black">
                  <img src={img.preview} alt={img.name} className="w-full max-h-64 object-contain" />
                  <button onClick={() => setImg(null)} className="absolute top-2 right-2 btn btn-danger px-2 py-1 text-xs">✕</button>
                </div>
                <div className="grid grid-cols-4 gap-2 mt-3 text-center">
                  {[
                    [`${img.width}×${img.height}`, "pixels"],
                    [`${img.meanDensity}%`, "mean density"],
                    [`${img.contrast}`, "contrast"],
                    [`${img.asymmetry}%`, "L/R asymmetry"],
                  ].map(([v, l]) => (
                    <div key={l} className="rounded-lg border border-line bg-panel2 p-2">
                      <p className="font-display font-bold text-teal text-sm">{v}</p>
                      <p className="text-[10px] text-mute">{l}</p>
                    </div>
                  ))}
                </div>
                {img.asymmetry > 8 && <p className="text-amber text-xs mt-2">⚠️ Notable left-right asymmetry — compare both sides clinically (effusion, muscle wasting, or positioning).</p>}
              </div>
            )}

            <h3 className="font-display font-bold mt-5 mb-2 text-sm">Reading order</h3>
            <ol className="space-y-1.5 text-xs text-mute">
              {region.systematic.map((s, i) => (
                <li key={i} className="flex gap-2"><span className="text-teal font-bold">{i + 1}.</span>{s}</li>
              ))}
            </ol>
            <div className="flex gap-2 mt-3">
              {region.modalities.map((m) => (
                <button key={m} onClick={() => setModality(m)} className={`chip ${m === modality ? "!border-teal/60 !text-teal" : ""}`}>{m}</button>
              ))}
            </div>
          </section>

          {/* Right: findings + impression */}
          <section className="card p-5">
            <h2 className="font-display font-bold mb-3">2 · Flag what you see</h2>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {region.findings.map((f) => (
                <label key={f.id} className={`flex items-start gap-3 rounded-lg border p-3 cursor-pointer transition ${checked[f.id] ? "border-teal/50 bg-teal/5" : "border-line hover:border-line2"}`}>
                  <input type="checkbox" className="mt-1 accent-[#2dd4bf]" checked={!!checked[f.id]} onChange={(e) => setChecked((c) => ({ ...c, [f.id]: e.target.checked }))} />
                  <span>
                    <span className="block text-sm font-semibold">{f.label}</span>
                    {checked[f.id] && <span className="block text-xs text-mute mt-1">{f.implication}</span>}
                  </span>
                </label>
              ))}
            </div>

            {impression.length > 0 && (
              <div className="mt-4 rounded-xl border border-teal/30 bg-teal/5 p-4 fade-up">
                <p className="font-display font-bold text-teal text-sm mb-2">🧠 AI Impression — ranked differentials</p>
                <div className="space-y-2">
                  {impression.slice(0, 4).map(([dx, d]) => (
                    <div key={dx}>
                      <div className="flex justify-between text-xs mb-0.5">
                        <span className="font-semibold">{dx} <span className="text-mute">· {d.ar}</span></span>
                        <span className="text-teal">{d.w * 10}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-panel2 overflow-hidden"><div className="h-full bg-teal rounded-full" style={{ width: `${d.w * 10}%` }} /></div>
                      <p className="text-[11px] text-mute mt-0.5">{d.plan}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <label className="label mt-4">Your notes / radiologist impression</label>
            <textarea className="input resize-none" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Paste impression text here…" />
            <div className="flex flex-wrap gap-2 mt-4">
              <button onClick={saveReport} className="btn btn-primary">💾 Save report</button>
              <button onClick={discuss} className="btn btn-ghost">✦ Discuss with Assistant</button>
              <button onClick={() => navigator.clipboard.writeText(buildReport())} className="btn btn-ghost">Copy</button>
            </div>
            {savedMsg && <p className="text-mint text-xs mt-3">{savedMsg}</p>}
            <p className="text-mute/60 text-[10px] mt-3 leading-relaxed">
              Decision-support only: the impression engine ranks from YOUR flagged findings + image measurements and never replaces radiologist or physician judgment.
            </p>
          </section>
        </div>
      </div>
    </AppShell>
  );
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}
