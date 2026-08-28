"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import ProtectLayer from "@/components/ProtectLayer";

const NAV: Array<{ href: string; label: string; icon: string }> = [
  { href: "/", label: "Dashboard", icon: "▦" },
  { href: "/search", label: "البحث الشامل", icon: "🔍" },
  { href: "/graph", label: "خريطة المعرفة", icon: "🕸️" },
  { href: "/assistant", label: "AI Assistant", icon: "✦" },
  { href: "/memory", label: "الذاكرة الدائمة", icon: "🧠" },
  { href: "/memory", label: "Assistant Memory", icon: "🗄️" },
  { href: "/cases", label: "Case Analyzer", icon: "🩺" },
  { href: "/imaging", label: "Imaging Co-Read", icon: "🩻" },
  { href: "/records", label: "Clinical Records", icon: "🗂️" },
  { href: "/clinical", label: "Assessments & Protocols", icon: "📋" },
  { href: "/neuro", label: "Neuro Rehab", icon: "🧠" },
  { href: "/library", label: "Library & Anatomy", icon: "📚" },
  { href: "/study", label: "Study Room", icon: "🎓" },
  { href: "/research", label: "Research Hub (PEDro)", icon: "🔬" },
  { href: "/planner", label: "Session Planner", icon: "🗓️" },
  { href: "/tracker", label: "Outcome Tracker", icon: "📈" },
  { href: "/nutrition", label: "Nutrition", icon: "🍽️" },
  { href: "/drugs", label: "Pharmacology", icon: "💊" },
];

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const links = NAV.map((n) => (
    <Link
      key={n.href}
      href={n.href}
      onClick={() => setMenuOpen(false)}
      className={`navlink ${pathname === n.href ? "active" : ""}`}
    >
      <span className="w-5 text-center text-sm" aria-hidden>{n.icon}</span>
      {n.label}
    </Link>
  ));

  return (
    <div className="min-h-screen flex">
      <ProtectLayer />
      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 z-40 h-screen w-64 shrink-0 bg-panel border-r border-line flex-col p-4 transition-transform duration-200 ${menuOpen ? "flex translate-x-0" : "hidden lg:flex"} lg:translate-x-0`}>
        <Link href="/" className="flex items-center gap-3 px-2 py-3 mb-4">
          <span className="grid place-items-center w-10 h-10 rounded-xl bg-teal/15 border border-teal/30 text-teal font-display font-bold">
            PT
          </span>
          <span>
            <span className="block font-display font-bold leading-tight text-sm">DR Mahmoud PT Medical</span>
            <span className="block text-mute text-[11px]">Clinical AI Copilot · v3</span>
          </span>
        </Link>
        <nav className="flex flex-col gap-1 overflow-y-auto flex-1">{links}</nav>
        <div className="pt-3 border-t border-line mt-3 space-y-3">
          <div className="px-2 text-[11px] text-mute leading-relaxed">
            <span className="inline-block w-2 h-2 rounded-full bg-mint mr-1.5 align-middle" />
            Knowledge engine online · Web research armed
          </div>
          <Link href="/security" className="navlink">🛡️ Security Center</Link>
          <button onClick={logout} className="btn btn-ghost w-full text-sm">🔒 Lock &amp; sign out</button>
        </div>
      </aside>

      {menuOpen && <div className="fixed inset-0 bg-black/60 z-30 lg:hidden" onClick={() => setMenuOpen(false)} />}

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-20 bg-panel/90 backdrop-blur border-b border-line px-4 py-3 flex items-center gap-3">
          <button onClick={() => setMenuOpen(true)} className="btn btn-ghost px-3" aria-label="menu">☰</button>
          <span className="font-display font-bold text-sm">DR Mahmoud PT Medical</span>
        </header>
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
