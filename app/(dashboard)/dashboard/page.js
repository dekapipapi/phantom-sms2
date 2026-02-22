"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase-browser";
import { CREDIT_PACKS } from "@/lib/services";

export default function DashboardPage() {
  const supabase = createClient();
  const [profile, setProfile] = useState(null);
  const [txs, setTxs] = useState([]);
  const [code, setCode] = useState("");
  const [codeLoading, setCL] = useState(false);
  const [codeMsg, setCM] = useState(null);
  const [buyLoading, setBL] = useState(null);
  const [activeCount, setAC] = useState(0);

  useEffect(() => { load(); }, []);

  const load = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const [p, t, r] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase.from("transactions").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(10),
      supabase.from("rentals").select("id").eq("user_id", user.id).eq("status", "waiting"),
    ]);
    if (p.data) setProfile(p.data);
    if (t.data) setTxs(t.data);
    if (r.data) setAC(r.data.length);
  };

  const redeem = async () => {
    if (!code.trim()) return;
    setCL(true); setCM(null);
    try {
      const r = await fetch("/api/credits/redeem", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim().toUpperCase() }),
      });
      const d = await r.json();
      if (d.success) { setCM({ ok: true, text: `+${d.credits} credits added!` }); setCode(""); load(); }
      else setCM({ ok: false, text: d.error || "Invalid code" });
    } catch { setCM({ ok: false, text: "Network error" }); }
    setCL(false);
  };

  const buy = async (packId) => {
    setBL(packId);
    try {
      const r = await fetch("/api/stripe/checkout", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packId }),
      });
      const d = await r.json();
      if (d.url) window.location.href = d.url;
      else alert(d.error || "Error creating checkout");
    } catch { alert("Network error"); }
    setBL(null);
  };

  const totalSpent = txs.filter(t => t.type === "spend").reduce((s, t) => s + Math.abs(t.amount), 0);

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { label: "Your Credits", value: profile?.credits ?? 0, color: "text-p-accent" },
          { label: "Active Rentals", value: activeCount, color: "text-yellow-400" },
          { label: "Total Used", value: totalSpent, color: "text-p-text" },
        ].map(s => (
          <div key={s.label} className="bg-p-surface border border-p-border rounded-xl p-5 card-hover">
            <div className="text-[11px] font-semibold text-p-muted uppercase tracking-[0.1em] mb-2">{s.label}</div>
            <span className={`text-3xl font-bold font-mono ${s.color}`}>{s.value}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Buy Credits */}
        <div className="bg-p-surface border border-p-border rounded-xl p-5">
          <h2 className="text-base font-bold mb-4">Buy Credits</h2>
          <div className="space-y-2.5">
            {CREDIT_PACKS.map(pk => (
              <div key={pk.id} onClick={() => buy(pk.id)}
                className={`relative flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer hover:border-p-accent/25 ${
                  pk.popular ? "border-p-accent/20 bg-p-glow" : "border-p-border bg-p-bg/40"
                }`}>
                {pk.popular && <div className="absolute -top-2 left-3 px-2 py-0.5 bg-p-accent text-p-bg text-[9px] font-bold uppercase tracking-widest rounded-full">Best value</div>}
                <div>
                  <div className="font-semibold text-p-bright text-sm">{pk.label}</div>
                  <div className="text-[11px] text-p-muted">{pk.description}</div>
                </div>
                <button disabled={buyLoading === pk.id}
                  className="px-4 py-2 bg-p-accent text-p-bg font-bold text-xs rounded-lg btn-glow disabled:opacity-50 shrink-0">
                  {buyLoading === pk.id ? "..." : `${pk.priceSEK} SEK`}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Redeem + History */}
        <div className="bg-p-surface border border-p-border rounded-xl p-5">
          <h2 className="text-base font-bold mb-3">Redeem Code</h2>
          <p className="text-p-muted text-xs mb-4">Got a credit code? Enter it below.</p>

          {codeMsg && (
            <div className={`mb-3 p-2.5 rounded-lg text-xs ${codeMsg.ok ? "bg-p-accent/10 border border-p-accent/20 text-p-accent" : "bg-red-500/10 border border-red-500/20 text-red-400"}`}>
              {codeMsg.text}
            </div>
          )}

          <div className="flex gap-2 mb-6">
            <input type="text" value={code} onChange={e => setCode(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === "Enter" && redeem()}
              placeholder="PHANTOM-XXXXX-XXXXX"
              className="flex-1 px-3 py-2.5 bg-p-bg/60 border border-p-border rounded-lg text-p-text font-mono text-xs uppercase tracking-wider" />
            <button onClick={redeem} disabled={codeLoading || !code.trim()}
              className="px-5 py-2.5 bg-p-accent text-p-bg font-bold text-xs rounded-lg btn-glow disabled:opacity-50">
              {codeLoading ? "..." : "Redeem"}
            </button>
          </div>

          <h3 className="text-[11px] font-semibold text-p-muted uppercase tracking-[0.1em] mb-2">Recent Activity</h3>
          {txs.length === 0 ? <p className="text-p-muted text-xs">No transactions yet</p> : (
            <div className="space-y-1.5 max-h-52 overflow-y-auto">
              {txs.slice(0, 8).map(tx => (
                <div key={tx.id} className="flex items-center justify-between py-2 px-2.5 rounded-lg bg-p-bg/30 border border-p-border/50">
                  <div>
                    <div className="text-xs text-p-text">{tx.description || tx.type}</div>
                    <div className="text-[10px] text-p-muted">{new Date(tx.created_at).toLocaleDateString("sv-SE", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</div>
                  </div>
                  <span className={`font-mono font-bold text-xs ${tx.amount > 0 ? "text-p-accent" : "text-red-400"}`}>
                    {tx.amount > 0 ? "+" : ""}{tx.amount}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
