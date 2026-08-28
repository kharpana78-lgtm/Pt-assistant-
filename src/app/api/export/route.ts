import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { db } from "@/db";
import { conversations, messages, memories, records, studyFiles, trackers } from "@/db/schema";
import { desc } from "drizzle-orm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Full personal backup: everything you own in one JSON file. */
export async function GET(_req: NextRequest) {
  try {
    const user = await requireAuth();
    const [convs, msgs, mems, recs, files, tracks] = await Promise.all([
      db.select().from(conversations).orderBy(desc(conversations.updatedAt)).limit(200),
      db.select().from(messages).orderBy(desc(messages.createdAt)).limit(5000),
      db.select().from(memories).orderBy(desc(memories.createdAt)).limit(1000),
      db.select().from(records).orderBy(desc(records.createdAt)).limit(500),
      db.select({ id: studyFiles.id, name: studyFiles.name, kind: studyFiles.kind, createdAt: studyFiles.createdAt }).from(studyFiles).limit(200),
      db.select().from(trackers).limit(2000),
    ]);
    const payload = {
      exportedAt: new Date().toISOString(),
      owner: user.username,
      conversations: convs,
      messages: msgs,
      memories: mems,
      records: recs,
      studyFilesIndex: files,
      trackers: tracks,
    };
    return new NextResponse(JSON.stringify(payload, null, 0), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="pt-medical-backup-${new Date().toISOString().slice(0, 10)}.json"`,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}
