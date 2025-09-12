"use client";
import Sidebar from "@/components/Sidebar";
import { getFinanceBalance } from "@/lib/api";
import { useEffect, useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "";

export default function ToolsPage() {
  const [members, setMembers] = useState(150);
  const [months, setMonths] = useState(12);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [summary, setSummary] = useState<{ members: number; thisMonthGiving: number; upcomingBirthdays: number } | null>(null);
  const [balance, setBalance] = useState<{ bankBalance: number; availableBalance: number } | null>(null);

  const load = async () => {
    try {
      const [s, b] = await Promise.all([
        fetch(`${API_BASE}/api/summary`, { headers: tok() }).then(r => r.json()),
        fetch(`${API_BASE}/api/finance/balance`, { headers: tok() }).then(r => r.json())
      ]);
      setSummary(s); setBalance(b);
    } catch {}
  };
  useEffect(() => { load(); }, []);

  const seed = async () => {
    setMsg(null); setErr(null);
    try {
      const res = await fetch(`${API_BASE}/api/dev/seed?members=${members}&months=${months}`, { method: 'POST', headers: tok() });
      if (!res.ok) throw new Error(await res.text());
      setMsg('Demo data seeded.');
      load();
    } catch (e: any) {
      setErr('Seeding failed. Ensure you are logged in as admin or superadmin.');
    }
  };

  const clearMembers = async () => {
    setMsg(null); setErr(null);
    try {
      const res = await fetch(`${API_BASE}/api/dev/clear-members`, { method: 'POST', headers: tok() });
      if (!res.ok) throw new Error(await res.text());
      setMsg('All members cleared. Rerun seed to populate again.');
      load();
    } catch (e: any) {
      setErr('Clear failed. Ensure you are logged in as admin or superadmin.');
    }
  };

  const resetAll = async () => {
    setMsg(null); setErr(null);
    try {
      const res = await fetch(`${API_BASE}/api/dev/reset`, { method: 'POST', headers: tok() });
      if (!res.ok) throw new Error(await res.text());
      setMsg('All demo data reset.');
      load();
    } catch { setErr('Reset failed. Ensure you are logged in as admin or superadmin.'); }
  };

  const resetAndSeed = async () => {
    setMsg(null); setErr(null);
    try {
      const res = await fetch(`${API_BASE}/api/dev/reset?reseed=1&members=${members}&months=${months}`, { method: 'POST', headers: tok() });
      if (!res.ok) throw new Error(await res.text());
      setMsg('Reset and seeding complete.');
      load();
    } catch { setErr('Reset+Seed failed. Ensure you are logged in as admin or superadmin.'); }
  };

  return (
    <div className="layout">
      <Sidebar />
      <div className="content">
        <div className="header"><div><h1>Dev Tools</h1><div className="muted" style={{ fontSize: 13 }}>Seed demo data for end-to-end testing</div></div></div>
        {msg && <div style={{ marginTop: 12, color: '#86efac' }}>{msg}</div>}
        {err && <div style={{ marginTop: 12 }} className="muted">{err}</div>}
        <div className="grid" style={{ marginTop: 12 }}>
          <div style={{ gridColumn: 'span 6' }}>
            <div className="card">
              <h3>Seed Demo Data</h3>
              <div className="two-col">
                <input className="input" type="number" min={10} value={members} onChange={e => setMembers(Number(e.target.value))} />
                <input className="input" type="number" min={1} max={24} value={months} onChange={e => setMonths(Number(e.target.value))} />
              </div>
              <div className="toolbar" style={{ marginTop: 8, flexWrap: 'wrap' as any }}>
                <button className="button" onClick={seed}>Seed Now</button>
                <button className="button secondary" onClick={clearMembers}>Clear Members</button>
                <button className="button secondary" onClick={resetAll}>Reset All</button>
                <button className="button secondary" onClick={resetAndSeed}>Reset + Seed</button>
              </div>
              <div className="muted" style={{ marginTop: 8 }}>Requires admin/superadmin login.</div>
            </div>
          </div>
          <div style={{ gridColumn: 'span 6' }}>
            <div className="card">
              <h3>Current Snapshot</h3>
              <div className="stack">
                <div>Members: <b>{summary?.members ?? '—'}</b></div>
                <div>This Month Giving: <b>GHS {summary?.thisMonthGiving?.toLocaleString() ?? '—'}</b></div>
                <div>Upcoming Birthdays: <b>{summary?.upcomingBirthdays ?? '—'}</b></div>
                <div>Bank Balance: <b>GHS {balance?.bankBalance?.toLocaleString() ?? '—'}</b></div>
                <div>Available Balance: <b>GHS {balance?.availableBalance?.toLocaleString() ?? '—'}</b></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function tok() {
  const t = (typeof window !== 'undefined') ? localStorage.getItem('rf_token') : null;
  return t ? { Authorization: `Bearer ${t}` } : {} as any;
}
