import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { studyFiles } from "@/db/schema";
import { requireAuth } from "@/lib/auth";
import { extractText, fileSizeLabel } from "@/lib/files";
import { runAssistant } from "@/lib/engine/assistant";
import { generateExam } from "@/lib/engine/summarize";

/* ---------- extractive study intelligence (fast, zero-cost, no LLM) ---------- */

const normAr = (s: string) => s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");

function splitSentences(text: string): string[] {
  return text
    .split(/[\n.!؟?؛;]+|(?<=[\u0600-\u06FF])\s+(?=[\u0600-\u06FF])/)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => s.length >= 40 && s.length <= 350);
}

function scoreSentences(sents: string[]): Array<{ s: string; i: number; score: number }> {
  const freq = new Map<string, number>();
  for (const s of sents) for (const w of normAr(s).split(/[^\p{L}\p{N}]+/u)) if (w.length >= 3) freq.set(w, (freq.get(w) ?? 0) + 1);
  return sents.map((s, i) => {
    const ws = normAr(s).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 3);
    let sc = 0;
    for (const w of ws) sc += freq.get(w) ?? 0;
    sc = ws.length ? sc / Math.sqrt(ws.length) : 0;
    if (i < 3) sc += 3; // lead sentences carry the thesis
    return { s, i, score: sc };
  }).sort((a, b) => b.score - a.score);
}

/** Multi-level extractive summary (fast, free). */
export function studySummary(text: string, bullets = 8): string {
  const sents = splitSentences(text);
  if (sents.length < 3) return "الملف قصير جداً أو مش واضح — مفيش محتوى كافي ألخصه.";
  const top = scoreSentences(sents).slice(0, bullets).sort((a, b) => a.i - b.i);
  const lines = top.map((t, k) => `${k + 1}. ${t.s}`);
  return [
    `**📌 ملخص سريع (${top.length} نقاط رئيسية):**`,
    ...lines,
    "",
    "_ملخص استخراجي من نص الملف نفسه — سريع ودقيق ومن غير استهلاك._",
  ].join("\n");
}

/** Flashcards: turn definition-like sentences into Q→A cards. */
export function studyFlashcards(text: string, count = 10): string {
  const sents = splitSentences(text);
  if (sents.length < 3) return "الملف قصير جداً — مفيش محتوى كافي أعمل منه بطاقات.";
  const cards: string[] = [];
  const defRe = /(is defined as|is a|is an|are|يعرف|هو|هي|تُعرف|يعتبر|يعد|هو عبارة|التهاب|متلازمة|مرض|اعتلال)/i;
  const ranked = scoreSentences(sents);
  for (const r of ranked) {
    if (cards.length >= count) break;
    if (!defRe.test(r.s)) continue;
    // build a cloze question from the most distinctive word
    const ws = r.s.split(/\s+/).filter((w) => w.length >= 5);
    if (ws.length < 3) continue;
    const target = ws.sort((a, b) => b.length - a.length)[0];
    const q = r.s.replace(target, "________");
    cards.push(`**س:** ${q}\n**ج:** ${target}`);
  }
  if (cards.length === 0) return "مقدرتش أستخرج بطاقات واضحة من النص ده.";
  return [`**🃏 بطاقات مراجعة (${cards.length}):**`, ...cards].join("\n\n");
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET() {
  try {
    await requireAuth();
    const rows = await db.select().from(studyFiles).orderBy(desc(studyFiles.createdAt)).limit(50);
    return NextResponse.json({
      files: rows.map((f) => ({
        id: f.id,
        name: f.name,
        kind: f.kind,
        size: fileSizeLabel(f.size),
        hasText: Boolean(f.content && f.content.length > 50),
        createdAt: f.createdAt,
        info: f.info,
      })),
    });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAuth();
    const body = (await req.json()) as {
      action?: "upload" | "ask" | "patch-text" | "exam" | "summarize" | "flashcards";
      name?: string;
      base64?: string;
      fileId?: string;
      question?: string;
      text?: string;
      count?: number;
    };

    async function getFileText(fileId?: string): Promise<{ name: string; content: string } | null> {
      if (!fileId) return null;
      const rows = await db.select().from(studyFiles).where(eq(studyFiles.id, fileId)).limit(1);
      const file = rows[0];
      if (!file || !file.content || file.content.length < 120) return null;
      return { name: file.name, content: file.content };
    }

    if (body.action === "exam") {
      const file = await getFileText(body.fileId);
      if (!file) return NextResponse.json({ answer: "This file doesn't have enough readable text to build an exam from. If it's a scanned image, run OCR first; if it's audio, use the assistant with dictation." });
      return NextResponse.json({ answer: generateExam(file.content, Math.min(10, Math.max(3, body.count ?? 5))) });
    }

    if (body.action === "summarize") {
      const file = await getFileText(body.fileId);
      if (!file) return NextResponse.json({ answer: "الملف مفيهوش نص كافي ألخصه. لو صورة ممسوحة شغّل OCR الأول." });
      return NextResponse.json({ answer: studySummary(file.content, 8) });
    }

    if (body.action === "flashcards") {
      const file = await getFileText(body.fileId);
      if (!file) return NextResponse.json({ answer: "الملف مفيهوش نص كافي أعمل منه بطاقات. لو صورة ممسوحة شغّل OCR الأول." });
      return NextResponse.json({ answer: studyFlashcards(file.content, 10) });
    }

    if (body.action === "ask") {
      if (!body.fileId || !body.question) return NextResponse.json({ error: "bad request" }, { status: 400 });
      const rows = await db.select().from(studyFiles).where(eq(studyFiles.id, body.fileId)).limit(1);
      const file = rows[0];
      if (!file) return NextResponse.json({ error: "file not found" }, { status: 404 });
      if (!file.content || file.content.length < 40) {
        if (file.kind === "audio") {
          return NextResponse.json({
            answer: "🎧 I stored this audio note. For voice questions use the live mic button in the Assistant (speech is recognized instantly) — then ask me about anything in your library.",
            steps: [], sources: [], images: [], suggestions: ["Open assistant with mic"],
          });
        }
        return NextResponse.json({
          answer: "I couldn't extract readable text from this file (it may be a scanned image). Use the OCR button on image files, or send screenshots through the Assistant where I can read attached text.",
          steps: [], sources: [], images: [], suggestions: [],
        });
      }
      const result = await runAssistant({ message: body.question, studyFile: { name: file.name, text: file.content } });
      return NextResponse.json({ answer: result.markdown, steps: result.steps, sources: result.sources, suggestions: result.suggestions });
    }

    if (body.action === "patch-text") {
      if (!body.fileId || typeof body.text !== "string") return NextResponse.json({ error: "bad request" }, { status: 400 });
      await db.update(studyFiles).set({ content: body.text.slice(0, 220000) }).where(eq(studyFiles.id, body.fileId));
      return NextResponse.json({ ok: true });
    }

    // upload
    if (!body.name || !body.base64) return NextResponse.json({ error: "bad request" }, { status: 400 });
    if (body.base64.length > 9_000_000) return NextResponse.json({ error: "file too large (max ~6MB)" }, { status: 413 });
    const extracted = await extractText(body.name, body.base64);
    const size = Math.round((body.base64.length * 3) / 4);
    const inserted = await db
      .insert(studyFiles)
      .values({
        name: body.name,
        kind: extracted.kind,
        size,
        content: extracted.text,
        info: { chars: extracted.text.length },
      })
      .returning();
    return NextResponse.json({ file: { id: inserted[0].id, name: inserted[0].name, kind: extracted.kind, chars: extracted.text.length } });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    console.error("study error", err);
    return NextResponse.json({ error: "internal error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAuth();
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
    await db.delete(studyFiles).where(eq(studyFiles.id, id));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}
