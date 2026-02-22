"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { createClient } from "@/lib/supabase-browser";
import { SERVICES, CATEGORIES } from "@/lib/services";

export default function RentPage() {
  const supabase = createClient();
  const [profile, setProfile] = useState(null);
  const [cat, setCat] = useState("All");
  const [search, setSearch] = useState("");
  const [active, setActive] = useState([]);
  const [toast, setToast] = useState(null);
  const [renting, setRenting] = useState(null);
  const polls = useRef({});

  const notify = useCallback((msg, type = "info") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => {
    load();
    return () => Object.values(polls.current).forEach(clearInterval);
  }, []);

  const load = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const [p, r] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase.from("rentals").select("*").eq("user_id", user.id).in("status", ["waiting", "received"]).order("created_at", { ascending: false }),
    ]);
    if (p.data) setProfile(p.data);
    if (r.data) {
      setActive(r.data);
      r.data.filter(x => x.status === "waiting").forEach(x => startPoll(x.id, x.daisy_rental_id));
    }
  };

  const rent = async (svc) => {
    if (!profile || profile.credits < svc.creditCost) { notify("Not enough credits!", "error"); return; }
    setRenting(svc.code);
    try {
      const r = await fetch("/api/sms/rent", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceCode: svc.code, serviceName: svc.name, creditCost: svc.creditCost }),
      });
      const d = await r.json();
      if (d.success) {
        notify(`Rented: +${d.phoneNumber}`, "success");
        setProfile(p => p ? { ...p, credits: p.credits - svc.creditCost } : p);
        const nr = {
          id: d.rentalDbId, daisy_rental_id: d.daisyRentalId,
          service_code: svc.code, service_name: svc.name, phone_number: d.phoneNumber,
          status: "waiting", sms_code: null, sms_full_text: null,
          credits_charged: svc.creditCost, created_at: new Date().toISOString(),
        };
        setActive(a => [nr, ...a]);
        startPoll(d.rentalDbId, d.daisyRentalId);
      } else notify(d.error || "Rental failed", "error");
    } catch { notify("Network error", "error"); }
    setRenting(null);
  };

  const startPoll = (dbId, daisyId) => {
    if (polls.current[dbId]) return;
    polls.current[dbId] = setInterval(async () => {
      try {
        const r = await fetch(`/api/sms/status?rentalId=${dbId}&daisyId=${daisyId}`);
        const d = await r.json();
        if (d.status === "received") {
          setActive(a => a.map(x => x.id === dbId ? { ...x, status: "received", sms_code: d.code, sms_full_text: d.fullText } : x));
          clearInterval(polls.current[dbId]); delete polls.current[dbId];
          notify(`Code: ${d.code}`, "success");
        } else if (d.status === "cancelled" || d.status === "expired") {
          setActive(a => a.map(x => x.id === dbId ? { ...x, status: d.status } : x));
          clearInterval(polls.current[dbId]); delete polls.current[dbId];
        }
      } catch {}
    }, 4000);
  };

  const cancel = async (dbId, daisyId, credits) => {
    try {
      const r = await fetch("/api/sms/cancel", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rentalId: dbId, daisyId }),
      });
      const d = await r.json();
      if (d.success) {
        setActive(a => a.map(x => x.id === dbId ? { ...x, status: "cancelled" } : x));
        if (d.refunded) setProfile(p => p ? { ...p, credits: p.credits + d.refunded } : p);
        notify(`Cancelled. ${d.refunded} credit(s) refunded.`, "success");
        if (polls.current[dbId]) { clearInterval(polls.current[dbId]); delete polls.current[dbId]; }
      } else notify(d.error || "Cancel failed", "error");
    } catch { notify("Network error", "error"); }
  };

  const done = async (dbId, daisyId) => {
    try {
      await fetch("/api/sms/done", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rentalId: dbId, daisyId }) });
      setActive(a => a.map(x => x.id === dbId ? { ...x, status: "done" } : x));
      notify("Marked done", "success");
    } catch {}
  };

  const copy = (t) => { navigator.clipboard.writeText(t); notify("Copied!", "info"); };

  const filtered = SERVICES.filter(s =>
    (cat === "All" || s.category === cat) && s.name.toLowerCase().includes(search.toLowerCase())
  );

  const waiting = active.filter(r => r.status === "waiting" || r.status === "received");

  return (
    <div className="space-y-5 animate-fade-in">
      {toast && (
        <div className={`fixed top-16 right-3 z-50 px-4 py-2.5 rounded-xl text-xs font-medium border backdrop-blur-xl animate-slide-up ${
          toast.type === "error" ? "bg-red-500/10 border-red-500/20 text-red-400" :
          toast.type === "success" ? "bg-p-accent/10 border-p-accent/20 text-p-accent" :
          "bg-blue-500/10 border-blue-500/20 text-blue-400"
        }`}>{toast.msg}</div>
      )}

      {/* Active rentals */}
      {waiting.length > 0 && (
        <div className="bg-p-surface border border-p-border rounded-xl p-4">
          <h2 className="text-[11px] font-semibold text-p-muted uppercase tracking-[0.1em] mb-3">Active ({waiting.length})</h2>
          <div className="space-y-2.5">
            {waiting.map(r => <RentalCard key={r.id} r={r} onCancel={cancel} onDone={done} onCopy={copy} />)}
          </div>
        </div>
      )}

      {/* Search + Categories */}
      <div className="flex items-center gap-2.5 px-3 py-2.5 bg-p-surface border border-p-border rounded-xl">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a6a80" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search services..."
          className="flex-1 bg-transparent border-none text-p-text text-sm outline-none" />
      </div>

      <div className="flex gap-1.5 flex-wrap">
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setCat(c)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all ${
              cat === c ? "bg-p-glow border border-p-accent/25 text-p-accent" : "bg-p-surface border border-p-border text-p-muted hover:text-p-text"
            }`}>{c}</button>
        ))}
      </div>

      {/* Services grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map(svc => (
          <div key={svc.code} className="bg-p-surface border border-p-border rounded-xl p-4 card-hover">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-10 h-10 rounded-lg bg-p-bg/60 border border-p-border flex items-center justify-center text-lg">{svc.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-p-bright text-sm truncate">{svc.name}</div>
                <div className="text-[11px] text-p-muted">{svc.category}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono font-bold text-p-accent text-sm">{svc.creditCost}</div>
                <div className="text-[9px] text-p-muted uppercase">credit{svc.creditCost > 1 ? "s" : ""}</div>
              </div>
            </div>
            <button onClick={() => rent(svc)} disabled={renting === svc.code || !profile || profile.credits < svc.creditCost}
              className="w-full py-2 rounded-lg text-xs font-semibold transition-all btn-glow disabled:opacity-35 disabled:cursor-not-allowed bg-p-glow border border-p-accent/20 text-p-accent hover:bg-p-accent/12">
              {renting === svc.code ? (
                <span className="flex items-center justify-center gap-1.5">
                  <span className="w-3 h-3 border-2 border-p-accent/30 border-t-p-accent rounded-full animate-spin" />Renting...
                </span>
              ) : profile && profile.credits < svc.creditCost ? "Not enough credits" : "Rent Number"}
            </button>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-14 text-p-muted">
          <span className="text-3xl block mb-2">🔍</span>
          <span className="text-sm">No matching services</span>
        </div>
      )}
    </div>
  );
}

function RentalCard({ r, onCancel, onDone, onCopy }) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (r.status !== "waiting") return;
    const s = new Date(r.created_at).getTime();
    const tick = () => setT(Math.floor((Date.now() - s) / 1000));
    tick();
    const i = setInterval(tick, 1000);
    return () => clearInterval(i);
  }, [r.status, r.created_at]);

  const fmt = s => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  return (
    <div className="bg-p-bg/40 border border-p-border rounded-lg p-3.5">
      <div className="flex items-start justify-between mb-1.5">
        <div>
          <span className="font-semibold text-p-bright text-sm">{r.service_name}</span>
          <span className="ml-1.5 text-[10px] text-p-muted font-mono">#{r.daisy_rental_id}</span>
        </div>
        <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
          r.status === "waiting" ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20" :
          r.status === "received" ? "bg-p-accent/10 text-p-accent border border-p-accent/20" :
          "bg-red-500/10 text-red-400 border border-red-500/20"
        }`}>{r.status}</span>
      </div>

      <div className="flex items-center gap-1.5 mb-2.5">
        <span className="font-mono text-base font-bold text-p-bright tracking-wide">+{r.phone_number}</span>
        <button onClick={() => onCopy(r.phone_number)} className="text-p-muted hover:text-p-text text-xs">📋</button>
      </div>

      {r.status === "waiting" && (
        <div className="flex items-center justify-between p-2 rounded bg-yellow-500/5 border border-yellow-500/10 mb-2.5">
          <span className="text-[11px] text-yellow-400 flex items-center gap-1.5">
            <span className="w-1 h-1 rounded-full bg-yellow-400 animate-pulse" />Waiting for SMS...
          </span>
          <span className="font-mono text-[11px] text-yellow-400">{fmt(t)}</span>
        </div>
      )}

      {r.sms_code && (
        <div className="p-2.5 rounded-lg bg-p-accent/5 border border-p-accent/15 mb-2.5">
          <div className="text-[9px] font-bold uppercase tracking-widest text-p-accent mb-1">Code</div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xl font-bold text-p-accent tracking-widest">{r.sms_code}</span>
            <button onClick={() => onCopy(r.sms_code)} className="text-p-muted hover:text-p-accent text-xs">📋</button>
          </div>
          {r.sms_full_text && <div className="mt-1.5 text-[11px] text-p-muted font-mono bg-p-bg/40 p-1.5 rounded">{r.sms_full_text}</div>}
        </div>
      )}

      <div className="flex gap-2">
        {r.status === "waiting" && (
          <button onClick={() => onCancel(r.id, r.daisy_rental_id, r.credits_charged)}
            className="flex-1 py-1.5 text-[11px] font-semibold rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/15 transition-all">
            Cancel & Refund
          </button>
        )}
        {r.status === "received" && (
          <button onClick={() => onDone(r.id, r.daisy_rental_id)}
            className="flex-1 py-1.5 text-[11px] font-semibold rounded-lg bg-p-accent/10 border border-p-accent/20 text-p-accent hover:bg-p-accent/15 transition-all">
            Done ✓
          </button>
        )}
      </div>
    </div>
  );
}
