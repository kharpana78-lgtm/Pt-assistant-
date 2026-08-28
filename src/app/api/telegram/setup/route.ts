import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { setTelegramWebhook, telegramEnabled } from "@/lib/telegram";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** One-time activation: registers this site's webhook with Telegram. */
export async function POST(req: NextRequest) {
  try {
    await requireAuth();
    if (!telegramEnabled()) {
      return NextResponse.json({ ok: false, error: "TELEGRAM_BOT_TOKEN is not set yet." }, { status: 400 });
    }
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "";
    if (!host) return NextResponse.json({ ok: false, error: "cannot resolve host" }, { status: 400 });
    const url = `https://${host}/api/telegram/webhook`;
    const r = await setTelegramWebhook(url);
    return NextResponse.json({ ok: r.ok, webhook: url, description: r.description ?? "" });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}

export async function GET() {
  try {
    await requireAuth();
    return NextResponse.json({ enabled: telegramEnabled() });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}
