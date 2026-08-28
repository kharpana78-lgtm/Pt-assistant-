/**
 * Runs once when the Next.js server boots — auto-creates the database
 * schema on any host (Railway included) without manual migrations.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { ensureSchema } = await import("@/db/bootstrap");
    await ensureSchema();
    // Warm the Whisper model in the background so the first voice note is fast
    const { warmSTT } = await import("@/lib/stt");
    warmSTT();

    /* KEEP-ALIVE: the free plan sleeps the instance when no requests arrive,
       which killed bot replies mid-flight (502s). A self-ping every 8 minutes
       counts as traffic and keeps the server awake 24/7 at zero cost. */
    if (process.env.KEEP_ALIVE !== "off") {
      const port = process.env.PORT || "8080";
      setInterval(() => {
        fetch(`http://localhost:${port}/api/health`).catch(() => { /* noop */ });
      }, 8 * 60 * 1000);
      // Also ping shortly after boot so the instance registers activity early
      setTimeout(() => {
        fetch(`http://localhost:${port}/api/health`).catch(() => { /* noop */ });
      }, 30 * 1000);
    }
  }
}
