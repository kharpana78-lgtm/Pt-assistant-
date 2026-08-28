"use client";

import { useEffect, useRef, useState } from "react";

interface VisualPayload {
  type: "handwritten" | "mindmap" | "stickies" | "flow";
  title: string;
  subtitle?: string;
  lines?: string[];
  branches?: Array<{ label: string; items: string[] }>;
  notes?: Array<{ title?: string; text: string; color: string }>;
  steps?: Array<{ title: string; window: string; detail: string }>;
}

const PALETTE = ["#2dd4bf", "#f0b429", "#a78bfa", "#34d399", "#f87171", "#60a5fa"];

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function wrapText(s: string, max: number): string[] {
  const words = s.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max) {
      if (cur) lines.push(cur.trim());
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur.trim());
  return lines;
}

/* ---------- mind map SVG ---------- */
function mindmapSvg(p: VisualPayload): { svg: string; w: number; h: number } {
  const w = 860, h = 640, cx = w / 2, cy = h / 2;
  const branches = (p.branches ?? []).slice(0, 6);
  let parts = `<rect width="${w}" height="${h}" fill="#0c141d"/>`;
  parts += `<text x="${cx}" y="40" text-anchor="middle" font-family="Arial" font-size="20" font-weight="bold" fill="#e9f0f6">${esc(p.title)}</text>`;
  if (p.subtitle) parts += `<text x="${cx}" y="64" text-anchor="middle" font-family="Arial" font-size="13" fill="#8ba3b8">${esc(p.subtitle)}</text>`;
  branches.forEach((b, i) => {
    const ang = (i / branches.length) * Math.PI * 2 - Math.PI / 2;
    const bx = cx + Math.cos(ang) * 230;
    const by = cy + Math.sin(ang) * 190 + 40;
    const color = PALETTE[i % PALETTE.length];
    const midX = (cx + bx) / 2 + Math.cos(ang + Math.PI / 2) * 24;
    const midY = (cy + 40 + by) / 2 + Math.sin(ang + Math.PI / 2) * 24;
    parts += `<path d="M ${cx} ${cy + 40} Q ${midX} ${midY} ${bx} ${by}" stroke="${color}" stroke-width="2.5" fill="none" opacity="0.75"/>`;
    parts += `<ellipse cx="${bx}" cy="${by}" rx="${Math.min(110, b.label.length * 6 + 26)}" ry="20" fill="${color}22" stroke="${color}" stroke-width="1.5"/>`;
    parts += `<text x="${bx}" y="${by + 5}" text-anchor="middle" font-family="Arial" font-size="13" font-weight="bold" fill="${color}">${esc(b.label.slice(0, 22))}</text>`;
    b.items.slice(0, 3).forEach((it, j) => {
      const ly = by + 26 + j * 17;
      parts += `<text x="${bx}" y="${ly}" text-anchor="middle" font-family="Arial" font-size="11" fill="#c6d4e0">${esc(it.slice(0, 34))}</text>`;
    });
  });
  parts += `<ellipse cx="${cx}" cy="${cy + 40}" rx="120" ry="30" fill="#123c38" stroke="#2dd4bf" stroke-width="2"/>`;
  parts += `<text x="${cx}" y="${cy + 45}" text-anchor="middle" font-family="Arial" font-size="14" font-weight="bold" fill="#2dd4bf">${esc(p.title.slice(0, 26))}</text>`;
  parts += `<text x="${w - 12}" y="${h - 12}" text-anchor="end" font-family="Arial" font-size="10" fill="#5c7186">DR Mahmoud PT Medical</text>`;
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${parts}</svg>`, w, h };
}

/* ---------- sticky notes SVG ---------- */
function stickiesSvg(p: VisualPayload): { svg: string; w: number; h: number } {
  const notes = (p.notes ?? []).slice(0, 6);
  const cols = notes.length > 2 ? 3 : Math.max(1, notes.length);
  const cw = 265, ch = 205, gap = 18;
  const rows = Math.ceil(notes.length / cols);
  const w = cols * (cw + gap) + gap, h = rows * (ch + gap) + gap + 52;
  let parts = `<rect width="${w}" height="${h}" fill="#0c141d"/>`;
  parts += `<text x="${gap}" y="34" font-family="Arial" font-size="18" font-weight="bold" fill="#e9f0f6">${esc(p.title)} — ${notes.length} recall cards</text>`;
  notes.forEach((n, i) => {
    const x = gap + (i % cols) * (cw + gap);
    const y = 52 + Math.floor(i / cols) * (ch + gap);
    parts += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="${n.color}" rx="5"/>`;
    parts += `<rect x="${x}" y="${y}" width="${cw}" height="34" fill="#00000010" rx="5"/>`;
    parts += `<text x="${x + 12}" y="${y + 22}" font-family="Arial" font-size="13.5" font-weight="bold" fill="#111827">${esc((n.title ?? "").slice(0, 30))}</text>`;
    const lines = wrapText(n.text, 32).slice(0, 7);
    lines.forEach((ln, j) => {
      parts += `<text x="${x + 12}" y="${y + 52 + j * 20}" font-family="Arial" font-size="12" fill="#1f2937">${esc(ln)}</text>`;
    });
  });
  parts += `<text x="${w - 12}" y="${h - 10}" text-anchor="end" font-family="Arial" font-size="10" fill="#5c7186">DR Mahmoud PT Medical</text>`;
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${parts}</svg>`, w, h };
}

/* ---------- flow SVG ---------- */
function flowSvg(p: VisualPayload): { svg: string; w: number; h: number } {
  const steps = (p.steps ?? []).slice(0, 5);
  const bw = 190, bh = 150, gap = 34;
  const w = steps.length * (bw + gap) + gap, h = bh + 120;
  let parts = `<rect width="${w}" height="${h}" fill="#0c141d"/>`;
  parts += `<text x="${gap}" y="34" font-family="Arial" font-size="18" font-weight="bold" fill="#e9f0f6">${esc(p.title)}</text>`;
  if (p.subtitle) parts += `<text x="${gap}" y="54" font-family="Arial" font-size="11" fill="#8ba3b8">${esc(p.subtitle.slice(0, 90))}</text>`;
  steps.forEach((s, i) => {
    const x = gap + i * (bw + gap), y = 74;
    const color = PALETTE[i % PALETTE.length];
    if (i < steps.length - 1) parts += `<path d="M ${x + bw} ${y + bh / 2} L ${x + bw + gap - 6} ${y + bh / 2}" stroke="${color}" stroke-width="3" marker-end="url(#arr)"/>`;
    parts += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="10" fill="${color}14" stroke="${color}" stroke-width="1.5"/>`;
    parts += `<text x="${x + 12}" y="${y + 24}" font-family="Arial" font-size="13" font-weight="bold" fill="${color}">${esc(s.title.slice(0, 24))}</text>`;
    parts += `<text x="${x + 12}" y="${y + 42}" font-family="Arial" font-size="10" fill="#8ba3b8">${esc(s.window.slice(0, 30))}</text>`;
    wrapText(s.detail, 30).slice(0, 4).forEach((ln, j) => {
      parts += `<text x="${x + 12}" y="${y + 62 + j * 16}" font-family="Arial" font-size="10.5" fill="#c6d4e0">${esc(ln)}</text>`;
    });
  });
  parts = parts.replace("<svg ", `<svg `); // marker injected below
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><marker id="arr" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L9,3 L0,6 Z" fill="#8ba3b8"/></marker></defs>${parts.replace(/^<svg[^>]*>/, "")}</svg>`;
  return { svg, w, h };
}

function svgToPngUrl(svg: string, w: number, h: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = w * 2;
      canvas.height = h * 2;
      const ctx = canvas.getContext("2d")!;
      ctx.scale(2, 2);
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = reject;
    img.src = url;
  });
}

/* ---------- handwritten note on canvas ---------- */
function drawHandwritten(canvas: HTMLCanvasElement, p: VisualPayload) {
  const lines = p.lines ?? [];
  const lineH = 44;
  const width = 760;
  const wrapped: string[] = [];
  lines.forEach((l) => wrapped.push(...wrapText(l, 52)));
  const height = 170 + wrapped.length * lineH + 40;
  canvas.width = width * 2;
  canvas.height = height * 2;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(2, 2);
  ctx.fillStyle = "#fbf6e9";
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "#d7c9a3";
  ctx.lineWidth = 1;
  for (let y = 150; y < height - 20; y += lineH) {
    ctx.beginPath(); ctx.moveTo(30, y); ctx.lineTo(width - 30, y); ctx.stroke();
  }
  ctx.strokeStyle = "#e8a0a0";
  ctx.beginPath(); ctx.moveTo(74, 30); ctx.lineTo(74, height - 20); ctx.stroke();
  ctx.fillStyle = "#1a365d";
  ctx.font = "700 34px Caveat, cursive";
  ctx.fillText(p.title.slice(0, 40), 90, 72);
  if (p.subtitle) {
    ctx.fillStyle = "#8a7a55";
    ctx.font = "500 20px Caveat, cursive";
    ctx.fillText(p.subtitle, 90, 102);
  }
  wrapped.forEach((l, i) => {
    const y = 142 + i * lineH;
    // Emphasize the label before ":" in bold darker ink
    const sep = l.indexOf(":");
    if (sep > 0 && sep < 28) {
      ctx.fillStyle = "#14274a";
      ctx.font = "700 25px Caveat, cursive";
      ctx.fillText(l.slice(0, sep + 1), 90, y);
      const labelW = ctx.measureText(l.slice(0, sep + 1)).width;
      ctx.fillStyle = "#2b3a55";
      ctx.font = "500 25px Caveat, cursive";
      ctx.fillText(l.slice(sep + 1), 90 + labelW + 6, y);
    } else {
      ctx.fillStyle = "#2b3a55";
      ctx.font = "500 25px Caveat, cursive";
      ctx.fillText(l, 90, y);
    }
  });
  ctx.fillStyle = "#b0a278";
  ctx.font = "500 17px Caveat, cursive";
  ctx.fillText("DR Mahmoud PT Medical", width - 230, height - 26);
}

export default function VisualRenderer({ payload }: { payload: VisualPayload }) {
  const [png, setPng] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cancelled = false;
    async function render() {
      try {
        if (payload.type === "handwritten") {
          await document.fonts.load("500 25px Caveat");
          await document.fonts.load("700 34px Caveat");
          if (canvasRef.current) {
            drawHandwritten(canvasRef.current, payload);
            if (!cancelled) setPng(canvasRef.current.toDataURL("image/png"));
          }
        } else {
          const built = payload.type === "mindmap" ? mindmapSvg(payload) : payload.type === "stickies" ? stickiesSvg(payload) : flowSvg(payload);
          const url = await svgToPngUrl(built.svg, built.w, built.h);
          if (!cancelled) setPng(url);
        }
      } catch { /* render silently failed */ }
    }
    render();
    return () => { cancelled = true; };
  }, [payload]);

  function download() {
    if (!png) return;
    const a = document.createElement("a");
    a.href = png;
    a.download = `${payload.type}-${payload.title.replace(/[^\w\u0600-\u06FF]+/g, "-").slice(0, 40) || "visual"}.png`;
    a.click();
  }

  return (
    <div className="my-3 fade-up">
      {payload.type === "handwritten" ? (
        <>
          <canvas ref={canvasRef} className={`w-full rounded-xl border border-line ${png ? "hidden" : ""}`} />
          {png && <img src={png} alt={payload.title} className="w-full rounded-xl border border-line" />}
        </>
      ) : png ? (
        <img src={png} alt={payload.title} className="w-full rounded-xl border border-line" />
      ) : (
        <div className="text-mute text-xs p-4 border border-line rounded-xl">Rendering…</div>
      )}
      <div className="flex gap-2 mt-2">
        <button onClick={download} disabled={!png} className="btn btn-ghost text-xs">⬇️ Download PNG</button>
        <span className="text-[10px] text-mute/60 self-center">Visual generated from the knowledge base — regenerate by asking again.</span>
      </div>
    </div>
  );
}
