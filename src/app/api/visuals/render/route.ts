import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { buildHandwritten, buildMindmap, buildStickies, buildFlow, type VisualPayload } from "@/lib/knowledge/visuals";
import { renderVisualPng } from "@/lib/engine/visualImage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Render a knowledge visual as a PNG image (used by the bot & downloadable). */
export async function GET(req: NextRequest) {
  try {
    await requireAuth();
    const type = req.nextUrl.searchParams.get("type") ?? "stickies";
    const topic = req.nextUrl.searchParams.get("topic") ?? "";
    const builder =
      type === "mindmap" ? buildMindmap
      : type === "handwritten" ? buildHandwritten
      : type === "flow" ? buildFlow
      : buildStickies;
    const payload: VisualPayload | null = builder(topic);
    if (!payload) return NextResponse.json({ error: "unknown topic" }, { status: 404 });
    const png = await renderVisualPng(payload);
    if (!png) return NextResponse.json({ error: "render failed" }, { status: 500 });
    return new NextResponse(new Uint8Array(png), {
      headers: { "Content-Type": "image/png", "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}
