"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import Link from "next/link";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const supabase = createClient();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) { setError("Passwords don't match"); return; }
    if (password.length < 6) { setError("Min 6 characters"); return; }
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { emailRedirectTo: `${window.location.origin}/dashboard` },
    });
    if (error) { setError(error.message); setLoading(false); }
    else { setSuccess(true); setLoading(false); }
  };

  if (success) {
    return (
      <div className="bg-p-surface/80 backdrop-blur-xl border border-p-border rounded-2xl p-10 animate-fade-in text-center">
        <div className="text-4xl mb-4">✉️</div>
        <h2 className="text-xl font-bold mb-2">Check your email</h2>
        <p className="text-p-muted text-sm mb-6">We sent a confirmation link to <strong className="text-p-text">{email}</strong></p>
        <Link href="/login" className="text-p-accent hover:underline text-sm">Back to login</Link>
      </div>
    );
  }

  return (
    <div className="bg-p-surface/80 backdrop-blur-xl border border-p-border rounded-2xl p-10 animate-fade-in">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-11 h-11 rounded-xl bg-p-glow border border-p-accent/20 flex items-center justify-center">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#00ffa3" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
          </svg>
        </div>
        <h1 className="text-2xl font-bold tracking-wide">PHANTOM<span className="text-p-accent">SMS</span></h1>
      </div>
      <p className="text-p-muted text-sm mb-8">Create your account</p>

      {error && <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}

      <form onSubmit={handleRegister} className="space-y-4">
        <div>
          <label className="block text-[11px] font-semibold text-p-muted uppercase tracking-[0.1em] mb-2">Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
            className="w-full px-4 py-3 bg-p-bg/60 border border-p-border rounded-xl text-p-text font-mono text-sm" placeholder="you@example.com" />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-p-muted uppercase tracking-[0.1em] mb-2">Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} required
            className="w-full px-4 py-3 bg-p-bg/60 border border-p-border rounded-xl text-p-text font-mono text-sm" placeholder="••••••••" />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-p-muted uppercase tracking-[0.1em] mb-2">Confirm Password</label>
          <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} required
            className="w-full px-4 py-3 bg-p-bg/60 border border-p-border rounded-xl text-p-text font-mono text-sm" placeholder="••••••••" />
        </div>
        <button type="submit" disabled={loading}
          className="w-full py-3.5 bg-gradient-to-r from-p-accent to-p-accent-dim text-p-bg font-bold rounded-xl text-sm btn-glow disabled:opacity-50">
          {loading ? "Creating..." : "Create Account →"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-p-muted">
        Already have an account? <Link href="/login" className="text-p-accent hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
