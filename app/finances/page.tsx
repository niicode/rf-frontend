"use client";
import Sidebar from "@/components/Sidebar";
import { createTransaction, listTransactions, listMembers, type Transaction, type Member } from "@/lib/api";
import { useEffect, useMemo, useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "";
import { getFinanceBalance } from "@/lib/api";

export default function FinancesPage() {
  const [txns, setTxns] = useState<Transaction[]>([]);
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0,10), type: "tithe", amount: "", memo: "", memberId: "" });
  const [error, setError] = useState<string | null>(null);
  const [balance, setBalance] = useState<{ bankBalance: number; availableBalance: number; givingTotal: number; expenseTotal: number } | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const memberNameById = useMemo(() => {
    const m = new Map<number, string>();
    for (const x of members) m.set(x.id, `${x.firstName} ${x.lastName}`.trim());
    return m;
  }, [members]);

  const load = async () => {
    try {
      const data = await listTransactions();
      setTxns(data);
      setError(null);
      try { setBalance(await getFinanceBalance() as any); } catch {}
    } catch (e) {
      setError("Backend not reachable yet. Start the Go server.");
    }
  };
  useEffect(() => { load(); (async () => { try { setMembers(await listMembers()); } catch {} })(); }, []);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createTransaction({
        date: new Date(form.date).toISOString(),
        type: form.type as any,
        amount: Number(form.amount || 0),
        memo: form.memo || undefined,
        memberId: form.type === 'tithe' && form.memberId ? Number(form.memberId) : undefined,
      });
      setForm({ date: new Date().toISOString().slice(0,10), type: "tithe", amount: "", memo: "", memberId: "" });
      load();
    } catch (e) {
      setError("Could not create transaction.");
    }
  };

  return (
    <div className="layout">
      <Sidebar />
      <div className="content">
        <div className="header"><div><h1>Finances</h1><div className="muted" style={{ fontSize: 13 }}>Track tithes, offerings and contributions</div></div></div>

        {error ? <div style={{ marginTop: 12 }} className="muted">{error}</div> : null}

        {balance && (
          <div className="grid">
            <div style={{ gridColumn: 'span 3' }}><div className="card"><h3>Bank Balance</h3><div className="metric">GHS {balance.bankBalance.toLocaleString()}</div></div></div>
            <div style={{ gridColumn: 'span 3' }}><div className="card"><h3>Available Balance</h3><div className="metric">GHS {balance.availableBalance.toLocaleString()}</div></div></div>
            <div style={{ gridColumn: 'span 3' }}><div className="card"><h3>Total Giving</h3><div className="metric">GHS {balance.givingTotal.toLocaleString()}</div></div></div>
            <div style={{ gridColumn: 'span 3' }}><div className="card"><h3>Total Expenses</h3><div className="metric">GHS {balance.expenseTotal.toLocaleString()}</div></div></div>
          </div>
        )}

        <div className="grid">
          <div style={{ gridColumn: "span 7" }}>
            <div className="card">
              <h3>All Transactions</h3>
              <div className="toolbar" style={{ marginBottom: 8 }}>
                <button className="button secondary" type="button" onClick={async () => {
                  const tok = localStorage.getItem("rf_token");
                  const res = await fetch(`${API_BASE}/api/export/transactions`, { headers: tok ? { Authorization: `Bearer ${tok}` } : undefined });
                  const blob = await res.blob(); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'transactions.csv'; a.click(); URL.revokeObjectURL(url);
                }}>Export CSV</button>
              </div>
              <div className="scroll-y"><div className="table-responsive"><table className="table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Memo</th>
                    <th>Member</th>
                  </tr>
                </thead>
                <tbody>
                  {txns.map(t => (
                    <tr key={t.id}>
                      <td>{new Date(t.date).toLocaleDateString()}</td>
                      <td><span className={`chip ${t.type}`}>{t.type}</span></td>
                      <td>GHS {t.amount.toLocaleString()}</td>
                      <td>{t.memo || "—"}</td>
                      <td>{t.memberId ? (memberNameById.get(t.memberId) || `#${t.memberId}`) : (t.type === 'tithe' ? '—' : '—')}</td>
                    </tr>
                  ))}
                  {txns.length === 0 && <tr><td colSpan={5} className="muted">No transactions yet.</td></tr>}
                </tbody>
              </table></div></div>
            </div>
          </div>
          <div style={{ gridColumn: "span 5" }}>
            <div className="card">
              <h3>Record Giving</h3>
              <form onSubmit={onCreate} className="stack">
                <div className="two-col">
                  <input className="input" type="date" value={form.date} onChange={e => setForm(v => ({ ...v, date: e.target.value }))} required />
                  <select className="input" value={form.type} onChange={e => setForm(v => ({ ...v, type: e.target.value }))}>
                    <option value="tithe">Tithe</option>
                    <option value="offering">Offering</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                {form.type === 'tithe' && (
                  <div>
                    <label className="muted" style={{ display:'block', marginBottom: 6 }}>Member (required for Tithe)</label>
                    <select className="input" value={form.memberId} onChange={e => setForm(v => ({ ...v, memberId: e.target.value }))} required>
                      <option value="">Select member…</option>
                      {members.map(m => (
                        <option key={m.id} value={m.id}>{`${m.firstName} ${m.lastName}`}{m.code ? ` (${m.code})` : ''}</option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="two-col">
                  <input className="input" placeholder="Amount (GHS)" value={form.amount} onChange={e => setForm(v => ({ ...v, amount: e.target.value }))} required />
                  <input className="input" placeholder="Memo (optional)" value={form.memo} onChange={e => setForm(v => ({ ...v, memo: e.target.value }))} />
                </div>
                <div className="toolbar">
                  <button className="button" type="submit">Save</button>
                  <button className="button secondary" type="button" onClick={() => setForm({ date: new Date().toISOString().slice(0,10), type: "tithe", amount: "", memo: "", memberId: "" })}>Clear</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
