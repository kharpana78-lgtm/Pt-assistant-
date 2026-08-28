/**
 * SECURITY LAYER — TOTP two-factor authentication (RFC 6238).
 * Works with Google Authenticator, Authy, 1Password, etc. Pure Node crypto,
 * zero external services — the secret never leaves your server.
 */

import { createHmac, randomBytes } from "node:crypto";

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32Encode(buf: Buffer): string {
  let bits = 0, value = 0, out = "";
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += B32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  return out;
}

export function base32Decode(s: string): Buffer {
  const clean = s.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = 0, value = 0;
  const out: number[] = [];
  for (const ch of clean) {
    value = (value << 5) | B32.indexOf(ch);
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

export function generateSecret(): string {
  return base32Encode(randomBytes(20));
}

function hotp(secret: Buffer, counter: number): string {
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(counter));
  const digest = createHmac("sha1", secret).update(buf).digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const code = ((digest[offset] & 0x7f) << 24) | (digest[offset + 1] << 16) | (digest[offset + 2] << 8) | digest[offset + 3];
  return String(code % 1_000_000).padStart(6, "0");
}

export function currentTotp(secret: string, window = 0): string {
  const counter = Math.floor(Date.now() / 30_000) + window;
  return hotp(base32Decode(secret), counter);
}

/** Accepts the current code ±2 periods (±60s) to absorb phone clock drift. */
export function verifyTotp(secret: string, code: string): boolean {
  const clean = code.replace(/\s+/g, "");
  if (!/^\d{6}$/.test(clean)) return false;
  return [-2, -1, 0, 1, 2].some((w) => currentTotp(secret, w) === clean);
}

export function otpauthUri(secret: string, account = "mahmood"): string {
  return `otpauth://totp/PT-Medical:${account}?secret=${secret}&issuer=DR-Mahmoud-PT-Medical&digits=6&period=30`;
}
