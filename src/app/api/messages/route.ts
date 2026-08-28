import { NextRequest, NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { conversations, messages } from "@/db/schema";
import { requireAuth } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await requireAuth();
    const id = req.nextUrl.searchParams.get("conversationId");
    if (!id) return NextResponse.json({ messages: [] });
    const rows = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, id))
      .orderBy(asc(messages.createdAt));
    return NextResponse.json({ messages: rows });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAuth();
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
    await db.delete(messages).where(eq(messages.id, id));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAuth();
    const body = (await req.json()) as { id?: string; content?: string };
    if (!body.id || typeof body.content !== "string") {
      return NextResponse.json({ error: "bad request" }, { status: 400 });
    }
    await db.update(messages).set({ content: body.content }).where(eq(messages.id, body.id));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}

// Convenience: create a conversation title update
export async function PUT(req: NextRequest) {
  try {
    await requireAuth();
    const body = (await req.json()) as { conversationId?: string; title?: string };
    if (!body.conversationId || !body.title) return NextResponse.json({ error: "bad request" }, { status: 400 });
    await db.update(conversations).set({ title: body.title, updatedAt: new Date() }).where(eq(conversations.id, body.conversationId));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}
