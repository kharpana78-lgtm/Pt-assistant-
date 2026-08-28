import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { records } from "@/db/schema";
import { requireAuth } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAuth();
    const rows = await db.select().from(records).orderBy(desc(records.createdAt)).limit(80);
    return NextResponse.json({ records: rows });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAuth();
    const body = (await req.json()) as { kind: string; title: string; data: Record<string, unknown> };
    if (!body.kind || !body.title || !body.data) return NextResponse.json({ error: "bad request" }, { status: 400 });
    const inserted = await db.insert(records).values({ kind: body.kind, title: body.title.slice(0, 120), data: body.data }).returning();
    return NextResponse.json({ id: inserted[0].id });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAuth();
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
    await db.delete(records).where(eq(records.id, id));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}
