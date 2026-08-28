import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "ptm_session";
// MUST stay in sync with src/lib/auth.ts (env override optional)
const SECRET = process.env.PTM_SECRET || "ptm-v3-7c9f1e54b2a8d60c3e91f7ab52d4e08c61a93b7f";

const PUBLIC_PREFIXES = ["/login", "/api/auth/login", "/api/health", "/api/telegram/webhook", "/manifest", "/images/", "/favicon", "/icons/", "/sw.js"];

async function hmacB64url(payload: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function parseB64url(s: string): string {
  const pad = s.replace(/-/g, "+").replace(/_/g, "/");
  return atob(pad + "=".repeat((4 - (pad.length % 4)) % 4));
}

async function sha256Hex16(input: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 16);
}

async function validToken(token: string | undefined, _ua: string): Promise<boolean> {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expected = await hmacB64url(payload);
  if (expected !== sig) return false;
  try {
    const data = JSON.parse(parseB64url(payload)) as { exp?: number; ua?: string };
    // Signature + expiry + 2FA protect the account; device binding removed so
    // the doctor can sign in from any of his devices.
    return typeof data.exp === "number" && data.exp > Date.now();
  } catch {
    return false;
  }
}

const SECURITY_HEADERS: Array<[string, string]> = [
  ["X-Content-Type-Options", "nosniff"],
  ["X-Frame-Options", "DENY"],
  ["Referrer-Policy", "strict-origin-when-cross-origin"],
  ["Permissions-Policy", "geolocation=(), payment=(), usb=()"],
];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const respond = (r: NextResponse) => {
    for (const [k, v] of SECURITY_HEADERS) r.headers.set(k, v);
    if (pathname.startsWith("/api/") && pathname !== "/api/health") {
      r.headers.set("Cache-Control", "no-store, max-age=0");
    }
    return r;
  };

  if (PUBLIC_PREFIXES.some((p) => pathname.startsWith(p))) return respond(NextResponse.next());

  const ok = await validToken(req.cookies.get(COOKIE_NAME)?.value, req.headers.get("user-agent") ?? "");
  if (!ok) {
    if (pathname.startsWith("/api/")) {
      return respond(NextResponse.json({ error: "unauthorized" }, { status: 401 }));
    }
    const url = new URL("/login", req.url);
    url.searchParams.set("next", pathname);
    return respond(NextResponse.redirect(url));
  }
  return respond(NextResponse.next());
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
