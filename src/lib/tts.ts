/**
 * VOICE LAYER — zero-budget, keyless Text-to-Speech.
 * Uses Microsoft Edge's free neural TTS endpoint: real natural voices,
 * Egyptian Arabic (ar-EG-ShakirNeural) for Arabic, Guy for English.
 */

import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

const AR_VOICE = "ar-EG-ShakirNeural";
const EN_VOICE = "en-US-GuyNeural";

function hasArabic(s: string): boolean {
  return /[\u0600-\u06FF]/.test(s);
}

/** Clean markdown/emoji into speakable plain text. */
export function toSpeakable(md: string, max = 2400): string {
  return md
    .replace(/```[\s\S]*?```/g, " الرسم البياني متاح في الموقع. ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_#`>|]/g, " ")
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export async function textToSpeechMp3(text: string): Promise<Buffer | null> {
  const speak = toSpeakable(text);
  if (speak.length < 2) return null;
  try {
    const tts = new MsEdgeTTS();
    await tts.setMetadata(hasArabic(speak) ? AR_VOICE : EN_VOICE, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    // Newer versions expose toBuffer; fall back to streaming for safety
    const maybe = (tts as unknown as { toBuffer?: (t: string) => Promise<Buffer> }).toBuffer;
    if (typeof maybe === "function") {
      return await maybe.call(tts, speak);
    }
    const { audioStream } = tts.toStream(speak) as unknown as { audioStream: AsyncIterable<Uint8Array> };
    const chunks: Buffer[] = [];
    for await (const c of audioStream) chunks.push(Buffer.from(c));
    return Buffer.concat(chunks);
  } catch (e) {
    console.error("TTS failed", e instanceof Error ? e.message : e);
    return null;
  }
}
