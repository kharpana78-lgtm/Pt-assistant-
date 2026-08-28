/**
 * ENGINE LAYER — LLM backbone (Medooo-class architecture).
 * Multi-provider client: Gemini (free tier) / Groq / any OpenAI-compatible API.
 * The assistant routes deep reasoning through the LLM when a key is present,
 * enriched with our clinical knowledge as context. Without a key, the
 * knowledge engine keeps working — nothing is lost.
 *
 * Activate by setting ONE of these on the server:
 *   GEMINI_API_KEY  |  GROQ_API_KEY  |  OPENAI_API_KEY (+ optional OPENAI_BASE_URL, OPENAI_MODEL)
 */

export function llmEnabled(): boolean {
  return Boolean(process.env.GEMINI_API_KEY || process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY);
}

export function llmProvider(): string {
  if (process.env.GEMINI_API_KEY) return "gemini";
  if (process.env.GROQ_API_KEY) return "groq";
  if (process.env.OPENAI_API_KEY) return "openai";
  return "none";
}

interface LlmMessage { role: "system" | "user" | "assistant"; content: string }

async function callGemini(messages: LlmMessage[]): Promise<string> {
  const key = process.env.GEMINI_API_KEY!;
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  const contents = messages.filter((m) => m.role !== "system").map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));
  const systemInstruction = messages.find((m) => m.role === "system");
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents,
        ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction.content }] } } : {}),
        generationConfig: { temperature: 0.4, maxOutputTokens: 4096 },
      }),
    },
  );
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
  const d = (await res.json()) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
  return d.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
}

async function callOpenAiCompat(messages: LlmMessage[], base: string, key: string, model: string): Promise<string> {
  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model, messages, temperature: 0.4, max_tokens: 4096 }),
  });
  if (!res.ok) throw new Error(`LLM HTTP ${res.status}`);
  const d = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  return d.choices?.[0]?.message?.content ?? "";
}

/** Single entry point. Throws when no provider works. */
export async function llmChat(messages: LlmMessage[]): Promise<string> {
  const provider = llmProvider();
  if (provider === "gemini") return callGemini(messages);
  if (provider === "groq")
    return callOpenAiCompat(messages, "https://api.groq.com/openai/v1", process.env.GROQ_API_KEY!, process.env.GROQ_MODEL || "llama-3.3-70b-versatile");
  if (provider === "openai")
    return callOpenAiCompat(
      messages,
      process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
      process.env.OPENAI_API_KEY!,
      process.env.OPENAI_MODEL || "gpt-4o-mini",
    );
  throw new Error("no LLM provider configured");
}

export const SYSTEM_PROMPT_AR = `أنت المساعد السريري الخاص بموقع DR Mahmoud PT Medical — أخصائي علاج طبيعي خبير يخدم دكتور علاج طبيعي.
قواعدك:
- تجاوب بالعربي المصري البسيط مع المصطلحات الإنجليزية بين قوسين لما تفيد.
- إجابات عملية إكلينيكية: تقييمات، تمارين بجرعاتها، بروتوكولات، أعلام حمراء.
- تستخدم المعرفة السريرية المرفقة في السياق كمصدر أول، وتوضح لما تكون غير متأكد.
- لو الحالة فيها أعلام حمراء تذكر الإحالة فوراً.
- تنسيق الرد: عناوين قصيرة + نقط واضحة، بدون حشو.`;
