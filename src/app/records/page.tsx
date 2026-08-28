"use client";

import { useCallback, useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import AppShell from "@/components/AppShell";

interface ClinicalRecord {
  id: string;
  kind: string;
  title: string;
  data: Record<string, unknown>;
  createdAt: string;
}

const KIND_META: Record<string, { icon: string; label: string; color: string }> = {
  case: { icon: "🩺", label: "Case analysis", color: "text-teal border-teal/40 bg-teal/10" },
  imaging: { icon: "🩻", label: "Imaging report", color: "text-amber border-amber/40 bg-amber/10" },
  nutrition: { icon: "🍽️", label: "Nutrition plan", color: "text-mint border-mint/40 bg-mint/10" },
  protocol: { icon: "🗓️", label: "Protocol", color: "text-[#a78bfa] border-[#a78bfa]/40 bg-[#a78bfa]/10" },
};
/** Internal system records hidden from the doctor's view. */
const INTERNAL_KINDS = ["telegram_acl", "tg_voice", "security_2fa", "security_log", "diagnostics"];

export default function RecordsPage() {
  const [records, setRecords] = useState<ClinicalRecord[]>([]);
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/records");
      if (res.ok) {
        const all = ((await res.json()).records ?? []) as ClinicalRecord[];
        setRecords(all.filter((r) => !INTERNAL_KINDS.includes(r.kind)));
      }
    } catch { /* noop */ }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function remove(id: string) {
    await fetch(`/api/records?id=${id}`, { method: "DELETE" });
    if (open === id) setOpen(null);
    load();
  }

  function continueInAssistant(r: ClinicalRecord) {
    const content = (r.data.result as string) ?? (r.data.report as string) ?? "";
    localStorage.setItem("ptm-handoff", JSON.stringify({ text: `Here is a saved record titled “${r.title}”:\n${content.slice(0, 3000)}\n\nReview it and suggest the next clinical steps.` }));
    window.location.href = "/assistant";
  }

  const shown = records.filter((r) => filter === "all" || r.kind === filter);

  return (
    <AppShell>
      <div className="p-5 lg:p-8 max-w-5xl mx-auto w-full">
        <header className="mb-5">
          <p className="text-teal text-xs font-bold tracking-[0.18em] uppercase mb-1">Clinical Records</p>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">Every analysis, report &amp; plan — archived</h1>
          <p className="text-mute text-sm mt-2 max-w-2xl">
            Case analyses, imaging co-read reports and nutrition plans you generated are saved here permanently.
            Open any record, reuse it, or hand it to the assistant to continue the work.
          </p>
        </header>

        <div className="flex flex-wrap gap-2 mb-5">
          {["all", ...Object.keys(KIND_META)].map((k) => {
            const count = k === "all" ? records.length : records.filter((r) => r.kind === k).length;
            return (
              <button key={k} onClick={() => setFilter(k)} className={`chip ${filter === k ? "!border-teal/60 !text-teal" : ""}`}>
                {k === "all" ? `All (${count})` : `${KIND_META[k].icon} ${KIND_META[k].label} (${count})`}
              </button>
            );
          })}
        </div>

        <div className="space-y-3">
          {shown.map((r) => {
            const meta = KIND_META[r.kind] ?? KIND_META.protocol;
            const markdown = (r.data.result as string) ?? "";
            const report = (r.data.report as string) ?? "";
            return (
              <article key={r.id} className="card p-4">
                <button className="w-full text-left" onClick={() => setOpen(open === r.id ? null : r.id)}>
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{meta.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{r.title}</p>
                      <p className="text-[11px] text-mute">{new Date(r.createdAt).toLocaleString()}</p>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${meta.color}`}>{meta.label}</span>
                    <span className="text-mute">{open === r.id ? "−" : "+"}</span>
                  </div>
                </button>
                {open === r.id && (
                  <div className="mt-4 pt-4 border-t border-line fade-up">
                    {markdown && <div className="md max-h-[55vh] overflow-y-auto pr-1"><ReactMarkdown>{markdown}</ReactMarkdown></div>}
                    {!markdown && report && <pre className="text-xs text-mute whitespace-pre-wrap max-h-[55vh] overflow-y-auto">{report}</pre>}
                    <div className="flex flex-wrap gap-2 mt-4">
                      <button className="btn btn-primary" onClick={() => continueInAssistant(r)}>✦ Continue in Assistant</button>
                      <button className="btn btn-ghost" onClick={() => navigator.clipboard.writeText(markdown || report)}>Copy</button>
                      <button className="btn btn-danger" onClick={() => remove(r.id)}>Delete</button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
          {shown.length === 0 && (
            <div className="card p-10 text-center text-mute">
              <p className="text-3xl mb-2">🗂️</p>
              <p className="text-sm">No records yet — run a case analysis, imaging co-read or nutrition plan and it lands here automatically.</p>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
