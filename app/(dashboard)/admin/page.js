"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase-browser";

export default function AdminPage() {
  const supabase = createClient();
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(true);
  const [credits, setCredits] = useState("5");
  const [count, setCount] = useState("1");
  const [codes, setCodes] = useState([]);
  const [codeLoading, setCL] = useState(false);
  const [users, setUsers] = useState([]);
  const [existing, setExisting] = useState([]);
  const [gEmail, setGE] = useState("");
  const [gAmt, setGA] = useState("");
  const [gLoading, setGL] = useState(false);
  const [gMsg, setGM] = useState(null);

  useEffect(() => { check(); }, []);

  const check = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();
    if (data?.is_admin) { setOk(true); loadAdmin(); }
    setLoading(false);
  };

  const loadAdmin = async () => {
    try {
      const r = await fetch("/api/admin/data");
      const d = await r.json();
      if (d.users) setUsers(d.users);
      if (d.codes) setExisting(d.codes);
    } catch {}
  };

  const gen = async () => {
    setCL(true);
    try {
      const r = await fetch("/api/admin/generate-codes", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credits: parseInt(credits), count: parseInt(count) }),
      });
      const d = await r.json();
      if (d.codes) { setCodes(d.codes); loadAdmin(); }
    } catch {}
    setCL(false);
  };

  const grant = async () => {
    if (!gEmail || !gAmt) return;
    setGL(true); setGM(null);
    try {
      const r = await fetch("/api/admin/grant-credits", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: gEmail, credits: parseInt(gAmt) }),
      });
      const d = await r.json();
      if (d.success) { setGM({ ok: true, text: `Granted ${gAmt} credits to ${gEmail}` }); setGE(""); setGA(""); loadAdmin(); }
      else setGM({ ok: false, text: d.error });
    } catch { setGM({ ok: false, text: "Error" }); }
    setGL(false);
  };

  if (loading) return <div className="flex justify-center py-20"><div className="w-7 h-7 border-2 border-p-accent/30 border-t-p-accent rounded-full animate-spin" /></div>;
  if (!ok) return <div className="text-center py-20 text-p-muted"><span className="text-4xl block mb-3">🔒</span><p className="font-semibold">Access Denied</p></div>;

  return (
    <div className="space-y-5 animate-fade-in">
      <h1 className="text-lg font-bold flex items-center gap-2">👑 Admin Panel</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Generate Codes */}
        <div className="bg-p-surface border border-p-border rounded-xl p-5">
          <h2 className="font-bold mb-4">Generate Redeem Codes</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-p-muted uppercase tracking-[0.1em] mb-1.5">Credits per code</label>
              <input type="number" value={credits} onChange={e => setCredits(e.target.value)}
                className="w-full px-3 py-2.5 bg-p-bg/60 border border-p-border rounded-lg text-p-text font-mono text-sm" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-p-muted uppercase tracking-[0.1em] mb-1.5">Number of codes</label>
              <input type="number" value={count} onChange={e => setCount(e.target.value)}
                className="w-full px-3 py-2.5 bg-p-bg/60 border border-p-border rounded-lg text-p-text font-mono text-sm" />
            </div>
            <button onClick={gen} disabled={codeLoading}
              className="w-full py-2.5 bg-p-accent text-p-bg font-bold text-sm rounded-lg disabled:opacity-50">
              {codeLoading ? "Generating..." : "Generate"}
            </button>
          </div>
          {codes.length > 0 && (
            <div className="mt-4">
              <div className="flex justify-between mb-1.5">
                <span className="text-[11px] font-semibold text-p-muted uppercase tracking-[0.1em]">Generated</span>
                <button onClick={() => navigator.clipboard.writeText(codes.join("\n"))} className="text-[11px] text-p-accent hover:underline">Copy all</button>
              </div>
              <div className="bg-p-bg/60 border border-p-border rounded-lg p-2.5 max-h-40 overflow-y-auto space-y-1">
                {codes.map((c, i) => <div key={i} className="font-mono text-xs text-p-accent bg-p-accent/5 px-2.5 py-1 rounded">{c}</div>)}
              </div>
            </div>
          )}
        </div>

        {/* Grant Credits */}
        <div className="bg-p-surface border border-p-border rounded-xl p-5">
          <h2 className="font-bold mb-4">Grant Credits</h2>
          {gMsg && <div className={`mb-3 p-2.5 rounded-lg text-xs ${gMsg.ok ? "bg-p-accent/10 border border-p-accent/20 text-p-accent" : "bg-red-500/10 border border-red-500/20 text-red-400"}`}>{gMsg.text}</div>}
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-p-muted uppercase tracking-[0.1em] mb-1.5">User email</label>
              <input type="email" value={gEmail} onChange={e => setGE(e.target.value)} placeholder="user@example.com"
                className="w-full px-3 py-2.5 bg-p-bg/60 border border-p-border rounded-lg text-p-text font-mono text-sm" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-p-muted uppercase tracking-[0.1em] mb-1.5">Credits</label>
              <input type="number" value={gAmt} onChange={e => setGA(e.target.value)}
                className="w-full px-3 py-2.5 bg-p-bg/60 border border-p-border rounded-lg text-p-text font-mono text-sm" />
            </div>
            <button onClick={grant} disabled={gLoading || !gEmail || !gAmt}
              className="w-full py-2.5 bg-yellow-500 text-p-bg font-bold text-sm rounded-lg disabled:opacity-50">
              {gLoading ? "Granting..." : "Grant Credits"}
            </button>
          </div>
          <div className="mt-5">
            <h3 className="text-[11px] font-semibold text-p-muted uppercase tracking-[0.1em] mb-2">Users ({users.length})</h3>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {users.map(u => (
                <div key={u.id} className="flex items-center justify-between py-1.5 px-2.5 rounded bg-p-bg/30 border border-p-border/50">
                  <span className="text-xs text-p-text truncate mr-2">{u.email}</span>
                  <span className="font-mono text-xs font-bold text-p-accent shrink-0">{u.credits} cr</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Existing codes table */}
      {existing.length > 0 && (
        <div className="bg-p-surface border border-p-border rounded-xl p-5 overflow-x-auto">
          <h2 className="font-bold mb-3">All Codes ({existing.length})</h2>
          <table className="w-full text-xs">
            <thead><tr className="text-p-muted text-[10px] uppercase tracking-widest border-b border-p-border">
              <th className="text-left py-2 px-2">Code</th>
              <th className="text-left py-2 px-2">Credits</th>
              <th className="text-left py-2 px-2">Status</th>
              <th className="text-left py-2 px-2">Used By</th>
            </tr></thead>
            <tbody>{existing.map(c => (
              <tr key={c.id} className="border-b border-p-border/40">
                <td className="py-2 px-2 font-mono text-p-accent">{c.code}</td>
                <td className="py-2 px-2 font-mono">{c.credits}</td>
                <td className="py-2 px-2"><span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${c.used_by ? "bg-p-muted/10 text-p-muted" : "bg-p-accent/10 text-p-accent"}`}>{c.used_by ? "Used" : "Active"}</span></td>
                <td className="py-2 px-2 text-p-muted">{c.used_by || "—"}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
