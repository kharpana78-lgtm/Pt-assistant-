import { NextRequest, NextResponse } from "next/server";
import { desc, eq, ilike } from "drizzle-orm";
import { db } from "@/db";
import { conversations, messages, memories, records } from "@/db/schema";
import { runAssistant } from "@/lib/engine/assistant";
import { webhookSecret, telegramEnabled, tgSend, tgSendPhoto, tgSendAudio, tgDownloadFile, tgTyping, mdToTelegram, allowedUsers } from "@/lib/telegram";
import { rateLimit } from "@/lib/security";
import { renderVisualPng } from "@/lib/engine/visualImage";
import type { VisualPayload } from "@/lib/knowledge/visuals";
import { pack, unpack } from "@/lib/engine/vault";
import { textToSpeechMp3 } from "@/lib/tts";
import { transcribeVoiceNote } from "@/lib/stt";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** In-memory dedupe: Telegram retries on timeout — never answer twice. */
const seenUpdates = new Set<number>();
function seen(id: number | undefined): boolean {
  if (id === undefined) return false;
  if (seenUpdates.has(id)) return true;
  seenUpdates.add(id);
  if (seenUpdates.size > 500) {
    const arr = Array.from(seenUpdates);
    arr.slice(0, 250).forEach((x) => seenUpdates.delete(x));
  }
  return false;
}

/** Free WhatsApp-style bridge: Telegram messages are answered by the same
 *  assistant brain, using the site's own server — no extra number, no cost. */
export async function POST(req: NextRequest) {
  if (!telegramEnabled()) return NextResponse.json({ ok: false }, { status: 503 });

  // Verify the update really comes from Telegram
  const secret = req.headers.get("x-telegram-bot-api-secret-token");
  if (!secret || secret !== webhookSecret()) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  const update = (await req.json().catch(() => null)) as {
    update_id?: number;
    message?: {
      chat?: { id?: number };
      from?: { id?: number; first_name?: string };
      text?: string;
      voice?: { file_id?: string; duration?: number };
    };
  } | null;
  const msg = update?.message;
  if (!msg?.chat?.id) return NextResponse.json({ ok: true });
  if (!msg.text && !msg.voice) return NextResponse.json({ ok: true });
  if (seen(update?.update_id)) return NextResponse.json({ ok: true });

  const chatId = msg.chat.id;
  const fromId = String(msg.from?.id ?? "");

  /* ---- ANTI-HACK ACCESS CONTROL ----
     1. Env allowlist wins when set (TELEGRAM_ALLOWED_USER_IDS).
     2. Otherwise the DB auto-lock: the FIRST user ever to message becomes
        the owner; every stranger afterwards is silently ignored. */
  const envAllow = allowedUsers();
  if (envAllow.length > 0 && !envAllow.includes(fromId)) {
    return NextResponse.json({ ok: true });
  }
  if (envAllow.length === 0) {
    const acl = await loadAcl();
    if (acl.length === 0) {
      await saveAcl([fromId]); // auto-lock to the first user (the owner)
    } else if (!acl.includes(fromId)) {
      return NextResponse.json({ ok: true }); // stranger → silent drop
    }
  }
  if (!rateLimit(`tg:${chatId}`, 20, 60 * 1000)) return NextResponse.json({ ok: true });

  const name = msg.from?.first_name ?? "Doctor";

  /* SYNCHRONOUS processing: the reply is generated INSIDE this request.
     This keeps the Railway instance awake for the whole generation — the
     previous ack-then-background pattern let the container sleep mid-thought,
     silently killing replies on the free plan. Capped at 55s (Telegram's
     webhook window is ~60s), with dedupe protecting against retries. */
  try {
    await Promise.race([
      handleTelegramMessage(chatId, fromId, name, msg.text?.trim() ?? "", msg.voice?.file_id),
      new Promise((_, reject) => setTimeout(() => reject(new Error("handler timeout 55s")), 55000)),
    ]);
  } catch (e) {
    console.error("telegram handler", e);
    try {
      await tgSend(chatId, "الرد أخد وقت أطول من اللازم أو حصلت عثرة — جرب تبعت تاني 🙏");
    } catch { /* send best-effort */ }
  }
  return NextResponse.json({ ok: true });
}

/* ---------- per-chat voice mode (kind: tg_voice, title: chatId) ---------- */
async function voiceMode(chatId: number): Promise<boolean> {
  try {
    const rows = await db.select({ data: records.data }).from(records).where(eq(records.kind, "tg_voice")).limit(200);
    const mine = rows.find((r) => String((r.data as { chatId?: number } | undefined)?.chatId) === String(chatId));
    return Boolean((mine?.data as { on?: boolean } | undefined)?.on);
  } catch {
    return false;
  }
}

async function setVoiceMode(chatId: number, on: boolean): Promise<void> {
  try {
    const rows = await db.select({ id: records.id, data: records.data }).from(records).where(eq(records.kind, "tg_voice")).limit(200);
    const mine = rows.find((r) => String((r.data as { chatId?: number } | undefined)?.chatId) === String(chatId));
    if (mine) await db.update(records).set({ data: { chatId, on } }).where(eq(records.id, mine.id));
    else await db.insert(records).values({ kind: "tg_voice", title: `voice-${chatId}`, data: { chatId, on } });
  } catch { /* non-fatal */ }
}

async function handleTelegramMessage(chatId: number, fromId: string, name: string, rawText: string, voiceFileId?: string) {
  await tgTyping(chatId);

  /* ---- VOICE NOTE IN → transcribe on our own server (Whisper, free) ---- */
  let text = rawText;
  let fromVoice = false;
  if (voiceFileId) {
    const audio = await tgDownloadFile(voiceFileId);
    if (audio) {
      await tgSend(chatId, "🎧 بسمع رسالتك وبحولها لكلام… (أول مرة بتاخد وقت تحميل الموديل، بعدها أسرع)");
      try {
        const transcribed = await transcribeVoiceNote(audio);
        if (transcribed.length < 2) {
          await tgSend(chatId, "مقدرتش أفهم الكلام في الرسالة دي — جرب تاني بصوت أوضح وأقرب للمايك، أو اكتبها نص.");
          return;
        }
        fromVoice = true;
        text = transcribed;
        await tgSend(chatId, `🗣️ سمعتك بتقول: «${transcribed}»\n⏳ بجهز الرد…`);
      } catch (e) {
        console.error("STT failed", e);
        const reason = e instanceof Error ? e.message : String(e);
        await tgSend(chatId, `التحويل الصوتي واجه مشكلة: ${reason}\nاكتب سؤالك نص وأنا معاك فوراً 🙏`);
        return;
      }
    }
  }

  /* ---- /doctor: self-diagnostics the user can run anytime ---- */
  if (/^\/doctor( |$)/i.test(text)) {
    const { ffmpegAvailable, ffmpegPath, getSTT } = await import("@/lib/stt");
    const lines: string[] = ["🩺 <b>فحص ذاتي</b>"];
    try {
      const ff = await ffmpegAvailable();
      lines.push(ff ? `✅ ffmpeg جاهز (${ffmpegPath().slice(-28)})` : "❌ ffmpeg مش موجود");
    } catch (e) { lines.push(`❌ ffmpeg: ${e instanceof Error ? e.message : e}`); }
    try {
      await Promise.race([getSTT(), new Promise((_, rej) => setTimeout(() => rej(new Error("timeout 90s")), 90000))]);
      lines.push("✅ موديل التعرف على الكلام (Whisper) جاهز");
    } catch (e) { lines.push(`❌ موديل الكلام: ${e instanceof Error ? e.message : e}`); }
    try {
      const { textToSpeechMp3 } = await import("@/lib/tts");
      const mp3 = await textToSpeechMp3("الفحص الذاتي يعمل بنجاح.");
      lines.push(mp3 ? "✅ توليد الصوت جاهز" : "❌ توليد الصوت فشل");
    } catch (e) { lines.push(`❌ توليد الصوت: ${e instanceof Error ? e.message : e}`); }
    await tgSend(chatId, lines.join("\n"));
    return;
  }

  /* ---- /voice toggles voice replies ---- */
  if (/^\/voice( |$)/i.test(text)) {
    const current = await voiceMode(chatId);
    await setVoiceMode(chatId, !current);
    await tgSend(chatId, !current
      ? "🔊 وضع الصوت مفعّل — من دلوقتي كل ردودي هتوصلك نص + صوت."
      : "🔇 وضع الصوت متوقف — الردود نص بس.");
    return;
  }

  if (/^\/(start|help)( |$)/i.test(text)) {
    await tgSend(chatId, HELP_TEXT);
    return;
  }

  /* ---- bot shortcuts into the site's knowledge tools ---- */
  if (/^\/exercises\s+(.+)/i.test(text) || /^تمارين\s+(.+)/.test(text)) {
    const target = (text.match(/^\/exercises\s+(.+)/i) || text.match(/^تمارين\s+(.+)/))?.[1] ?? "";
    const { exercisesForRegion } = await import("@/lib/knowledge/exercises");
    const exs = exercisesForRegion(target, 8);
    if (exs.length > 0) {
      const lines = exs.map((e, i) => `${i + 1}. ${e.ar} — ${e.dose}\n   ${e.why} 🎬 ${e.video}`);
      await tgSend(chatId, `🏋️ تمارين مناسبة لـ «${target}»:\n\n${lines.join("\n")}`);
    } else {
      await tgSend(chatId, `ملاقيتش تمارين محددة لـ «${target}». جرب منطقة أوضح زي: ركبة، كتف، رقبة، ظهر، كاحل.`);
    }
    return;
  }

  const wantsVoiceReply = fromVoice || /بصوتك|بالصوت|قولي بصوت|اسمعها|اقرأهالي|اقراهالي|بصوت عالي|بصوتٍ|بصوت /i.test(text) || (await voiceMode(chatId));

  // Persistent conversation per Telegram chat
  const tgTitle = `TG-${chatId}`;
  const existing = await db.select({ id: conversations.id }).from(conversations).where(eq(conversations.title, tgTitle)).limit(1);
  let conversationId: string;
  if (existing[0]) {
    conversationId = existing[0].id;
    await db.update(conversations).set({ updatedAt: new Date() }).where(eq(conversations.id, conversationId));
  } else {
    const created = await db.insert(conversations).values({ title: tgTitle }).returning({ id: conversations.id });
    conversationId = created[0].id;
    await tgSend(chatId, `أهلاً دكتور محمود 👋 ده خط مباشر بيني وبينك — نفس دماغ المساعد كاملة: حالات، أبحاث، بروتوكولات، مقارنات، تغذية. اكتب /help للأوامر.`);
  }

  const history = await db
    .select({ role: messages.role, content: messages.content })
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(desc(messages.createdAt))
    .limit(8);

  const recalled = await recall(text);

  const result = await runAssistant({
    message: text,
    history: history.reverse(),
    webEnabled: true,
    memories: recalled,
  });

  await db.insert(messages).values({ conversationId, role: "user", content: text.slice(0, 12000) });
  await db.insert(messages).values({
    conversationId, role: "assistant", content: result.markdown,
    meta: { via: "telegram", from: fromId, fromName: name },
  });
  if (result.memory) {
    const dup = await db.select({ id: memories.id }).from(memories).where(eq(memories.topic, result.memory.topic)).limit(1);
    if (dup[0]) await db.update(memories).set({ content: pack(result.memory.content) }).where(eq(memories.id, dup[0].id));
    else await db.insert(memories).values({ topic: result.memory.topic, content: pack(result.memory.content), kind: result.memory.kind, source: result.sources[0] ?? null });
  }

  /* ---- VISUALS: render server-side and send as a real image ---- */
  const visualMatch = result.markdown.match(/```visual\s*\n([\s\S]*?)```/);
  const textOnly = result.markdown.replace(/```visual\s*\n[\s\S]*?```/g, "").trim();
  let imageSent = false;
  if (visualMatch) {
    try {
      const payload = JSON.parse(visualMatch[1]) as VisualPayload;
      const png = await renderVisualPng(payload);
      if (png) {
        await tgSendPhoto(chatId, png, payload.title ? `✦ ${payload.title}` : undefined);
        imageSent = true;
      }
    } catch { /* fall back to text */ }
  }
  if (textOnly.length > 0 || !imageSent) {
    await tgSend(chatId, mdToTelegram(textOnly.length > 0 ? textOnly : result.markdown));
  }

  /* ---- VOICE OUT: real Egyptian-Arabic neural voice (free, keyless) ---- */
  if (wantsVoiceReply) {
    const mp3 = await textToSpeechMp3(result.markdown);
    if (mp3) await tgSendAudio(chatId, mp3);
    else await tgSend(chatId, "معلش، توليد الصوت اتعثر المرة دي — الرد النصي فوق هو المرجع.");
  }
}

async function loadAcl(): Promise<string[]> {
  try {
    const rows = await db.select({ data: records.data }).from(records).where(eq(records.kind, "telegram_acl")).limit(1);
    const ids = (rows[0]?.data as { userIds?: string[] } | undefined)?.userIds ?? [];
    return ids;
  } catch {
    return [];
  }
}

async function saveAcl(userIds: string[]): Promise<void> {
  try {
    const rows = await db.select({ id: records.id }).from(records).where(eq(records.kind, "telegram_acl")).limit(1);
    if (rows[0]) await db.update(records).set({ data: { userIds } }).where(eq(records.id, rows[0].id));
    else await db.insert(records).values({ kind: "telegram_acl", title: "Telegram owner lock", data: { userIds } });
  } catch { /* non-fatal */ }
}

const HELP_TEXT = [
  "<b>✦ DR Mahmoud PT Medical — Telegram Line</b>",
  "أنا نفس مساعد الموقع، بخط مباشر من سيرفرك:",
  "",
  "🎤 <b>مكالمات صوتية:</b> ابعت رسالة صوتية وأنا هسمعها وأفهمها وأرد عليك <b>بصوتي</b> — أو اكتب /voice عشان كل ردودي تبقى صوتية",
  "🗣️ أو اكتب «بصوتك» بعد أي سؤال وهرد بصوتي",
  "🩺 ابعت حالة مريض كاملة → تحليل + بروتوكول",
  "📚 «ابحث عن…» → مسح أبحاث متوازي (ويب + PEDro + CORE + OpenAlex)",
  "🖼️ «اعمل خريطة ذهنية / ستيكي نوتس عن…» → صور حقيقية",
  "⚖️ «قارن بين … و …» → جدول مقارنة سريري",
  "🍽️ «نظام تغذية لمريض سكري …» → خطة بالأمراض المصاحبة",
  "🏋️ «تمارين ركبة» أو «تمارين كتف» → تمارين محددة بالجرعة ولينك مشاهدة",
  "🩺 /doctor → فحص ذاتي لحالة الصوت والموديلات",
  "",
  "عندي 204 تمرين و1367 موضوع و29 بروتوكول — اسأل في أي حاجة. كل محادثة محفوظة في ذاكرتي الدائمة.",
].join("\n");

/** Lightweight memory recall (shared behavior with the web chat). */
async function recall(message: string): Promise<Array<{ topic: string; content: string }>> {
  try {
    const norm = (s: string) => s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا");
    const toks = norm(message).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 3);
    if (toks.length === 0) return [];
    const rows = await db.select({ topic: memories.topic, content: memories.content }).from(memories).orderBy(desc(memories.createdAt)).limit(400);
    return rows
      .map((r) => {
        const content = unpack(r.content);
        const nt = norm(r.topic);
        const nc = norm(content.slice(0, 1200));
        let score = 0;
        for (const w of toks) {
          if (nt.includes(w)) score += 4;
          else if (nc.includes(w)) score += 1;
        }
        return { topic: r.topic, content, score };
      })
      .filter((r) => r.score >= 3)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2)
      .map(({ topic, content }) => ({ topic, content }));
  } catch {
    return [];
  }
}
