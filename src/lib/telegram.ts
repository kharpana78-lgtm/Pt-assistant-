/**
 * TELEGRAM LAYER — free messaging bridge (no extra number, no budget).
 * Converts the assistant's rich markdown into Telegram-safe HTML and
 * delivers it in chunks through the Bot API.
 */

const API = "https://api.telegram.org";

function botToken(): string | null {
  return process.env.TELEGRAM_BOT_TOKEN ?? null;
}

export function webhookSecret(): string | null {
  const t = botToken();
  if (!t) return null;
  // Deterministic private secret derived from the bot token itself
  let h = 0;
  const s = t + "::ptm-webhook-secret";
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  }
  return `ptm${Math.abs(h).toString(36)}${t.slice(-6)}`;
}

export function telegramEnabled(): boolean {
  return Boolean(botToken());
}

/* ---------- formatting ---------- */

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Markdown → Telegram HTML subset, tables flattened, visuals dropped. */
export function mdToTelegram(md: string): string {
  const lines = md.split("\n").filter((l) => !l.trim().startsWith("```"));
  const out: string[] = [];
  let inTable = false;
  for (const line of lines) {
    const t = line.trim();
    if (t.startsWith("|")) {
      if (/^\|[\s\-|]+\|$/.test(t)) continue; // separator row
      inTable = true;
      out.push("▪ " + t.split("|").map((c) => c.trim()).filter(Boolean).join(" — "));
      continue;
    }
    inTable = false;
    let l = escapeHtml(line);
    l = l
      .replace(/^#### (.*)$/, "<b>$1</b>")
      .replace(/^### (.*)$/, "<b>✦ $1</b>")
      .replace(/^## (.*)$/, "<b>$1</b>")
      .replace(/^# (.*)$/, "<b>$1</b>")
      .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
      .replace(/(^|[\s>])_([^_]+)_/g, "$1<i>$2</i>")
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)')
      .replace(/^&gt; /, "❝ ");
    out.push(l);
  }
  void inTable;
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

export function chunkText(text: string, limit = 4000): string[] {
  const parts: string[] = [];
  let rest = text;
  while (rest.length > limit) {
    let cut = rest.lastIndexOf("\n", limit);
    if (cut < limit * 0.5) cut = limit;
    parts.push(rest.slice(0, cut));
    rest = rest.slice(cut);
  }
  if (rest.trim()) parts.push(rest);
  return parts;
}

/* ---------- Bot API calls ---------- */

/** Send a voice/audio message (TTS replies). */
export async function tgSendAudio(chatId: number | string, audio: Buffer, caption?: string): Promise<void> {
  const token = botToken();
  if (!token) return;
  try {
    const form = new FormData();
    form.append("chat_id", String(chatId));
    if (caption) form.append("caption", caption.slice(0, 900));
    form.append("audio", new Blob([new Uint8Array(audio)], { type: "audio/mpeg" }), "reply.mp3");
    await fetch(`${API}/bot${token}/sendAudio`, { method: "POST", body: form });
  } catch { /* non-fatal */ }
}

/** Download a file (voice note) from Telegram servers. */
export async function tgDownloadFile(fileId: string): Promise<Buffer | null> {
  const token = botToken();
  if (!token) return null;
  try {
    const meta = await (await fetch(`${API}/bot${token}/getFile?file_id=${encodeURIComponent(fileId)}`)).json() as {
      ok: boolean; result?: { file_path?: string };
    };
    if (!meta.ok || !meta.result?.file_path) return null;
    const res = await fetch(`${API}/file/bot${token}/${meta.result.file_path}`);
    if (!res.ok) return null;
    return Buffer.from(await res.arrayBuffer());
  } catch {
    return null;
  }
}

/** Send a real image (visuals generated server-side). */
export async function tgSendPhoto(chatId: number | string, image: Buffer, caption?: string): Promise<void> {
  const token = botToken();
  if (!token) return;
  try {
    const form = new FormData();
    form.append("chat_id", String(chatId));
    if (caption) form.append("caption", caption.slice(0, 900));
    form.append("photo", new Blob([new Uint8Array(image)], { type: "image/png" }), "visual.png");
    await fetch(`${API}/bot${token}/sendPhoto`, { method: "POST", body: form });
  } catch { /* non-fatal */ }
}

export async function tgSend(chatId: number | string, text: string): Promise<void> {
  const token = botToken();
  if (!token) return;
  for (const part of chunkText(text)) {
    try {
      await fetch(`${API}/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text: part, parse_mode: "HTML", disable_web_page_preview: true }),
      });
    } catch { /* delivery failure is non-fatal */ }
  }
}

export async function tgTyping(chatId: number | string): Promise<void> {
  const token = botToken();
  if (!token) return;
  try {
    await fetch(`${API}/bot${token}/sendChatAction`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, action: "typing" }),
    });
  } catch { /* noop */ }
}

export async function setTelegramWebhook(webhookUrl: string): Promise<{ ok: boolean; description?: string }> {
  const token = botToken();
  const secret = webhookSecret();
  if (!token || !secret) return { ok: false, description: "TELEGRAM_BOT_TOKEN missing" };
  try {
    const res = await fetch(`${API}/bot${token}/setWebhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: webhookUrl, secret_token: secret, allowed_updates: ["message"] }),
    });
    return (await res.json()) as { ok: boolean; description?: string };
  } catch (e) {
    return { ok: false, description: e instanceof Error ? e.message : "network error" };
  }
}

export function allowedUsers(): string[] {
  return (process.env.TELEGRAM_ALLOWED_USER_IDS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
}
