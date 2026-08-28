import Link from "next/link";
import AppShell from "@/components/AppShell";
import { db } from "@/db";
import { desc, eq } from "drizzle-orm";
import { conversations, studyFiles, records } from "@/db/schema";
import { ASSESSMENTS } from "@/lib/knowledge/assessments";
import { CONDITIONS } from "@/lib/knowledge/conditions";
import { PROTOCOLS } from "@/lib/knowledge/protocols";
import { DRUGS } from "@/lib/knowledge/drugs";
import { BOOKS } from "@/lib/knowledge/books";
import { ABBREVIATIONS } from "@/lib/knowledge/abbreviations";
import { EVIDENCE_SNAPSHOTS } from "@/lib/knowledge/evidence";
import { llmTelemetry, llmMode, llmEnabled } from "@/lib/engine/llm";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  let convCount = 0, fileCount = 0, recordCount = 0;
  let tfaOn = false;
  let recentConvs: Array<{ id: string; title: string; updatedAt: Date }> = [];
  try {
    convCount = (await db.select({ id: conversations.id }).from(conversations)).length;
    fileCount = (await db.select({ id: studyFiles.id }).from(studyFiles)).length;
    recordCount = (await db.select({ id: records.id }).from(records)).length;
    const tfa = await db.select({ data: records.data }).from(records).where(eq(records.kind, "security_2fa")).limit(1);
    tfaOn = Boolean((tfa[0]?.data as { enabled?: boolean } | undefined)?.enabled);
    recentConvs = await db
      .select({ id: conversations.id, title: conversations.title, updatedAt: conversations.updatedAt })
      .from(conversations)
      .orderBy(desc(conversations.updatedAt))
      .limit(4);
  } catch {
    /* db warming up */
  }
  const pearl = EVIDENCE_SNAPSHOTS[Math.floor(Date.now() / 86_400_000) % EVIDENCE_SNAPSHOTS.length];

  const modules = [
    { href: "/assistant", icon: "✦", title: "AI Assistant", desc: "Case reasoning, web research, link reading, voice & camera — now with permanent long-term memory.", accent: "border-teal/40" },
    { href: "/memory", icon: "🗄️", title: "Assistant Memory", desc: "Everything it researched or you told it to remember — instant recall, fully private, deletable anytime.", accent: "" },
    { href: "/assistant", icon: "🎤", title: "Voice Calls (in the bot)", desc: "Send a voice note to the Telegram bot — it listens, understands and answers with a real Egyptian-Arabic voice.", accent: "" },
    { href: "/cases", icon: "🩺", title: "Case Analyzer", desc: "Structured patient intake → differentials, assessments, full protocol & nutrition.", accent: "" },
    { href: "/imaging", icon: "🩻", title: "Imaging Co-Read", desc: "Systematic X-ray / MRI / CT reading checklists with PT implications & reports.", accent: "" },
    { href: "/clinical", icon: "📋", title: "Assessments & Protocols", desc: `${ASSESSMENTS.length} scored assessments with Arabic procedures + ${PROTOCOLS.length} phased protocols.`, accent: "" },
    { href: "/records", icon: "🗂️", title: "Clinical Records", desc: "Every case analysis, imaging report and nutrition plan you generate — permanently archived.", accent: "" },
    { href: "/neuro", icon: "🧠", title: "Neuro Rehab Unit", desc: "Stroke, SCI, Parkinson's, MS, GBS, CP — complete pathways and scales.", accent: "" },
    { href: "/library", icon: "📚", title: "Library & Anatomy", desc: `${BOOKS.length} reference books + instant anatomy explanations.`, accent: "" },
    { href: "/research", icon: "🔬", title: "Research Hub · PEDro", desc: "Search 61,000+ physiotherapy trials & guidelines live from PEDro, then hand any study to the assistant.", accent: "" },
    { href: "/study", icon: "🎓", title: "Study Room", desc: "Upload exams, lectures & audio — question them, or generate a full MCQ exam from any file.", accent: "" },
    { href: "/planner", icon: "🗓️", title: "Session Planner", desc: "Timed, phase-correct treatment sessions with SOAP documentation in seconds.", accent: "" },
    { href: "/tracker", icon: "📈", title: "Outcome Tracker", desc: "Log VAS, Berg, TUG, ROM visit by visit and watch patient progress on charts.", accent: "" },
    { href: "/nutrition", icon: "🍽️", title: "Nutrition Engine", desc: "BMI / BMR / TDEE, cutting & bulking plans, condition-specific diets.", accent: "" },
    { href: "/drugs", icon: "💊", title: "Pharmacology", desc: `${DRUGS.length} drug profiles with PT-specific cautions + interaction checker.`, accent: "" },
  ];

  return (
    <AppShell>
      <div className="p-5 lg:p-8 max-w-6xl mx-auto w-full">
        {/* Hero */}
        <section className="relative overflow-hidden card mb-6 fade-up">
          <img src="/images/hero.jpg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-35" />
          <div className="absolute inset-0 bg-gradient-to-r from-bg/95 via-bg/70 to-transparent" />
          <div className="relative p-7 lg:p-10">
            <p className="text-teal text-xs font-bold tracking-[0.18em] uppercase mb-2">Private Clinical Workspace</p>
            <h1 className="font-display text-2xl lg:text-4xl font-bold leading-tight max-w-2xl">
              Good day, Dr. Mahmoud — your copilot is on call.
            </h1>
            <p className="text-mute mt-3 max-w-xl text-sm lg:text-base">
              Send a difficult case, paste a link, upload an exam, or ask about any assessment. The engine reasons
              from {BOOKS.length} reference texts, {ABBREVIATIONS.length}+ abbreviations and live web research.
            </p>
            <div className="flex flex-wrap gap-3 mt-6">
              <Link href="/assistant" className="btn btn-primary">✦ Open Assistant</Link>
              <Link href="/cases" className="btn btn-ghost">🩺 Analyze a case</Link>
              <Link href="/study" className="btn btn-ghost">🎓 Study Room</Link>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {[
            { v: convCount, l: "Saved conversations" },
            { v: fileCount, l: "Study files" },
            { v: recordCount, l: "Clinical records" },
            { v: CONDITIONS.length + PROTOCOLS.length, l: "Conditions & protocols" },
          ].map((s) => (
            <div key={s.l} className="card p-4">
              <p className="font-display text-2xl font-bold text-teal">{s.v}</p>
              <p className="text-mute text-xs mt-1">{s.l}</p>
            </div>
          ))}
        </section>

        {/* Neural mesh — live model network status */}
        {llmEnabled() && (
          <section className="card p-4 mb-6">
            <div className="flex items-center justify-between gap-2 mb-3">
              <p className="label">🧠 Neural Mesh — شبكة النماذج الحية</p>
              <span className="text-[10px] text-mute font-mono">{llmMode()} · adaptive routing · parallel race</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {llmTelemetry().filter((n) => n.enabled).map((n) => (
                <div key={n.id} className="rounded-lg border border-line bg-panel2 px-3 py-2 flex items-center gap-2.5">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${n.circuitOpen ? "bg-amber animate-pulse" : "bg-mint animate-pulse"}`} />
                  <div className="min-w-0">
                    <p className="text-xs font-bold font-mono truncate">{n.id}</p>
                    <p className="text-[10px] text-mute font-mono">
                      {n.circuitOpen ? "cooling…" : n.emaMs > 0 ? `~${(n.emaMs / 1000).toFixed(1)}s avg` : "ready"} · {n.tier} · {n.uptimePct}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Recent conversations + backup */}
        {(recentConvs.length > 0 || true) && (
          <section className="grid md:grid-cols-3 gap-3 mb-6">
            <div className="card p-4 md:col-span-2">
              <p className="label mb-2">آخر جلساتك مع المساعد</p>
              {recentConvs.length === 0 ? (
                <p className="text-mute text-sm">لسه مفيش جلسات — افتح المساعد وابدأ أول محادثة.</p>
              ) : (
                <div className="space-y-1.5">
                  {recentConvs.map((c) => (
                    <Link key={c.id} href="/assistant" className="flex items-center justify-between gap-2 rounded-lg px-3 py-2 border border-line hover:border-teal/40 hover:bg-panel2 transition">
                      <span className="text-sm truncate">{c.title}</span>
                      <span className="text-[11px] text-mute shrink-0">{new Date(c.updatedAt).toLocaleDateString("ar-EG")}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <div className="card p-4 flex flex-col justify-between gap-3">
              <div>
                <p className="label mb-1">الملكية الكاملة</p>
                <p className="text-mute text-xs leading-relaxed">بياناتك + كود المشروع كامل — ملكك في أي وقت.</p>
              </div>
              <div className="space-y-2">
                <a href="/api/export" className="btn btn-ghost text-xs w-full">⬇️ بياناتك (نسخة احتياطية)</a>
                <a href="/api/export/code" className="btn btn-ghost text-xs w-full">💾 كود المشروع كامل (git)</a>
              </div>
            </div>
          </section>
        )}

        {/* Security status */}
        <section className="card p-4 mb-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
          <span className="font-display font-bold text-mint">🛡️ Protection active</span>
          {[
            tfaOn ? ["🔐 2FA ON", "authenticator required"] : ["🔓 2FA OFF", "activate in Security Center"],
            ["📱 Device-bound sessions", "tokens die outside your browser"],
            ["🚫 Anti-copy layer", "right-click, copy & drag blocked"],
            ["💧 Watermark", "every screen carries ownership"],
            ["⏱️ Brute-force lockout", "8 tries / 10 min"],
            ["🗄️ Private database", "no public exports"],
          ].map(([t, s]) => (
            <span key={t} className="text-mute">
              <span className={t.includes("2FA OFF") ? "text-amber" : "text-ink"}>{t}</span> · {s}
            </span>
          ))}
        </section>

        {/* Clinical pearl of the day — from the latest-evidence library */}
        <section className="card p-5 mb-6 border-l-4 border-l-teal">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] text-teal font-bold uppercase tracking-widest mb-1">💎 جوهرة اليوم من أحدث الأدلة ({pearl.year})</p>
              <p className="font-display font-bold mb-2">{pearl.headline}</p>
              <p className="text-sm text-mute leading-relaxed max-w-3xl">{pearl.practice}</p>
              <p className="text-[11px] text-mute/60 mt-2">{pearl.sources}</p>
            </div>
            <Link href="/clinical" className="btn btn-ghost text-xs shrink-0">البروتوكولات ←</Link>
          </div>
        </section>

        {/* Universal search bar (native GET form — works as a server component) */}
        <section className="card p-4 mb-6">
          <form action="/search" method="GET" className="flex gap-2">
            <input name="q" className="input flex-1" placeholder="🔍 ابحث في كل محتوى الموقع: حالات، تمارين، تقنيات، أدوية…" />
            <button type="submit" className="btn btn-primary">بحث</button>
          </form>
        </section>

        {/* Modules */}
        <section className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {modules.map((m, i) => (
            <Link key={m.href} href={m.href} style={{ animationDelay: `${i * 45}ms` }} className={`card card-hover p-5 flex flex-col gap-2 fade-up ${m.accent} ${m.href === "/assistant" ? "card-glow shimmer" : ""}`}>
              <div className="flex items-center gap-3">
                <span className="grid place-items-center w-10 h-10 rounded-lg bg-panel2 border border-line text-lg">{m.icon}</span>
                <h2 className="font-display font-bold">{m.title}</h2>
              </div>
              <p className="text-mute text-sm leading-relaxed">{m.desc}</p>
            </Link>
          ))}
        </section>

        <footer className="text-mute/60 text-xs mt-8 pb-4 leading-relaxed">
          Clinical decision support — not a substitute for physician judgment. Every response cites its reasoning path.
        </footer>
      </div>
    </AppShell>
  );
}
