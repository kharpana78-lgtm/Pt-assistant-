"use client";

import { useCallback, useEffect, useState } from "react";
import AppShell from "@/components/AppShell";

interface Attempt { at: string; ok: boolean; reason: string; ip: string }

export default function SecurityPage() {
  const [enabled, setEnabled] = useState(false);
  const [pending, setPending] = useState(false);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [setup, setSetup] = useState<{ otpauth: string; secret: string } | null>(null);
  const [qrSvg, setQrSvg] = useState<string>("");
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [disablePw, setDisablePw] = useState("");
  const [disableCode, setDisableCode] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/security");
    if (!res.ok) return;
    const d = await res.json();
    setEnabled(d.enabled);
    setPending(d.pending);
    setAttempts(d.attempts ?? []);
    // Resume an unfinished activation automatically (same secret, no surprises)
    if (d.pending && !d.enabled) await showPendingQr();
  }, []);
  useEffect(() => { load(); }, [load]);

  async function showPendingQr() {
    const res = await fetch("/api/security", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "setup" }) });
    const d = await res.json();
    if (d.secret) {
      setSetup({ otpauth: d.otpauth, secret: d.secret });
      const qr = await fetch("/api/security?qr=1");
      if (qr.ok) setQrSvg(await qr.text());
      setPending(true);
    }
  }

  async function startSetup() {
    setBusy(true); setMsg("");
    try { await showPendingQr(); } finally { setBusy(false); }
  }

  async function regenerate() {
    setBusy(true); setMsg("");
    try {
      const res = await fetch("/api/security", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "regenerate" }) });
      const d = await res.json();
      if (d.secret) {
        setSetup({ otpauth: d.otpauth, secret: d.secret });
        const qr = await fetch("/api/security?qr=1");
        if (qr.ok) setQrSvg(await qr.text());
        setMsg("🔄 اتعمل كود جديد — امسح الـ QR الجديد من التطبيق (امسح القديم الأول) وجرب.");
      }
    } finally { setBusy(false); }
  }

  async function confirmSetup() {
    setBusy(true); setMsg("");
    try {
      const res = await fetch("/api/security", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "verify", code }) });
      const d = await res.json();
      if (res.ok) {
        setMsg("✅ المصادقة الثنائية مفعلة! من دلوقتي أي دخول محتاج الباسورد + رمز التطبيق.");
        setSetup(null); setEnabled(true); setPending(false); setCode("");
      } else if (d.error === "invalid code") {
        setMsg(
          "⚠️ الكود مرفوض. الأسباب الشائعة بالترتيب:\n" +
          "1) ساعة الموبايل مش مظبوطة — افتح إعدادات التاريخ والوقت وفعّل «التاريخ والوقت التلقائي» ثم استنى 30 ثانية وجرب.\n" +
          "2) الكود اتغير نص الطريق — استنى لحد ما العداد يقرب من الصفر واكتب الرقم الجديد فوراً.\n" +
          "3) في أكتر من حساب في التطبيق — اتأكد إنك كاتب الرقم اللي اسمه «PT-Medical».\n" +
          "لو كل ده تمام، اضغط «ولّد كود جديد» وامسح الـ QR من الأول.",
        );
      } else setMsg(`⚠️ ${d.error}`);
    } finally { setBusy(false); }
  }

  async function disable() {
    setBusy(true); setMsg("");
    try {
      const res = await fetch("/api/security", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "disable", password: disablePw, code: disableCode }) });
      const d = await res.json();
      if (res.ok) { setMsg("تم إيقاف المصادقة الثنائية."); setEnabled(false); setDisablePw(""); setDisableCode(""); }
      else setMsg(`⚠️ ${d.error === "wrong password" ? "الباسورد غلط" : d.error === "invalid code" ? "الكود غلط" : d.error}`);
    } finally { setBusy(false); }
  }

  return (
    <AppShell>
      <div className="p-5 lg:p-8 max-w-5xl mx-auto w-full">
        <header className="mb-6">
          <p className="text-teal text-xs font-bold tracking-[0.18em] uppercase mb-1">Security Center</p>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">مركز حماية الحساب</h1>
          <p className="text-mute text-sm mt-2 max-w-2xl">
            حتى لو حد عرف الباسورد — المصادقة الثنائية بتخلي الدخول مستحيل بدون موبايلك الشخصي.
            السر بيتخزن على سيرفرك انت فقط ومبيخرجش لأي خدمة خارجية.
          </p>
        </header>

        <div className="grid lg:grid-cols-2 gap-5">
          {/* 2FA management */}
          <section className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold">🔐 المصادقة الثنائية (2FA)</h2>
              <span className={`text-xs px-3 py-1 rounded-full border ${enabled ? "text-mint border-mint/40 bg-mint/10" : "text-amber border-amber/40 bg-amber/10"}`}>
                {enabled ? "● مفعلة" : pending ? "● في انتظار التأكيد" : "○ غير مفعلة"}
              </span>
            </div>

            {!enabled && !setup && (
              <>
                <p className="text-mute text-sm leading-relaxed mb-4">
                  اربط حسابك بتطبيق مصادقة (Google Authenticator / Authy / 1Password). بعد التفعيل، كل تسجيل دخول هيطلب الباسورد + رقم متغير كل 30 ثانية من تطبيقك.
                </p>
                <button onClick={startSetup} disabled={busy} className="btn btn-primary">🚀 ابدأ التفعيل</button>
              </>
            )}

            {setup && (
              <div className="fade-up">
                <p className="text-sm text-mute mb-3">1) افتح تطبيق المصادقة على موبايلك واضغط «إضافة حساب» ثم امسح الكود:</p>
                {qrSvg ? (
                  <div className="mx-auto w-52 h-52 rounded-xl overflow-hidden border border-line mb-3" dangerouslySetInnerHTML={{ __html: qrSvg }} />
                ) : <p className="text-mute text-xs mb-3">Loading QR…</p>}
                <p className="text-sm text-mute mb-1.5">2) أو أدخل المفتاح يدوياً لو الكاميرا مش شغالة:</p>
                <code className="block text-xs bg-panel2 border border-line rounded-lg p-2 break-all mb-4 select-all">{setup.secret}</code>
                <p className="text-amber text-xs mb-3">⚠️ الكود ده ثابت لحد ما تفعّله — لو خرجت ورجعت هتلاقيه نفسه، فلا تمسحه من التطبيق.</p>
                <label className="label">3) اكتب الرمز اللي ظهر في التطبيق (6 أرقام)</label>
                <div className="flex gap-2">
                  <input className="input text-center tracking-[0.4em] font-display" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" inputMode="numeric" />
                  <button onClick={confirmSetup} disabled={busy || code.length !== 6} className="btn btn-primary">تأكيد وتفعيل</button>
                </div>
                <button onClick={regenerate} disabled={busy} className="btn btn-ghost text-xs mt-3">🔄 ولّد كود جديد (لو المسح الأول باظ)</button>
              </div>
            )}

            {enabled && (
              <div className="fade-up">
                <p className="text-mint text-sm mb-4">✅ حسابك محمي بالمصادقة الثنائية. أي محاولة دخول بدون موبايلك هتفشل.</p>
                <p className="text-mute text-xs mb-4">💡 تفعيل الذكاء الاصطناعي المتقدم: أضف متغير بيئة باسم GEMINI_API_KEY في لوحة Railway ( مجاني من Google AI Studio ) وسيعمل المساعد بنموذج لغوي حقيقي فوق معرفته — بدون أي تغيير في الموقع.</p>
                <details className="text-sm">
                  <summary className="cursor-pointer text-mute hover:text-ink">إيقاف المصادقة (محتاجة باسورد + كود)</summary>
                  <div className="mt-3 space-y-2">
                    <input type="password" className="input" placeholder="الباسورد" value={disablePw} onChange={(e) => setDisablePw(e.target.value)} />
                    <input className="input" placeholder="رمز التطبيق الحالي" value={disableCode} onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, "").slice(0, 6))} />
                    <button onClick={disable} disabled={busy || !disablePw || disableCode.length !== 6} className="btn btn-danger">إيقاف 2FA</button>
                  </div>
                </details>
              </div>
            )}
            {msg && <p className="text-sm mt-4 whitespace-pre-line leading-relaxed">{msg}</p>}
          </section>

          {/* Login audit */}
          <section className="card p-5">
            <h2 className="font-display font-bold mb-3">📜 سجل محاولات الدخول</h2>
            <div className="space-y-1.5 max-h-[420px] overflow-y-auto">
              {attempts.map((a, i) => (
                <div key={i} className="flex items-center gap-2 text-xs border-b border-line/50 pb-1.5">
                  <span className={a.ok ? "text-mint" : "text-danger"}>{a.ok ? "✓ دخول ناجح" : "✗ محاولة مرفوضة"}</span>
                  <span className="text-mute">{a.reason}</span>
                  <span className="text-mute/60 ml-auto">{new Date(a.at).toLocaleString()}</span>
                </div>
              ))}
              {attempts.length === 0 && <p className="text-mute text-xs">مفيش محاولات مسجلة لسه.</p>}
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
