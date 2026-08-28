import { NextRequest, NextResponse } from "next/server";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { trackers } from "@/db/schema";
import { requireAuth } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAuth();
    const rows = await db.select().from(trackers).orderBy(asc(trackers.createdAt)).limit(2000);
    return NextResponse.json({ entries: rows });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAuth();
    const body = (await req.json()) as { patient?: string; metric?: string; value?: number; note?: string };
    if (!body.patient || !body.metric || typeof body.value !== "number" || Number.isNaN(body.value)) {
      return NextResponse.json({ error: "bad request" }, { status: 400 });
    }
    await db.insert(trackers).values({
      patient: body.patient.slice(0, 80),
      metric: body.metric.slice(0, 40),
      value: body.value,
      note: body.note?.slice(0, 200) ?? null,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAuth();
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
    await db.delete(trackers).where(eq(trackers.id, id));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}
