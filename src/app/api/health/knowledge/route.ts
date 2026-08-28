import { NextResponse } from "next/server";
import { TOPICS } from "@/lib/knowledge/topics";
import { CONDITIONS } from "@/lib/knowledge/conditions";
import { PROTOCOLS } from "@/lib/knowledge/protocols";
import { ASSESSMENTS } from "@/lib/knowledge/assessments";
import { ABBREVIATIONS } from "@/lib/knowledge/abbreviations";
import { DICTIONARY } from "@/lib/knowledge/dictionary";
import { TECHNIQUES } from "@/lib/knowledge/techniques";
import { EXERCISES, PROGRAMS } from "@/lib/knowledge/exercises";
import { EVIDENCE_SNAPSHOTS } from "@/lib/knowledge/evidence";
import { llmEnabled, llmProvider, llmMode, llmNetwork, llmTelemetry } from "@/lib/engine/llm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public knowledge inventory (counts only — zero sensitive data).
 *  Lets anyone verify what's actually live on the server. */
export async function GET() {
  return NextResponse.json({
    ok: true,
    live: true,
    knowledge: {
      topics: TOPICS.length,
      conditions: CONDITIONS.length,
      protocols: PROTOCOLS.length,
      assessments: ASSESSMENTS.length,
      abbreviations: ABBREVIATIONS.length,
      dictionaryTerms: DICTIONARY.length,
      techniques: TECHNIQUES.length + 1, // +1 = Al-Razi method
      exercises: Object.keys(EXERCISES).length,
      conditionPrograms: PROGRAMS.length,
      evidenceSnapshots: EVIDENCE_SNAPSHOTS.length,
    },
    voice: {
      stt: "whisper-tiny (q8) + medical correction layer",
      tts: "Egyptian Arabic neural voice",
    },
    llm: {
      active: llmEnabled(),
      provider: llmProvider(),
      mode: llmMode(),
      network: llmNetwork(),
      mesh: llmTelemetry(),
      router: "neural mesh v2 — circuit breakers · adaptive ordering · parallel race",
      cache: "semantic (exact + fuzzy) — repeated/similar questions answer at zero cost",
      note: "Model network cascades free gateways first. Add GROQ_API_KEY for free open models (Llama/DeepSeek/Qwen). Set LLM_FREE_ONLY=false to allow DeepSeek/Kimi/OpenAI/Claude.",
    },
  });
}
