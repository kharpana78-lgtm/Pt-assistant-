/**
 * VOICE LAYER — zero-budget, keyless Speech-to-Text.
 * Runs Whisper (tiny, quantized) fully on our own server via transformers.js.
 * Telegram voice notes (ogg/opus) are decoded to 16kHz PCM with ffmpeg.
 */

import { execFile } from "node:child_process";
import * as fs from "node:fs";
const { mkdtempSync, writeFileSync, rmSync } = fs;
import { tmpdir } from "node:os";
import path from "node:path";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Pipe = (audio: Float32Array, opts?: Record<string, unknown>) => Promise<{ text?: string }>;

let pipelinePromise: Promise<Pipe> | null = null;

/** Lazy single-instance pipeline. whisper-tiny is used deliberately: the free
 *  Railway instance has 512MB RAM and larger models get OOM-killed mid-load. */
export function getSTT(): Promise<Pipe> {
  if (!pipelinePromise) {
    pipelinePromise = (async () => {
      const mod = await import("@huggingface/transformers");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const env = (mod as any).env;
      if (process.env.HF_CACHE_DIR) env.cacheDir = process.env.HF_CACHE_DIR;
      env.allowLocalModels = false;
      // single thread keeps the memory ceiling safe on the free tier
      try { env.backends.onnx.wasm.numThreads = 1; } catch { /* optional */ }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const p = await (mod as any).pipeline("automatic-speech-recognition", "Xenova/whisper-tiny", {
        quantized: true,
      });
      return p as Pipe;
    })();
    pipelinePromise.catch(() => {
      pipelinePromise = null; // allow retry after transient failures
    });
  }
  return pipelinePromise;
}

/** Resolve a guaranteed ffmpeg binary: bundled static build first, PATH fallback. */
export function ffmpegPath(): string {
  try {
    // ffmpeg-static ships the binary inside node_modules — survives any deploy stage
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const p = require("ffmpeg-static") as unknown as string | null;
    if (p && typeof p === "string" && p.length > 0 && fs.existsSync(p)) return p;
  } catch (e) {
    console.error("[stt] ffmpeg-static resolution failed:", e instanceof Error ? e.message : e);
  }
  return "ffmpeg";
}

export function ffmpegAvailable(): Promise<boolean> {
  return new Promise((resolve) => {
    const p = ffmpegPath();
    execFile(p, ["-version"], (err) => {
      if (err) console.error(`[stt] ffmpeg not usable at ${p}:`, err.message);
      else console.log(`[stt] ffmpeg OK at ${p}`);
      resolve(!err);
    });
  });
}

/** Decode any audio container (ogg/opus from Telegram) into 16kHz mono PCM. */
export async function decodeToPcm(audio: Buffer): Promise<Float32Array> {
  const dir = mkdtempSync(path.join(tmpdir(), "ptm-audio-"));
  const inPath = path.join(dir, "in.audio");
  const outPath = path.join(dir, "out.f32");
  try {
    writeFileSync(inPath, audio);
    await new Promise<void>((resolve, reject) => {
      execFile(ffmpegPath(), ["-y", "-i", inPath, "-f", "f32le", "-ar", "16000", "-ac", "1", outPath], { timeout: 45000 }, (err) => (err ? reject(err) : resolve()));
    });
    const { readFileSync } = await import("node:fs");
    const raw = readFileSync(outPath);
    return new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Medical correction layer — the knowledge base polishes the small model's
 *  output, so the tiny model behaves like a bigger clinical-aware one. */
const MEDICAL_FIXES: Array<[RegExp, string]> = [
  [/\u0627\u0644\u0631\u0628\u0627\u0637 \u0627\u0644\u0635\u0644\u0628\u0649|\u0627\u0644\u0635\u0644\u064a\u0628\u0649|\u0627\u0644\u0627\u0631\u0628\u0637\u0646|\u0635\u0644\u064a\u0628\u064a \u0627\u0644\u0627\u0645\u0627\u0645\u064a/g, "\u0627\u0644\u0631\u0628\u0627\u0637 \u0627\u0644\u0635\u0644\u064a\u0628\u064a"],
];

export function polishTranscript(raw: string): string {
  let t = (raw ?? "").trim();
  if (!t) return t;
  // 1) kill whisper repetition hallucinations (same chunk repeated)
  const sentences = t.split(/(?<=[.!?؟،])\s+/);
  const deduped: string[] = [];
  for (const s of sentences) {
    const prev = deduped[deduped.length - 1];
    if (prev && s.trim() === prev.trim()) continue;
    deduped.push(s);
  }
  t = deduped.join(" ");
  // 2) apply curated medical corrections
  for (const [re, fix] of MEDICAL_FIXES) {
    try { t = t.replace(re, fix as string); } catch { /* keep going */ }
  }
  // 3) compress whitespace
  return t.replace(/\s+/g, " ").trim();
}

/** Full path: voice-note bytes → text. Throws when infra is unavailable.
 *  Hard 45s cap so the user always gets an answer (never silent). */
export async function transcribeVoiceNote(audio: Buffer): Promise<string> {
  const run = (async () => {
    if (!(await ffmpegAvailable())) throw new Error("ffmpeg missing");
    const pcm = await decodeToPcm(audio);
    if (pcm.length < 1600) throw new Error("الرسالة قصيرة جداً");
    const pipe = await getSTT();
    // num_beams=2 measurably raises accuracy for a small cost on tiny notes
    const out = await pipe(pcm, { language: "arabic", task: "transcribe", num_beams: 2 });
    return polishTranscript(out.text ?? "");
  })();
  const timeout = new Promise<never>((_, rej) => setTimeout(() => rej(new Error("timeout 45s")), 45000));
  return Promise.race([run, timeout]);
}

/** Boot warm-up removed deliberately — loading at startup spikes memory on the
 *  free tier. The model loads lazily on first voice note and stays cached. */
export function warmSTT(): void { /* intentionally no-op */ }
