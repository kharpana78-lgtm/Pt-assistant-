/**
 * ENGINE LAYER — the Vault: compressed long-term storage.
 * Research & memories are gzip-compressed before hitting the database
 * (~70-80% smaller), and fully restored byte-for-byte on recall.
 */

import { gzipSync, gunzipSync } from "node:zlib";

const MARK = "GZ:";

/** Compress before storage. Small texts stay plain (overhead not worth it). */
export function pack(text: string): string {
  if (!text || text.length < 600) return text;
  try {
    return MARK + gzipSync(Buffer.from(text, "utf8"), { level: 9 }).toString("base64");
  } catch {
    return text;
  }
}

/** Restore exactly what was stored. Plain texts pass through untouched. */
export function unpack(stored: string): string {
  if (!stored || !stored.startsWith(MARK)) return stored;
  try {
    return gunzipSync(Buffer.from(stored.slice(MARK.length), "base64")).toString("utf8");
  } catch {
    return stored;
  }
}

/** Storage ratio for dashboards ("compressed 78%"). */
export function packStats(original: string): { stored: number; saved: number } {
  const packed = pack(original);
  return { stored: packed.length, saved: Math.max(0, original.length - packed.length) };
}
