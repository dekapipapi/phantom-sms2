"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase-browser";

const SC = {
  waiting:   { bg: "bg-yellow-500/10", tx: "text-yellow-400", bd: "border-yellow-500/20" },
  received:  { bg: "bg-emerald-500/10", tx: "text-emerald-400", bd: "border-emerald-500/20" },
  done:      { bg: "bg-blue-500/10", tx: "text-blue-400", bd: "border-blue-500/20" },
  cancelled: { bg: "bg-red-500/10", tx: "text-red-400", bd: "border-red-500/20" },
  expired:   { bg: "bg-p-muted/10", tx: "text-p-muted", bd: "border-p-muted/20" },
};

export default function HistoryPage() {
  const supabase = createClient();
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from("rentals").select("*")
        .eq("user_id", user.id).order("created_at", { ascending: false }).limit(50);
      if (data) setRentals(data);
      setLoading(false);
    })();
  }, []);

  const copy = t => navigator.clipboard.writeText(t);

  if (loading) return <div className="flex justify-center py-20"><div className="w-7 h-7 border-2 border-p-accent/30 border-t-p-accent rounded-full animate-spin" /></div>;

  return (
    <div className="animate-fade-in">
      <h1 className="text-lg font-bold mb-5">Rental History</h1>
      {rentals.length === 0 ? (
        <div className="text-center py-16 text-p-muted">
          <span className="text-4xl block mb-3">📋</span>
          <p className="text-sm">No rentals yet</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {rentals.map(r => {
            const s = SC[r.status] || SC.expired;
            return (
              <div key={r.id} className="bg-p-surface border border-p-border rounded-xl p-4 card-hover">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-p-bright text-sm">{r.service_name}</div>
                    <div className="font-mono text-sm text-p-text mt-0.5">+{r.phone_number}</div>
                    <div className="text-[11px] text-p-muted mt-0.5">
                      {new Date(r.created_at).toLocaleDateString("sv-SE", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {r.sms_code && (
                      <button onClick={() => copy(r.sms_code)}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-p-accent/5 border border-p-accent/15 hover:bg-p-accent/10">
                        <span className="font-mono font-bold text-p-accent text-xs">{r.sms_code}</span>
                        <span className="text-[10px]">📋</span>
                      </button>
                    )}
                    <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded ${s.bg} ${s.tx} border ${s.bd}`}>{r.status}</span>
                    <span className="text-[11px] text-p-muted font-mono">-{r.credits_charged}cr</span>
                  </div>
                </div>
                {r.sms_full_text && <div className="mt-2 text-[11px] text-p-muted font-mono bg-p-bg/40 p-2 rounded border border-p-border/50">{r.sms_full_text}</div>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
