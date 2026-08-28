"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import AppShell from "@/components/AppShell";

interface Hit { kind: string; title: string; sub: string; ask: string }
interface Group { label: string; icon: string; hits: Hit[] }

function SearchInner() {
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [groups, setGroups] = useState<Group[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    if (q.trim().length < 2) { setGroups([]); setTotal(null); return; }
    timer.current = setTimeout(async () => {
      setBusy(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q.trim())}`);
        const d = await res.json();
        setGroups(d.groups ?? []);
        setTotal(d.total ?? 0);
      } catch { setGroups([]); setTotal(0); }
      setBusy(false);
    }, 250);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [q]);

  function askAssistant(ask: string) {
    localStorage.setItem("ptm-handoff", JSON.stringify({ text: ask }));
    window.location.href = "/assistant";
  }

  return (
    <AppShell>
      <div className="p-5 lg:p-8 max-w-4xl mx-auto w-full">
        <header className="mb-6">
          <p className="text-teal text-xs font-bold tracking-[0.18em] uppercase mb-1">Universal Search</p>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">ابحث في كل حاجة في الموقع</h1>
          <p className="text-mute text-sm mt-2">
            بحث واحد يغطي: الحالات · الموسوعة (404 موضوع) · التقييمات · البروتوكولات · التمارين · التقنيات (ومنها الرازي) · القاموس · الاختصارات · الأدوية · أحدث الأدلة — وكل نتيجة فيها زر يفتحها في المساعد.
          </p>
        </header>

        <div className="relative mb-6">
          <input
            className="input !py-3 !text-base"
            placeholder="اكتب أي حاجة: خشونة، موليجان، تمرين الجسر، TENS، نفق رسغي…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoFocus
          />
          {busy && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-mute text-sm">⏳</span>}
        </div>

        {total !== null && (
          <p className="text-mute text-sm mb-4">{busy ? "بيدور…" : `${total} نتيجة في ${groups.length} قسم`}</p>
        )}

        <div className="space-y-6">
          {groups.map((g) => (
            <section key={g.label}>
              <h2 className="font-display font-bold text-sm mb-2">{g.icon} {g.label}</h2>
              <div className="space-y-2">
                {g.hits.map((h) => (
                  <article key={h.title} className="card card-hover p-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-sm leading-snug">{h.title}</p>
                        <p className="text-xs text-mute mt-1 leading-relaxed">{h.sub}</p>
                      </div>
                      <button onClick={() => askAssistant(h.ask)} className="btn btn-primary text-xs shrink-0">✦ اسأل المساعد</button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
          {total === 0 && !busy && q.trim().length >= 2 && (
            <div className="card p-8 text-center">
              <p className="text-mute text-sm mb-3">مفيش نتيجة في المكتبة الداخلية — بس المساعد يقدر يبحث في الويب وPEDro وCORE وOpenAlex ويحفظها في ذاكرته.</p>
              <button onClick={() => askAssistant(`ابحث عن أحدث أبحاث: ${q}`)} className="btn btn-primary">🌐 ابحث في المصادر الخارجية</button>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<AppShell><div className="p-8 text-mute">Loading…</div></AppShell>}>
      <SearchInner />
    </Suspense>
  );
}
