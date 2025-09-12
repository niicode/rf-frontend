"use client";
import Sidebar from "@/components/Sidebar";
import { useEffect, useState } from "react";
import { listProjects } from "@/lib/api";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "";

type Expense = { id: number; date: string; category: string; amount: number; memo?: string };

export default function ExpensesPage() {
  const [items, setItems] = useState<Expense[]>([]);
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0,10), category: "Operations", amount: "", memo: "", projectId: "", fundRequestId: "" });
  const [error, setError] = useState<string | null>(null);
  const [projects, setProjects] = useState<Array<{ id: number; name: string }>>([]);
  const [requests, setRequests] = useState<Array<{ id: number; purpose: string }>>([]);

  const load = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/expenses`, { headers: { Authorization: `Bearer ${localStorage.getItem("rf_token")}` } });
      if (!res.ok) throw new Error(await res.text());
      setItems(await res.json());
      try { setProjects(await listProjects()); } catch {}
      try {
        const tok = localStorage.getItem("rf_token");
        const r = await fetch(`${API_BASE}/api/funds/requests?status=approved`, { headers: tok ? { Authorization: `Bearer ${tok}` } : undefined });
        if (r.ok) setRequests(await r.json());
      } catch {}
    } catch { setError("Please login"); }
  };
  useEffect(() => { load(); }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault(); setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/expenses`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("rf_token")}` }, body: JSON.stringify({ date: form.date, category: form.category, amount: Number(form.amount || 0), memo: form.memo || undefined, projectId: form.projectId ? Number(form.projectId) : undefined, fundRequestId: form.fundRequestId ? Number(form.fundRequestId) : undefined }) });
      if (!res.ok) throw new Error(await res.text());
      setForm({ date: new Date().toISOString().slice(0,10), category: "Operations", amount: "", memo: "", projectId: "", fundRequestId: "" });
      load();
    } catch { setError("Create failed (need finance/admin)"); }
  };

  return (
    <div className="layout">
      <Sidebar />
      <div className="content">
        <div className="header"><div><h1>Expenses</h1><div className="muted" style={{ fontSize: 13 }}>Record church expenses</div></div></div>
        {error ? <div style={{ marginTop: 12 }} className="muted">{error}</div> : null}

        <div className="grid">
          <div style={{ gridColumn: 'span 7' }}>
            <div className="card">
              <h3>All Expenses</h3>
              <div className="toolbar" style={{ marginBottom: 8 }}>
                <button className="button secondary" type="button" onClick={async () => {
                  const tok = localStorage.getItem("rf_token");
                  const res = await fetch(`${API_BASE}/api/export/expenses`, { headers: tok ? { Authorization: `Bearer ${tok}` } : undefined });
                  const blob = await res.blob(); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'expenses.csv'; a.click(); URL.revokeObjectURL(url);
                }}>Export CSV</button>
              </div>
              <div className="scroll-y"><div className="table-responsive"><table className="table"><thead><tr><th>Date</th><th>Category</th><th>Amount</th><th>Memo</th></tr></thead><tbody>
                {items.map(e => (<tr key={e.id}><td>{new Date(e.date).toLocaleDateString()}</td><td>{e.category}</td><td>GHS {e.amount.toLocaleString()}</td><td>{e.memo || '—'}</td></tr>))}
                {items.length === 0 && <tr><td colSpan={4} className="muted">No expenses</td></tr>}
              </tbody></table></div></div>
            </div>
          </div>
          <div style={{ gridColumn: 'span 5' }}>
            <div className="card">
              <h3>Record Expense</h3>
              <form onSubmit={create} className="stack">
                <div className="two-col">
                  <input className="input" type="date" value={form.date} onChange={e => setForm(v => ({ ...v, date: e.target.value }))} />
                  <input className="input" placeholder="Category" value={form.category} onChange={e => setForm(v => ({ ...v, category: e.target.value }))} />
                </div>
                <div className="two-col">
                  <input className="input" placeholder="Amount (GHS)" value={form.amount} onChange={e => setForm(v => ({ ...v, amount: e.target.value }))} />
                  <input className="input" placeholder="Memo" value={form.memo} onChange={e => setForm(v => ({ ...v, memo: e.target.value }))} />
                </div>
                <div className="two-col">
                  <select className="input" value={form.projectId} onChange={e => setForm(v => ({ ...v, projectId: e.target.value }))}>
                    <option value="">Project (optional)</option>
                    {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                  <select className="input" value={form.fundRequestId} onChange={e => setForm(v => ({ ...v, fundRequestId: e.target.value }))}>
                    <option value="">Fund Request (optional)</option>
                    {requests.map(r => <option key={r.id} value={r.id}>{r.purpose}</option>)}
                  </select>
                </div>
                <div className="toolbar"><button className="button" type="submit">Save</button></div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
