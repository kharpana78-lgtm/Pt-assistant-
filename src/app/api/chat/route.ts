import { NextRequest, NextResponse } from "next/server";
import { desc, eq, ilike } from "drizzle-orm";
import { db } from "@/db";
import { conversations, messages, memories, studyFiles } from "@/db/schema";
import { requireAuth } from "@/lib/auth";
import { runAssistant, type AttachmentInfo } from "@/lib/engine/assistant";
import { extractText } from "@/lib/files";
import { pack, unpack } from "@/lib/engine/vault";
import { rateLimit } from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

interface ChatBody {
  conversationId?: string;
  message: string;
  attachments?: Array<{ name: string; base64?: string; text?: string }>;
  studyFileId?: string;
  webEnabled?: boolean;
  casePayload?: Record<string, string>;
  nutritionPayload?: Record<string, unknown>;
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    if (!rateLimit(`chat:${user.username}`, 60, 60 * 1000)) {
      return NextResponse.json({ error: "rate limited — 60 messages/min max" }, { status: 429 });
    }
    const body = (await req.json()) as ChatBody;
    if (!body.message || typeof body.message !== "string") {
      return NextResponse.json({ error: "message required" }, { status: 400 });
    }
    const trimmed = body.message.trim();

    /* ---------- explicit memory commands ---------- */
    if (/^(احفظ|احفظها|تذكر|تذكر دي|remember)/i.test(trimmed)) {
      const history = await recentHistory(body.conversationId);
      const lastAssistant = [...history].reverse().find((m) => m.role === "assistant");
      const content = lastAssistant?.content ?? trimmed;
      await db.insert(memories).values({
        topic: trimmed.replace(/^(احفظ|احفظها|تذكر|تذكر دي|remember)/i, "").trim().slice(0, 90) || "Saved note",
        content: pack(content.slice(0, 20000)),
        kind: "saved",
      });
      return persistAndRespond(body.conversationId, trimmed,
        "🧠 **حفظتها في ذاكرتي الدائمة.** المرة الجاية لما تسألني عن نفس الموضوع هجاوبك فوراً من ذاكرتي من غير بحث.\n\n_تقدر تقولّي «انسى» في أي وقت لحذف آخر حاجة حفظتها._",
        { fromMemory: false });
    }
    if (/^(انسى|انساها|forget)/i.test(trimmed)) {
      const hint = trimmed.replace(/^(انسى|انساها|forget)/i, "").replace(/^(كل حاجة عن|موضوع|عن)/i, "").trim();
      let target: { id: string; topic: string } | undefined;
      if (hint.length >= 3) {
        const matches = await db.select({ id: memories.id, topic: memories.topic }).from(memories).where(ilike(memories.topic, `%${hint}%`)).limit(1);
        target = matches[0];
      }
      if (!target) {
        const latest = await db.select({ id: memories.id, topic: memories.topic }).from(memories).orderBy(desc(memories.createdAt)).limit(1);
        target = latest[0];
      }
      if (target) {
        await db.delete(memories).where(eq(memories.id, target.id));
        return persistAndRespond(body.conversationId, trimmed,
          `🗑️ **مسحت من ذاكرتي:** “${target.topic}”. ${hint.length >= 3 && !target.topic.toLowerCase().includes(hint.toLowerCase()) ? "(مالقيتش موضوع بالاسم ده، فمسحت أحدث حاجة.) " : ""}راجع الباقي في صفحة Assistant Memory.`,
          {});
      }
      return persistAndRespond(body.conversationId, trimmed, "مفيش حاجة محفوظة عشان أنساها — الذاكرة فاضية.", {});
    }

    /* ---------- attachments ---------- */
    const attachments: AttachmentInfo[] = [];
    for (const a of (body.attachments ?? []).slice(0, 4)) {
      if (a.text) attachments.push({ name: a.name, kind: "ocr", text: a.text });
      else if (a.base64) {
        const extracted = await extractText(a.name, a.base64);
        attachments.push({ name: a.name, kind: extracted.kind, text: extracted.text });
      } else attachments.push({ name: a.name, kind: "file" });
    }

    /* ---------- study-file scoped mode ---------- */
    let studyFile: { name: string; text: string } | null = null;
    if (body.studyFileId) {
      const rows = await db.select().from(studyFiles).where(eq(studyFiles.id, body.studyFileId)).limit(1);
      if (rows[0]?.content) studyFile = { name: rows[0].name, text: rows[0].content };
    }

    const docText = attachments.map((a) => a.text).filter(Boolean).join("\n");
    const enrichedMessage = docText.length > 40 ? `${body.message}\n\n[Attachment content]\n${docText.slice(0, 60000)}` : body.message;

    /* ---------- memory recall ---------- */
    const recalled = await recallMemories(trimmed);

    const history = await recentHistory(body.conversationId);
    let result: Awaited<ReturnType<typeof runAssistant>>;
    try {
      result = await runAssistant({
        message: enrichedMessage,
        history,
        attachments,
        studyFile,
        webEnabled: body.webEnabled ?? true,
        casePayload: body.casePayload ?? null,
        nutritionPayload: (body.nutritionPayload as never) ?? null,
        memories: recalled,
      });
    } catch (e) {
      console.error("assistant engine error", e);
      const msgAr = /[\u0600-\u06FF]/.test(body.message);
      result = {
        markdown: msgAr
          ? "حصلت عثرة بسيطة عندي وأنا بجهز الرد — مش مشكلة في سؤالك. جرب تبعت تاني، ولو الموضوع مستعجل قولي التفاصيل على شكل نقاط وأنا أمسكها معاك خطوة بخطوة."
          : "I hit a small stumble while preparing the answer — your question is fine. Send it again, and if it's urgent give me the details as bullet points and I'll work through them step by step.",
        steps: ["⚠️ Engine recovered gracefully"],
        sources: [], images: [],
        suggestions: msgAr ? ["ابعت السؤال تاني", "قسمه لنقاط"] : ["Resend the question", "Break it into points"],
      };
    }

    /* ---------- learn: persist new knowledge ---------- */
    if (result.memory) {
      const existing = await db.select({ id: memories.id }).from(memories).where(eq(memories.topic, result.memory.topic)).limit(1);
      if (existing[0]) {
        await db.update(memories).set({ content: pack(result.memory.content), createdAt: new Date() }).where(eq(memories.id, existing[0].id));
      } else {
        await db.insert(memories).values({
          topic: result.memory.topic,
          content: pack(result.memory.content),
          kind: result.memory.kind,
          source: result.sources[0] ?? null,
        });
      }
    }

    /* ---------- experience loop: distill reusable clinical insights ----------
       Every comprehensive conversation becomes experience that future
       similar questions draw from. */
    if (result.insight && result.insight.topic) {
      const it = result.insight;
      const topicKey = `insight: ${it.topic}`;
      const existingIns = await db.select({ id: memories.id }).from(memories).where(eq(memories.topic, topicKey)).limit(1);
      if (existingIns[0]) {
        await db.update(memories).set({ content: pack(it.content), createdAt: new Date() }).where(eq(memories.id, existingIns[0].id));
      } else {
        await db.insert(memories).values({ topic: topicKey, content: pack(it.content), kind: "insight", source: "conversation experience" });
      }
    }

    return persistAndRespond(body.conversationId, trimmed, result.markdown, {
      steps: result.steps, sources: result.sources, suggestions: result.suggestions,
      images: result.images, fromMemory: Boolean(result.fromMemory),
    }, result);
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    console.error("chat error", err);
    return NextResponse.json({ error: "internal error" }, { status: 500 });
  }
}

async function persistAndRespond(
  conversationId: string | undefined,
  userText: string,
  markdown: string,
  meta: Record<string, unknown>,
  result?: { steps?: string[]; sources?: string[]; suggestions?: string[]; images?: unknown[] },
) {
  let cid = conversationId;
  if (!cid) {
    const created = await db.insert(conversations).values({ title: userText.slice(0, 60) }).returning({ id: conversations.id });
    cid = created[0].id;
  } else {
    await db.update(conversations).set({ updatedAt: new Date() }).where(eq(conversations.id, cid));
  }
  await db.insert(messages).values({ conversationId: cid, role: "user", content: userText.slice(0, 12000) });
  const inserted = await db.insert(messages).values({
    conversationId: cid,
    role: "assistant",
    content: markdown,
    meta,
  }).returning({ id: messages.id });

  return NextResponse.json({
    conversationId: cid,
    messageId: inserted[0]?.id,
    markdown,
    steps: result?.steps ?? [],
    sources: result?.sources ?? [],
    images: result?.images ?? [],
    suggestions: result?.suggestions ?? [],
    fromMemory: Boolean(meta.fromMemory),
  });
}

async function recentHistory(conversationId?: string): Promise<Array<{ role: string; content: string }>> {
  if (!conversationId) return [];
  try {
    const rows = await db
      .select({ role: messages.role, content: messages.content })
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(desc(messages.createdAt))
      .limit(10);
    return rows.reverse();
  } catch {
    return [];
  }
}

/** Lightweight similarity search across stored long-term memories. */
async function recallMemories(message: string): Promise<Array<{ topic: string; content: string }>> {
  try {
    const norm = (s: string) => s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا");
    const toks = norm(message).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 3);
    if (toks.length === 0) return [];
    const rows = await db
      .select({ topic: memories.topic, content: memories.content })
      .from(memories)
      .orderBy(desc(memories.createdAt))
      .limit(400);
    return rows
      .map((r) => {
        const content = unpack(r.content); // restore full content from the vault
        const nt = norm(r.topic);
        const nc = norm(content.slice(0, 1200));
        let score = 0;
        for (const w of toks) {
          if (nt.includes(w)) score += 4;
          else if (nc.includes(w)) score += 1;
        }
        return { topic: r.topic, content, score };
      })
      .filter((r) => r.score >= 3)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2)
      .map(({ topic, content }) => ({ topic, content }));
  } catch {
    return [];
  }
}
