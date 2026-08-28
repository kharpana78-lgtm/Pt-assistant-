import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { db } from "@/db";
import { memories, trackers, records } from "@/db/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Restore a backup file (from /api/export). Safe: additive only, never deletes. */
export async function POST(req: NextRequest) {
  try {
    await requireAuth();
    const body = (await req.json()) as {
      memories?: Array<{ topic: string; kind?: string; content: string; source?: string | null }>;
      trackers?: Array<{ patient: string; metric: string; value: number; note?: string | null }>;
      records?: Array<{ kind: string; title: string; data: Record<string, unknown> }>;
    };
    const summary = { memories: 0, trackers: 0, records: 0 };

    if (Array.isArray(body.memories)) {
      for (const m of body.memories.slice(0, 1000)) {
        if (!m.topic || !m.content) continue;
        await db.insert(memories).values({
          topic: m.topic.slice(0, 200),
          kind: m.kind ?? "saved",
          content: m.content.slice(0, 20000),
          source: m.source ?? null,
        }).onConflictDoNothing();
        summary.memories++;
      }
    }
    if (Array.isArray(body.trackers)) {
      for (const t of body.trackers.slice(0, 2000)) {
        if (!t.patient || !t.metric || typeof t.value !== "number") continue;
        await db.insert(trackers).values({
          patient: t.patient.slice(0, 80),
          metric: t.metric.slice(0, 40),
          value: t.value,
          note: t.note ?? null,
        });
        summary.trackers++;
      }
    }
    if (Array.isArray(body.records)) {
      for (const r of body.records.slice(0, 500)) {
        if (!r.kind || !r.title || !r.data) continue;
        await db.insert(records).values({ kind: r.kind, title: r.title.slice(0, 120), data: r.data });
        summary.records++;
      }
    }
    return NextResponse.json({ ok: true, restored: summary });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}
