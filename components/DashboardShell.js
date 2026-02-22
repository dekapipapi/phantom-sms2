"use client";
import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";
import Link from "next/link";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: "⚡" },
  { href: "/rent", label: "Rent Number", icon: "📱" },
  { href: "/history", label: "History", icon: "📋" },
];

export default function DashboardShell({ user, profile, children }) {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();
  const [menuOpen, setMenuOpen] = useState(false);

  const logout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 bg-p-bg/92 backdrop-blur-xl border-b border-p-border">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="sm:hidden text-p-muted" onClick={() => setMenuOpen(!menuOpen)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12h18M3 6h18M3 18h18"/></svg>
            </button>
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-p-glow border border-p-accent/20 flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#00ffa3" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
                </svg>
              </div>
              <span className="text-base font-bold tracking-wider hidden sm:block">PHANTOM<span className="text-p-accent">SMS</span></span>
            </Link>
          </div>

          <nav className="hidden sm:flex items-center gap-1">
            {NAV.map(n => (
              <Link key={n.href} href={n.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all ${
                  pathname === n.href ? "bg-p-glow border border-p-accent/20 text-p-accent" : "text-p-muted hover:text-p-text"
                }`}>
                <span className="text-sm">{n.icon}</span>{n.label}
              </Link>
            ))}
            {profile?.is_admin && (
              <Link href="/admin" className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all ${
                pathname === "/admin" ? "bg-yellow-500/10 border border-yellow-500/20 text-yellow-400" : "text-p-muted hover:text-yellow-400"
              }`}><span className="text-sm">👑</span>Admin</Link>
            )}
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2 bg-p-glow border border-p-accent/15 rounded-lg px-3 py-1.5">
              <div className="relative w-1.5 h-1.5 rounded-full bg-p-accent pulse-dot" />
              <span className="font-mono font-bold text-p-accent text-sm">{profile?.credits ?? 0}</span>
              <span className="text-[11px] text-p-muted hidden sm:block">credits</span>
            </div>
            <button onClick={logout} className="text-p-muted hover:text-red-400 text-xs font-medium px-2 py-1.5 rounded-lg hover:bg-red-500/10 transition-all">
              Logout
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="sm:hidden border-t border-p-border bg-p-surface/95 animate-fade-in">
            <nav className="p-2 space-y-0.5">
              {NAV.map(n => (
                <Link key={n.href} href={n.href} onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium ${
                    pathname === n.href ? "bg-p-glow text-p-accent" : "text-p-muted"
                  }`}><span>{n.icon}</span>{n.label}</Link>
              ))}
              {profile?.is_admin && (
                <Link href="/admin" onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-p-muted">
                  <span>👑</span>Admin
                </Link>
              )}
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-5">{children}</main>
    </div>
  );
}
