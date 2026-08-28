/**
 * AUTO-UPDATE BROADCAST — whenever the platform boots with a new APP_VERSION,
 * the change is recorded in the DB and pushed INSTANTLY to the owner through
 * the same Telegram bot. The site updates itself into the bot — zero manual
 * steps, on every deploy (Railway or anywhere else).
 */

import { eq } from "drizzle-orm";
import { pool, db } from "@/db";
import { records } from "@/db/schema";
import { allowedUsers, telegramEnabled, tgSend } from "@/lib/telegram";

export const APP_VERSION = process.env.APP_VERSION || "3.1.0";

const CHANGELOG = process.env.APP_CHANGELOG || [
  "✦ دماغ تفكير عميق مجانية بالكامل بدون أي مفاتيح (موديلات مفتوحة على سيرفرات خارجية)",
  "✦ شبكة موديلات ذاتية الشفاء: أي موديل يتعثر يُستبدل تلقائياً في أجزاء من الثانية",
  "✦ البوت بيوصله إشعار التحديث ده تلقائياً مع كل نسخة جديدة",
].join("\n");

/** Compare the running version with the one stored in the DB; on change,
 *  persist it and announce the update to every authorized Telegram user. */
export async function checkAndBroadcastUpdate(): Promise<{ changed: boolean; version: string }> {
  try {
    const row = await pool.query("SELECT value FROM system_meta WHERE key = 'app_version'");
    const previous = (row.rows[0]?.value as string | undefined) ?? null;
    if (previous === APP_VERSION) return { changed: false, version: APP_VERSION };

    await pool.query(
      `INSERT INTO system_meta (key, value) VALUES ('app_version', $1)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
      [APP_VERSION],
    );

    if (previous !== null && telegramEnabled()) {
      // Targets: explicit env allowlist first, otherwise the bot's owner ACL
      let targets = allowedUsers();
      if (targets.length === 0) {
        try {
          const rows = await db.select({ data: records.data }).from(records).where(eq(records.kind, "telegram_acl")).limit(1);
          targets = (rows[0]?.data as { userIds?: string[] } | undefined)?.userIds ?? [];
        } catch { targets = []; }
      }
      const message = [
        `🚀 <b>المنصة اتحدّثت تلقائياً</b> — النسخة <b>v${APP_VERSION}</b>`,
        `(النسخة السابقة: v${previous})`,
        "",
        "<b>الجديد في التحديث:</b>",
        CHANGELOG,
        "",
        "كل حاجة شغالة زي ما هي — نفس الدخول، نفس المحادثات، نفس الذاكرة. ✦",
      ].join("\n");
      for (const chatId of targets) {
        await tgSend(chatId, message);
      }
    }
    console.log(`[version] ${previous ?? "fresh install"} → v${APP_VERSION}`);
    return { changed: true, version: APP_VERSION };
  } catch (e) {
    console.error("[version] update check failed:", e instanceof Error ? e.message : e);
    return { changed: false, version: APP_VERSION };
  }
}
