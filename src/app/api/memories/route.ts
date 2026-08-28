import { NextRequest, NextResponse } from "next/server";
import { desc, eq, ilike } from "drizzle-orm";
import { db } from "@/db";
import { memories } from "@/db/schema";
import { requireAuth } from "@/lib/auth";
import { unpack } from "@/lib/engine/vault";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await requireAuth();
    const q = req.nextUrl.searchParams.get("q");
    const rows = q
      ? await db.select().from(memories).where(ilike(memories.topic, `%${q}%`)).orderBy(desc(memories.createdAt)).limit(100)
      : await db.select().from(memories).orderBy(desc(memories.createdAt)).limit(200);
    // restore full content from the vault before showing
    const out = rows.map((r) => ({ ...r, content: unpack(r.content ?? "") }));
    return NextResponse.json({ memories: out });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAuth();
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
    await db.delete(memories).where(eq(memories.id, id));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}
