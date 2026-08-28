"use client";

import { useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import { CONDITIONS } from "@/lib/knowledge/conditions";
import { TECHNIQUES, RAZI_METHOD, techniquesForRegion } from "@/lib/knowledge/techniques";

const TECH_COLORS = ["#2dd4bf", "#f0b429", "#a78bfa", "#34d399", "#f87171", "#60a5fa", "#f472b6", "#facc15", "#4ade80", "#fb923c", "#c084fc", "#38bdf8", "#e879f9"];

export default function GraphPage() {
  const [hover, setHover] = useState<string | null>(null);

  const graph = useMemo(() => {
    const techniques = [...TECHNIQUES, RAZI_METHOD];
    const W = 1000, H = 1000, cx = W / 2, cy = H / 2;
    const techNodes = techniques.map((t, i) => {
      const ang = (i / techniques.length) * Math.PI * 2 - Math.PI / 2;
      return { ...t, x: cx + Math.cos(ang) * 200, y: cy + Math.sin(ang) * 200, color: TECH_COLORS[i % TECH_COLORS.length] };
    });
    const condNodes = CONDITIONS.map((c, i) => {
      const ang = (i / CONDITIONS.length) * Math.PI * 2 - Math.PI / 2;
      return { ...c, x: cx + Math.cos(ang) * 430, y: cy + Math.sin(ang) * 430 };
    });
    const edges: Array<{ x1: number; y1: number; x2: number; y2: number; color: string; key: string }> = [];
    condNodes.forEach((c) => {
      const fits = techniquesForRegion(`${c.name} ${c.id}`).slice(0, 3);
      fits.forEach((t) => {
        const tn = techNodes.find((n) => n.id === t.id);
        if (tn) edges.push({ x1: c.x, y1: c.y, x2: tn.x, y2: tn.y, color: tn.color, key: `${c.id}-${t.id}` });
      });
    });
    return { techNodes, condNodes, edges };
  }, []);

  function askAssistant(q: string) {
    localStorage.setItem("ptm-handoff", JSON.stringify({ text: q }));
    window.location.href = "/assistant";
  }

  return (
    <AppShell>
      <div className="p-5 lg:p-8 max-w-6xl mx-auto w-full">
        <header className="mb-5">
          <p className="text-teal text-xs font-bold tracking-[0.18em] uppercase mb-1">Knowledge Graph</p>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">خريطة المعرفة الحية</h1>
          <p className="text-mute text-sm mt-2">
            {CONDITIONS.length} حالة مرتبطة تلقائياً بالتقنيات المناسبة ليها. دوس على أي حالة أو تقنية عشان المساعد يفتحلك ملفها.
          </p>
        </header>

        <div className="card p-2 overflow-auto">
          <svg viewBox="0 0 1000 1000" className="w-full min-w-[700px]" style={{ maxHeight: "78vh" }}>
            {/* edges */}
            {graph.edges.map((e) => (
              <line
                key={e.key}
                x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2}
                stroke={e.color}
                strokeOpacity={hover && e.key.startsWith(hover.split("|")[0]) ? 0.8 : 0.14}
                strokeWidth={hover && e.key.startsWith(hover.split("|")[0]) ? 1.6 : 0.8}
              />
            ))}
            {/* technique nodes (inner ring) */}
            {graph.techNodes.map((t) => (
              <g key={`t-${t.id}`} className="cursor-pointer" onClick={() => askAssistant(`اشرح تقنية ${t.name} بالتفصيل`)} onMouseEnter={() => setHover(`t|${t.id}`)} onMouseLeave={() => setHover(null)}>
                <circle cx={t.x} cy={t.y} r={26} fill={`${t.color}22`} stroke={t.color} strokeWidth={1.5} />
                <text x={t.x} y={t.y + 4} textAnchor="middle" fontSize={10} fill="#e9f0f6">{t.name.split(" ")[0].slice(0, 10)}</text>
              </g>
            ))}
            {/* condition nodes (outer ring) */}
            {graph.condNodes.map((c) => (
              <g key={`c-${c.id}`} className="cursor-pointer" onClick={() => askAssistant(`اعمل تحليل كامل وبروتوكول عن ${c.ar}`)} onMouseEnter={() => setHover(`c|${c.id}`)} onMouseLeave={() => setHover(null)}>
                <circle cx={c.x} cy={c.y} r={14} fill="#12222e" stroke={hover === `c|${c.id}` ? "#2dd4bf" : "#2a3f52"} strokeWidth={1.4} />
                <text x={c.x} y={c.y - 20} textAnchor="middle" fontSize={9} fill={hover === `c|${c.id}` ? "#2dd4bf" : "#8ba3b8"}>{c.ar.slice(0, 20)}</text>
              </g>
            ))}
            <text x={500} y={505} textAnchor="middle" fontSize={13} fill="#5c7186">PT Medical Knowledge Graph</text>
          </svg>
        </div>
      </div>
    </AppShell>
  );
}
