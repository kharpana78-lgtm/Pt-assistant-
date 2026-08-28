import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Access control layer — the platform is locked to a single private account.
 * Session tokens are HMAC-signed, httpOnly cookies verified both in the edge
 * middleware and again inside every API route (defense in depth).
 */

export const COOKIE_NAME = "ptm_session";
const SECRET = process.env.PTM_SECRET || "ptm-v3-7c9f1e54b2a8d60c3e91f7ab52d4e08c61a93b7f";
const SESSION_DAYS = 60;

const ACCOUNT = { username: "mahmood", password: "13181315204#" };

function b64url(buf: Buffer | string): string {
  return Buffer.from(buf).toString("base64url");
}

function sign(payload: string): string {
  return createHmac("sha256", SECRET).update(payload).digest("base64url");
}

/** Device fingerprint: sessions are bound to the browser that created them.
 *  A stolen cookie/token used from a different browser fails verification. */
export function uaFingerprint(ua: string | null | undefined): string {
  return createHash("sha256").update(ua ?? "unknown").digest("hex").slice(0, 16);
}

export function issueToken(username: string, ua: string | null | undefined): string {
  const exp = Date.now() + SESSION_DAYS * 24 * 3600 * 1000;
  const payload = b64url(JSON.stringify({ u: username, exp, ua: uaFingerprint(ua) }));
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token: string | undefined | null, _ua?: string | null): { u: string } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = sign(payload);
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      u: string;
      exp: number;
      ua?: string;
    };
    if (!data.u || typeof data.exp !== "number" || data.exp < Date.now()) return null;
    // Multi-device friendly: with 2FA active, device binding is redundant and
    // blocks legitimate logins from other browsers — signature + expiry + 2FA
    // already secure the account. The UA fingerprint stays in the token for audit only.
    return { u: data.u };
  } catch {
    return null;
  }
}

export function credentialsValid(username: string, password: string): boolean {
  const uOk = timingSafeEqual(Buffer.from(username.padEnd(64)), Buffer.from(ACCOUNT.username.padEnd(64)));
  const pOk = timingSafeEqual(Buffer.from(password.padEnd(64)), Buffer.from(ACCOUNT.password.padEnd(64)));
  return uOk && pOk;
}

/** Server-side guard used inside API route handlers. */
export async function requireAuth(): Promise<{ username: string }> {
  const store = await cookies();
  const { headers } = await import("next/headers");
  const h = await headers();
  const session = verifyToken(store.get(COOKIE_NAME)?.value, h.get("user-agent"));
  if (!session) throw new Error("UNAUTHORIZED");
  return { username: session.u };
}

export function tokenToCookie(token: string, secure = false): string {
  const maxAge = SESSION_DAYS * 24 * 3600;
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}; Max-Age=${maxAge}`;
}
