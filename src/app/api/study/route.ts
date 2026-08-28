import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { studyFiles } from "@/db/schema";
import { requireAuth } from "@/lib/auth";
import { extractText, fileSizeLabel } from "@/lib/files";
import { runAssistant } from "@/lib/engine/assistant";
import { generateExam } from "@/lib/engine/summarize";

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
      action?: "upload" | "ask" | "patch-text" | "exam";
      name?: string;
      base64?: string;
      fileId?: string;
      question?: string;
      text?: string;
      count?: number;
    };

    if (body.action === "exam") {
      if (!body.fileId) return NextResponse.json({ error: "bad request" }, { status: 400 });
      const rows = await db.select().from(studyFiles).where(eq(studyFiles.id, body.fileId)).limit(1);
      const file = rows[0];
      if (!file) return NextResponse.json({ error: "file not found" }, { status: 404 });
      if (!file.content || file.content.length < 120) {
        return NextResponse.json({ answer: "This file doesn't have enough readable text to build an exam from. If it's a scanned image, run OCR first; if it's audio, use the assistant with dictation." });
      }
      return NextResponse.json({ answer: generateExam(file.content, Math.min(10, Math.max(3, body.count ?? 5))) });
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
