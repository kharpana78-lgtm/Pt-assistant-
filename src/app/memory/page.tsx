"use client";

import { useCallback, useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import AppShell from "@/components/AppShell";

interface Memory {
  id: string; topic: string; kind: string; content: string; source: string | null; hits: number; createdAt: string;
}

const KIND_META: Record<string, { icon: string; label: string; color: string }> = {
  research: { icon: "🌐", label: "Web research", color: "text-teal border-teal/40 bg-teal/10" },
  link: { icon: "🔗", label: "Read link", color: "text-amber border-amber/40 bg-amber/10" },
  saved: { icon: "📌", label: "Saved by you", color: "text-mint border-mint/40 bg-mint/10" },
  session: { icon: "🗂️", label: "Saved session (chat deleted, knowledge kept)", color: "text-[#a78bfa] border-[#a78bfa]/40 bg-[#a78bfa]/10" },
  insight: { icon: "💡", label: "Clinical experience (learned from conversations)", color: "text-[#fbbf24] border-[#fbbf24]/40 bg-[#fbbf24]/10" },
};

export default function MemoryPage() {
  const [items, setItems] = useState<Memory[]>([]);
  const [q, setQ] = useState("");
  const [kindFilter, setKindFilter] = useState("all");
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async (query?: string) => {
    try {
      const res = await fetch(`/api/memories${query ? `?q=${encodeURIComponent(query)}` : ""}`);
      if (res.ok) setItems(((await res.json()).memories ?? []) as Memory[]);
    } catch { /* noop */ }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function remove(id: string) {
    await fetch(`/api/memories?id=${id}`, { method: "DELETE" });
    if (open === id) setOpen(null);
    load(q || undefined);
  }

  function askAbout(m: Memory) {
    localStorage.setItem("ptm-handoff", JSON.stringify({ text: `عندك معرفة محفوظة بعنوان «${m.topic}». اشرحها لي بالتفصيل وحدّثها لو محتاجة.` }));
    window.location.href = "/assistant";
  }

  return (
    <AppShell>
      <div className="p-5 lg:p-8 max-w-5xl mx-auto w-full">
        <header className="mb-6">
          <p className="text-teal text-xs font-bold tracking-[0.18em] uppercase mb-1">Assistant Memory</p>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">Everything the assistant has learned — forever yours</h1>
          <p className="text-mute text-sm mt-2 max-w-2xl">
            Every web research result, every link it read, and everything you told it to remember lives here in your
            private database. Ask the assistant about any topic and it answers instantly from this memory — no re-searching.
            Delete anything at any time: your knowledge, your control.
          </p>
        </header>

        <div className="flex flex-wrap items-center gap-2 mb-4">
          <input className="input !w-80" placeholder="Search memories…" value={q} onChange={(e) => { setQ(e.target.value); load(e.target.value || undefined); }} />
          <span className="text-mute text-xs ml-auto">{items.filter((i) => kindFilter === "all" || i.kind === kindFilter).length} stored knowledge item(s)</span>
        </div>
        <div className="flex flex-wrap gap-2 mb-5">
          {["all", "research", "link", "saved", "session", "insight"].map((k) => (
            <button key={k} onClick={() => setKindFilter(k)} className={`chip ${kindFilter === k ? "!border-teal/60 !text-teal" : ""}`}>
              {k === "all" ? "الكل" : `${KIND_META[k].icon} ${KIND_META[k].label}`}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {items.filter((m) => kindFilter === "all" || m.kind === kindFilter).map((m) => {
            const meta = KIND_META[m.kind] ?? KIND_META.saved;
            return (
              <article key={m.id} className="card p-4">
                <button className="w-full text-left" onClick={() => setOpen(open === m.id ? null : m.id)}>
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{meta.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{m.topic}</p>
                      <p className="text-[11px] text-mute">{new Date(m.createdAt).toLocaleString()} · {Math.round(m.content.length / 1000)}k chars</p>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border shrink-0 ${meta.color}`}>{meta.label}</span>
                    <span className="text-mute">{open === m.id ? "−" : "+"}</span>
                  </div>
                </button>
                {open === m.id && (
                  <div className="mt-4 pt-4 border-t border-line fade-up">
                    <div className="md max-h-[50vh] overflow-y-auto pr-1"><ReactMarkdown>{m.content}</ReactMarkdown></div>
                    {m.source && <p className="text-[11px] text-mute mt-2 truncate">Source: {m.source}</p>}
                    <div className="flex flex-wrap gap-2 mt-4">
                      <button className="btn btn-primary" onClick={() => askAbout(m)}>✦ Ask the assistant about this</button>
                      <button className="btn btn-ghost" onClick={() => navigator.clipboard.writeText(m.content)}>Copy</button>
                      <button className="btn btn-danger" onClick={() => remove(m.id)}>Forget</button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
          {items.length === 0 && (
            <div className="card p-10 text-center text-mute">
              <p className="text-3xl mb-2">🧠</p>
              <p className="text-sm max-w-md mx-auto">
                Memory is empty. Ask the assistant to research anything or paste a link — it learns and stores it here automatically. Or say “احفظ” after any answer to pin it.
              </p>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
