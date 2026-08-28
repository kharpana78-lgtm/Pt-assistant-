import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { records } from "@/db/schema";
import { requireAuth, credentialsValid } from "@/lib/auth";
import { generateSecret, verifyTotp, otpauthUri } from "@/lib/totp";
import QRCode from "qrcode";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const KIND = "security_2fa";

async function get2fa(): Promise<{ id?: string; secret?: string; enabled?: boolean } | null> {
  const rows = await db.select().from(records).where(eq(records.kind, KIND)).limit(1);
  if (!rows[0]) return null;
  const d = rows[0].data as { secret?: string; enabled?: boolean };
  return { id: rows[0].id, secret: d.secret, enabled: d.enabled };
}

/** GET: 2FA status + recent login attempts (+ ?qr=1 renders the pending QR server-side) */
export async function GET(req: NextRequest) {
  try {
    await requireAuth();
    if (req.nextUrl.searchParams.get("qr") === "1") {
      const tfa = await get2fa();
      if (!tfa?.secret || tfa.enabled) return NextResponse.json({ error: "no pending setup" }, { status: 400 });
      const svg = await QRCode.toString(otpauthUri(tfa.secret), { type: "svg", margin: 1, color: { dark: "#0c141d", light: "#e9f0f6" } });
      return new NextResponse(svg, { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "no-store" } });
    }
    const tfa = await get2fa();
    const logs = await db.select().from(records).where(eq(records.kind, "security_log")).orderBy(desc(records.createdAt)).limit(25);
    return NextResponse.json({
      enabled: Boolean(tfa?.enabled),
      pending: Boolean(tfa?.secret && !tfa?.enabled),
      attempts: logs.map((l) => l.data),
    });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}

/** POST: {action: setup | verify | disable} */
export async function POST(req: NextRequest) {
  try {
    await requireAuth();
    const body = (await req.json()) as { action?: string; code?: string; password?: string };

    if (body.action === "setup") {
      const existing = await get2fa();
      if (existing?.enabled) return NextResponse.json({ error: "already enabled" }, { status: 400 });
      // IDEMPOTENT SETUP: if a pending secret already exists, keep it.
      // Regenerating on every click/reload would silently invalidate a QR the
      // doctor already scanned — the #1 cause of "wrong code" frustration.
      if (existing?.secret && !existing.enabled) {
        return NextResponse.json({ secret: existing.secret, otpauth: otpauthUri(existing.secret), resumed: true });
      }
      const secret = generateSecret();
      if (existing?.id) {
        await db.update(records).set({ data: { secret, enabled: false, pending: true } }).where(eq(records.id, existing.id));
      } else {
        await db.insert(records).values({ kind: KIND, title: "TOTP 2FA", data: { secret, enabled: false, pending: true } });
      }
      return NextResponse.json({ secret, otpauth: otpauthUri(secret) });
    }

    if (body.action === "regenerate") {
      const secret = generateSecret();
      const existing = await get2fa();
      if (existing?.enabled) return NextResponse.json({ error: "disable 2FA first" }, { status: 400 });
      if (existing?.id) await db.update(records).set({ data: { secret, enabled: false, pending: true } }).where(eq(records.id, existing.id));
      else await db.insert(records).values({ kind: KIND, title: "TOTP 2FA", data: { secret, enabled: false, pending: true } });
      return NextResponse.json({ secret, otpauth: otpauthUri(secret) });
    }

    if (body.action === "verify") {
      const tfa = await get2fa();
      if (!tfa?.secret) return NextResponse.json({ error: "run setup first" }, { status: 400 });
      if (!body.code || !verifyTotp(tfa.secret, body.code)) {
        return NextResponse.json({ error: "invalid code" }, { status: 400 });
      }
      await db.update(records).set({ data: { secret: tfa.secret, enabled: true, pending: false, enabledAt: new Date().toISOString() } }).where(eq(records.id, tfa.id!));
      return NextResponse.json({ ok: true, message: "2FA enabled — your account is now locked behind your authenticator app." });
    }

    if (body.action === "disable") {
      const tfa = await get2fa();
      if (!tfa?.enabled) return NextResponse.json({ error: "not enabled" }, { status: 400 });
      // Double confirmation: password + current TOTP code
      if (!credentialsValid("mahmood", body.password ?? "")) return NextResponse.json({ error: "wrong password" }, { status: 401 });
      if (!body.code || !verifyTotp(tfa.secret ?? "", body.code)) return NextResponse.json({ error: "invalid code" }, { status: 400 });
      await db.update(records).set({ data: { enabled: false, pending: false, disabledAt: new Date().toISOString() } }).where(eq(records.id, tfa.id!));
      return NextResponse.json({ ok: true, message: "2FA disabled." });
    }

    return NextResponse.json({ error: "unknown action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
}
