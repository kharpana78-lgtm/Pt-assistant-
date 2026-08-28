"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [need2fa, setNeed2fa] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, code: need2fa ? code : undefined }),
      });
      if (res.ok) {
        // Honor deep links: return the doctor to the page they were heading to
        const next = new URLSearchParams(window.location.search).get("next");
        router.push(next && next.startsWith("/") && !next.startsWith("//") ? next : "/");
        router.refresh();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (data.require2fa) {
        setNeed2fa(true);
        setError("");
        return;
      }
      setError(need2fa ? "رمز التحقق غير صحيح — جرب الكود الحالي من التطبيق." : "بيانات الدخول غير صحيحة — تم رفض الوصول.");
    } catch {
      setError("Connection error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen grid lg:grid-cols-2">
      <section className="hidden lg:block relative overflow-hidden">
        <img src="/images/hero.jpg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-tr from-bg via-bg/60 to-transparent" />
        <div className="relative z-10 p-12 h-full flex flex-col justify-end">
          <p className="font-display text-3xl font-bold leading-tight max-w-md">
            Every protocol, assessment and reference book — one clinical mind on call.
          </p>
          <p className="text-mute mt-3 max-w-md text-sm">
            Case reasoning · Imaging co-reading · Neuro & ortho pathways · Pharmacology · Nutrition · Study workspace
          </p>
        </div>
      </section>

      <section className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="card w-full max-w-md p-8 fade-up">
          <div className="flex items-center gap-3 mb-1">
            <span className="grid place-items-center w-11 h-11 rounded-xl bg-teal/15 border border-teal/30 text-teal font-display font-bold text-lg">
              PT
            </span>
            <div>
              <h1 className="font-display font-bold text-lg leading-tight">DR Mahmoud PT Medical</h1>
              <p className="text-mute text-xs">Private clinical workspace</p>
            </div>
          </div>
          <p className="text-mute text-sm mt-5 mb-6">
            This platform is locked. Enter your credentials to continue.
          </p>
          <label className="label" htmlFor="u">Username</label>
          <input id="u" className="input mb-4" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoFocus={!need2fa} disabled={need2fa} />
          <label className="label" htmlFor="p">Password</label>
          <input id="p" type="password" className={`input mb-5 ${need2fa ? "opacity-60" : ""}`} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" disabled={need2fa} />
          {need2fa && (
            <div className="mb-5 fade-up">
              <label className="label" htmlFor="c">🔐 رمز التحقق (من تطبيق المصادقة)</label>
              <input
                id="c"
                className="input text-center tracking-[0.5em] font-display text-lg"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                inputMode="numeric"
                autoFocus
              />
              <p className="text-mute text-[11px] mt-1.5">افتح Google Authenticator أو أي تطبيق مصادقة واكتب الرقم الحالي.</p>
            </div>
          )}
          {error && <p className="text-danger text-sm mb-4">⚠ {error}</p>}
          <button className="btn btn-primary w-full" disabled={loading || (need2fa && code.length !== 6)}>
            {loading ? "Verifying…" : need2fa ? "🔐 تحقق وأدخل" : "Enter workspace"}
          </button>
          <p className="text-mute/70 text-xs mt-6 text-center">
            Sessions are encrypted &amp; signed. All data stays in your private database.
          </p>
        </form>
      </section>
    </main>
  );
}
