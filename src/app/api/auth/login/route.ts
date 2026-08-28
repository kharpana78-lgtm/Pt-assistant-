import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { records } from "@/db/schema";
import { credentialsValid, issueToken, tokenToCookie } from "@/lib/auth";
import { rateLimit, applySecurityHeaders, isSecureRequest } from "@/lib/security";
import { verifyTotp } from "@/lib/totp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const res0 = NextResponse.json({ error: "Too many attempts — try again in 10 minutes." }, { status: 429 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimit(`login:${ip}`, 8, 10 * 60 * 1000)) {
    applySecurityHeaders(res0);
    return res0;
  }

  try {
    const body = (await req.json()) as { username?: string; password?: string; code?: string };
    const username = (body.username ?? "").trim();
    const password = body.password ?? "";
    const fail = (msg: string, status: number, reason: string) => {
      void logAttempt(false, reason, req.headers.get("x-forwarded-for") ?? "unknown");
      const res = NextResponse.json({ error: msg }, { status });
      applySecurityHeaders(res);
      return res;
    };

    if (!credentialsValid(username, password)) return fail("Invalid credentials", 401, "bad credentials");

    // ---- SECOND FACTCTOR: TOTP gate ----
    const tfa = await read2fa();
    if (tfa?.enabled) {
      const code = (body.code ?? "").trim();
      if (!code) {
        const res = NextResponse.json({ require2fa: true });
        applySecurityHeaders(res);
        return res;
      }
      if (!verifyTotp(tfa.secret, code)) return fail("Invalid verification code", 401, "bad 2FA code");
    }

    const token = issueToken(username, req.headers.get("user-agent"));
    void logAttempt(true, "ok", req.headers.get("x-forwarded-for") ?? "unknown");
    const res = NextResponse.json({ ok: true, username });
    res.headers.set("Set-Cookie", tokenToCookie(token, isSecureRequest(req)));
    applySecurityHeaders(res);
    return res;
  } catch {
    const res = NextResponse.json({ error: "Bad request" }, { status: 400 });
    applySecurityHeaders(res);
    return res;
  }
}

async function read2fa(): Promise<{ secret: string; enabled: boolean } | null> {
  try {
    const rows = await db.select({ data: records.data }).from(records).where(eq(records.kind, "security_2fa")).limit(1);
    if (!rows[0]) return null;
    const d = rows[0].data as { secret?: string; enabled?: boolean };
    if (!d.secret || !d.enabled) return null;
    return { secret: d.secret, enabled: true };
  } catch {
    return null; // fail-open if the DB hiccups: password + device binding still protect
  }
}

async function logAttempt(ok: boolean, reason: string, ip: string) {
  try {
    await db.insert(records).values({
      kind: "security_log",
      title: ok ? "login ok" : "login blocked",
      data: { at: new Date().toISOString(), ok, reason, ip: String(ip).split(",")[0] },
    });
  } catch { /* non-fatal */ }
}
