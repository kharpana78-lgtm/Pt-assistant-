/**
 * ENGINE LAYER — server-side visual rendering.
 * Builds the same visuals as the browser (mind maps, stickies, flows,
 * handwritten notes) and rasterizes them to PNG so the Telegram bot can
 * send real downloadable images. Arabic text is shaped properly, and the
 * handwritten style uses the bundled Caveat font.
 */

import { createCanvas, GlobalFonts, loadImage } from "@napi-rs/canvas";
import fs from "node:fs";
import path from "node:path";
import type { VisualPayload } from "@/lib/knowledge/visuals";

const PALETTE = ["#2dd4bf", "#f0b429", "#a78bfa", "#34d399", "#f87171", "#60a5fa"];

let fontReady = false;
function ensureFont() {
  if (fontReady) return;
  try {
    const p = path.join(process.cwd(), "public", "fonts", "Caveat.ttf");
    if (fs.existsSync(p)) GlobalFonts.registerFromPath(p, "Caveat");
  } catch { /* font optional */ }
  fontReady = true;
}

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

function mindmapSvg(p: VisualPayload): { svg: string; w: number; h: number } {
  const w = 880, h = 660, cx = w / 2, cy = h / 2 + 20;
  const branches = (p.branches ?? []).slice(0, 6);
  let parts = `<rect width="${w}" height="${h}" fill="#0c141d"/>`;
  parts += `<text x="${cx}" y="42" text-anchor="middle" font-family="sans-serif" font-size="21" font-weight="bold" fill="#e9f0f6">${esc(p.title)}</text>`;
  if (p.subtitle) parts += `<text x="${cx}" y="68" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#8ba3b8">${esc(p.subtitle)}</text>`;
  branches.forEach((b, i) => {
    const ang = (i / branches.length) * Math.PI * 2 - Math.PI / 2;
    const bx = cx + Math.cos(ang) * 240;
    const by = cy + Math.sin(ang) * 195;
    const color = PALETTE[i % PALETTE.length];
    const midX = (cx + bx) / 2 + Math.cos(ang + Math.PI / 2) * 26;
    const midY = (cy + by) / 2 + Math.sin(ang + Math.PI / 2) * 26;
    parts += `<path d="M ${cx} ${cy} Q ${midX} ${midY} ${bx} ${by}" stroke="${color}" stroke-width="2.5" fill="none" opacity="0.75"/>`;
    parts += `<ellipse cx="${bx}" cy="${by}" rx="${Math.min(120, b.label.length * 7 + 30)}" ry="21" fill="${color}22" stroke="${color}" stroke-width="1.5"/>`;
    parts += `<text x="${bx}" y="${by + 5}" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="${color}">${esc(b.label.slice(0, 24))}</text>`;
    b.items.slice(0, 3).forEach((it, j) => {
      parts += `<text x="${bx}" y="${by + 27 + j * 17}" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#c6d4e0">${esc(it.slice(0, 38))}</text>`;
    });
  });
  parts += `<ellipse cx="${cx}" cy="${cy}" rx="125" ry="32" fill="#123c38" stroke="#2dd4bf" stroke-width="2"/>`;
  parts += `<text x="${cx}" y="${cy + 6}" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#2dd4bf">${esc(p.title.slice(0, 28))}</text>`;
  parts += `<text x="${w - 12}" y="${h - 12}" text-anchor="end" font-family="sans-serif" font-size="10" fill="#5c7186">DR Mahmoud PT Medical</text>`;
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${parts}</svg>`, w, h };
}

function stickiesSvg(p: VisualPayload): { svg: string; w: number; h: number } {
  const notes = (p.notes ?? []).slice(0, 6);
  const cols = notes.length > 2 ? 3 : Math.max(1, notes.length);
  const cw = 268, ch = 210, gap = 18;
  const rows = Math.ceil(notes.length / cols);
  const w = cols * (cw + gap) + gap, h = rows * (ch + gap) + gap + 56;
  let parts = `<rect width="${w}" height="${h}" fill="#0c141d"/>`;
  parts += `<text x="${gap}" y="36" font-family="sans-serif" font-size="19" font-weight="bold" fill="#e9f0f6">${esc(p.title ?? "")} — ${notes.length} recall cards</text>`;
  notes.forEach((n, i) => {
    const x = gap + (i % cols) * (cw + gap);
    const y = 56 + Math.floor(i / cols) * (ch + gap);
    parts += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="${n.color}" rx="5"/>`;
    parts += `<rect x="${x}" y="${y}" width="${cw}" height="34" fill="#00000012" rx="5"/>`;
    parts += `<text x="${x + 12}" y="${y + 22}" font-family="sans-serif" font-size="13.5" font-weight="bold" fill="#111827">${esc((n.title ?? "").slice(0, 32))}</text>`;
    wrapText(n.text, 33).slice(0, 7).forEach((ln, j) => {
      parts += `<text x="${x + 12}" y="${y + 54 + j * 20}" font-family="sans-serif" font-size="12" fill="#1f2937">${esc(ln)}</text>`;
    });
  });
  parts += `<text x="${w - 12}" y="${h - 12}" text-anchor="end" font-family="sans-serif" font-size="10" fill="#5c7186">DR Mahmoud PT Medical</text>`;
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${parts}</svg>`, w, h };
}

function flowSvg(p: VisualPayload): { svg: string; w: number; h: number } {
  const steps = (p.steps ?? []).slice(0, 5);
  const bw = 195, bh = 155, gap = 36;
  const w = steps.length * (bw + gap) + gap, h = bh + 130;
  let inner = "";
  steps.forEach((s, i) => {
    const x = gap + i * (bw + gap), y = 84;
    const color = PALETTE[i % PALETTE.length];
    if (i < steps.length - 1) inner += `<path d="M ${x + bw + 4} ${y + bh / 2} L ${x + bw + gap - 8} ${y + bh / 2}" stroke="#8ba3b8" stroke-width="3" marker-end="url(#arr)"/>`;
    inner += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="10" fill="${color}14" stroke="${color}" stroke-width="1.5"/>`;
    inner += `<text x="${x + 12}" y="${y + 26}" font-family="sans-serif" font-size="13" font-weight="bold" fill="${color}">${esc(s.title.slice(0, 26))}</text>`;
    inner += `<text x="${x + 12}" y="${y + 44}" font-family="sans-serif" font-size="10" fill="#8ba3b8">${esc(s.window.slice(0, 32))}</text>`;
    wrapText(s.detail, 30).slice(0, 4).forEach((ln, j) => {
      inner += `<text x="${x + 12}" y="${y + 64 + j * 16}" font-family="sans-serif" font-size="10.5" fill="#c6d4e0">${esc(ln)}</text>`;
    });
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><marker id="arr" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L9,3 L0,6 Z" fill="#8ba3b8"/></marker></defs><rect width="${w}" height="${h}" fill="#0c141d"/><text x="${gap}" y="36" font-family="sans-serif" font-size="19" font-weight="bold" fill="#e9f0f6">${esc(p.title ?? "")}</text>${p.subtitle ? `<text x="${gap}" y="58" font-family="sans-serif" font-size="11" fill="#8ba3b8">${esc(p.subtitle.slice(0, 95))}</text>` : ""}${inner}<text x="${w - 12}" y="${h - 12}" text-anchor="end" font-family="sans-serif" font-size="10" fill="#5c7186">DR Mahmoud PT Medical</text></svg>`;
  return { svg, w, h };
}

function handwrittenSvg(p: VisualPayload): { svg: string; w: number; h: number } {
  ensureFont();
  const lines = p.lines ?? [];
  const wrapped: string[] = [];
  lines.forEach((l) => wrapped.push(...wrapText(l, 48)));
  const lineH = 42;
  const w = 780;
  const h = 180 + wrapped.length * lineH + 50;
  const fam = fontReady && GlobalFonts.has("Caveat") ? "Caveat" : "cursive";
  let inner = "";
  for (let y = 150; y < h - 30; y += lineH) {
    inner += `<line x1="30" y1="${y}" x2="${w - 30}" y2="${y}" stroke="#d7c9a3" stroke-width="1"/>`;
  }
  inner += `<line x1="74" y1="30" x2="74" y2="${h - 30}" stroke="#e8a0a0" stroke-width="1.5"/>`;
  inner += `<text x="90" y="76" font-family="${fam}" font-size="34" font-weight="bold" fill="#14274a">${esc(p.title ?? "")}</text>`;
  if (p.subtitle) inner += `<text x="90" y="108" font-family="${fam}" font-size="22" fill="#8a7a55">${esc(p.subtitle)}</text>`;
  wrapped.forEach((l, i) => {
    const y = 142 + i * lineH;
    const sep = l.indexOf(":");
    if (sep > 0 && sep < 30) {
      inner += `<text x="90" y="${y}" font-family="${fam}" font-size="24" font-weight="bold" fill="#14274a">${esc(l.slice(0, sep + 1))}</text>`;
      // approximate label width: Caveat ~9px/char at 24px
      const lw = (sep + 1) * 9;
      inner += `<text x="${90 + lw}" y="${y}" font-family="${fam}" font-size="24" fill="#2b3a55">${esc(l.slice(sep + 1))}</text>`;
    } else {
      inner += `<text x="90" y="${y}" font-family="${fam}" font-size="24" fill="#2b3a55">${esc(l)}</text>`;
    }
  });
  inner += `<text x="${w - 240}" y="${h - 26}" font-family="${fam}" font-size="18" fill="#b0a278">DR Mahmoud PT Medical</text>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#fbf6e9"/>${inner}</svg>`;
  return { svg, w, h };
}

/** Render any visual payload to a PNG buffer (2x resolution). */
export async function renderVisualPng(payload: VisualPayload): Promise<Buffer | null> {
  try {
    const built =
      payload.type === "mindmap" ? mindmapSvg(payload)
      : payload.type === "stickies" ? stickiesSvg(payload)
      : payload.type === "flow" ? flowSvg(payload)
      : handwrittenSvg(payload);
    const img = await loadImage(Buffer.from(built.svg));
    const canvas = createCanvas(built.w * 2, built.h * 2);
    const ctx = canvas.getContext("2d");
    ctx.scale(2, 2);
    ctx.drawImage(img, 0, 0);
    return canvas.toBuffer("image/png");
  } catch (e) {
    console.error("visual render failed", e);
    return null;
  }
}
