import { NextRequest, NextResponse } from "next/server";
import { pedroSearch, pedroDetail } from "@/lib/engine/web";
import { pubmedSearch, clinicalTrialsSearch } from "@/lib/engine/research";
import { requireAuth } from "@/lib/auth";
import { rateLimit } from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth();
    if (!rateLimit(`research:${user.username}`, 30, 60 * 1000)) {
      return NextResponse.json({ error: "rate limited" }, { status: 429 });
    }
    const q = req.nextUrl.searchParams.get("q")?.trim();
    if (!q) return NextResponse.json({ results: [] });
    const detailUrl = req.nextUrl.searchParams.get("detail");
    if (detailUrl && detailUrl.startsWith("https://search.pedro.org.au/")) {
      const d = await pedroDetail(detailUrl);
      return NextResponse.json({ detail: d ? { title: d.title, text: d.text.slice(0, 6000) } : null });
    }
    const source = req.nextUrl.searchParams.get("source") ?? "pedro";
    if (source === "pubmed") {
      const arts = await pubmedSearch(q, undefined, true);
      return NextResponse.json({ results: arts.map((a) => ({ title: a.title, url: a.url, type: "article", score: a.year || "N/A", meta: a.journal })) });
    }
    if (source === "trials") {
      const trials = await clinicalTrialsSearch(q);
      return NextResponse.json({ results: trials.map((t) => ({ title: t.title, url: t.url, type: t.status, score: t.phase, meta: t.start })) });
    }
    const results = await pedroSearch(q);
    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}
