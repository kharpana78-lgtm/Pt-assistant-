import { NextRequest, NextResponse } from "next/server";
import { asc, desc, eq, notLike, sql } from "drizzle-orm";
import { db } from "@/db";
import { conversations, messages, memories } from "@/db/schema";
import { requireAuth } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAuth();
    const rows = await db
      .select({
        id: conversations.id,
        title: conversations.title,
        createdAt: conversations.createdAt,
        updatedAt: conversations.updatedAt,
        count: sql<number>`count(${messages.id})`,
      })
      .from(conversations)
      .leftJoin(messages, eq(messages.conversationId, conversations.id))
      .where(notLike(conversations.title, "TG-%")) // Telegram line stays in its own channel
      .groupBy(conversations.id)
      .orderBy(desc(conversations.updatedAt))
      .limit(60);
    return NextResponse.json({ conversations: rows });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}

/** Delete a chat while PRESERVING its experience: the session's questions and
 *  its most valuable answers are distilled into long-term memory first. */
export async function DELETE(req: NextRequest) {
  try {
    await requireAuth();
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

    const convo = await db.select({ title: conversations.title }).from(conversations).where(eq(conversations.id, id)).limit(1);
    const msgs = await db
      .select({ role: messages.role, content: messages.content })
      .from(messages)
      .where(eq(messages.conversationId, id))
      .orderBy(asc(messages.createdAt))
      .limit(60);

    const userTurns = msgs.filter((m) => m.role === "user");
    const valuableAnswers = msgs
      .filter((m) => m.role === "assistant" && m.content.length > 400)
      .sort((a, b) => b.content.length - a.content.length)
      .slice(0, 2);

    if (userTurns.length >= 1 && valuableAnswers.length > 0) {
      const digest = [
        `**Session summary — ${convo[0]?.title ?? "chat"}**`,
        `Asked: ${userTurns.slice(0, 4).map((m) => m.content.slice(0, 140)).join(" | ")}`,
        "",
        valuableAnswers.map((a) => a.content.slice(0, 6000)).join("\n---\n"),
      ].join("\n");
      const topic = `Session: ${convo[0]?.title ?? "saved chat"}`.slice(0, 90);
      const existing = await db.select({ id: memories.id }).from(memories).where(eq(memories.topic, topic)).limit(1);
      if (existing[0]) {
        await db.update(memories).set({ content: digest.slice(0, 20000), createdAt: new Date() }).where(eq(memories.id, existing[0].id));
      } else {
        await db.insert(memories).values({ topic, content: digest.slice(0, 20000), kind: "session" });
      }
    }

    await db.delete(conversations).where(eq(conversations.id, id));
    return NextResponse.json({ ok: true, preserved: valuableAnswers.length > 0 });
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "internal error" }, { status: 500 });
  }
}
