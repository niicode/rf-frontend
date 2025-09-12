"use client";
import Sidebar from "@/components/Sidebar";
import { listMinistries } from "@/lib/api";
import { useEffect, useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "";

type FundRequest = { id: number; requestedBy: number; ministryId?: number | null; purpose: string; amount: number; status: string; createdAt: string };

export default function FundRequestsPage() {
  const [items, setItems] = useState<FundRequest[]>([]);
  const [ministries, setMinistries] = useState<{ id: number; name: string }[]>([]);
  const [form, setForm] = useState({ purpose: "", amount: "", ministryId: "" });
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const load = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/funds/requests`, { headers: { Authorization: `Bearer ${localStorage.getItem("rf_token")}` } });
      if (!res.ok) throw new Error(await res.text());
      setItems(await res.json());
      setMinistries(await listMinistries());
    } catch { setError("Please login"); }
  };
  useEffect(() => { load(); }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault(); setError(null); setOk(null);
    try {
      const res = await fetch(`${API_BASE}/api/funds/requests`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("rf_token")}` }, body: JSON.stringify({ purpose: form.purpose, amount: Number(form.amount || 0), ministryId: form.ministryId ? Number(form.ministryId) : undefined }) });
      if (!res.ok) throw new Error(await res.text());
      setOk("Request submitted"); setForm({ purpose: "", amount: "", ministryId: "" }); load();
    } catch { setError("Create failed"); }
  };

  const updateStatus = async (id: number, status: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/funds/requests/${id}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("rf_token")}` }, body: JSON.stringify({ status }) });
      if (!res.ok) throw new Error(await res.text());
      load();
    } catch { setError("Update failed (need finance/admin)"); }
  };

  return (
    <div className="layout">
      <Sidebar />
      <div className="content">
        <div className="header"><div><h1>Fund Requests</h1><div className="muted" style={{ fontSize: 13 }}>Submit and approve ministry needs</div></div></div>
        {error ? <div style={{ marginTop: 12 }} className="muted">{error}</div> : null}
        {ok ? <div style={{ marginTop: 12, color: '#86efac' }}>{ok}</div> : null}

        <div className="grid">
          <div style={{ gridColumn: 'span 7' }}>
            <div className="card">
              <h3>All Requests</h3>
              <div className="toolbar" style={{ marginBottom: 8 }}>
                <button className="button secondary" type="button" onClick={async () => {
                  const tok = localStorage.getItem("rf_token");
                  const res = await fetch(`${API_BASE}/api/export/fund-requests`, { headers: tok ? { Authorization: `Bearer ${tok}` } : undefined });
                  const blob = await res.blob(); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'fund-requests.csv'; a.click(); URL.revokeObjectURL(url);
                }}>Export CSV</button>
              </div>
              <div className="scroll-y"><div className="table-responsive"><table className="table"><thead><tr><th>Date</th><th>Ministry</th><th>Purpose</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead><tbody>
                {items.map(r => (
                  <tr key={r.id}>
                    <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                    <td>{ministries.find(m => m.id === (r.ministryId as any))?.name || 'General'}</td>
                    <td>{r.purpose}</td>
                    <td>GHS {r.amount.toLocaleString()}</td>
                    <td>{r.status}</td>
                    <td className="toolbar">
                      <button className="button secondary" onClick={() => updateStatus(r.id, 'approved')}>Approve</button>
                      <button className="button secondary" onClick={() => updateStatus(r.id, 'rejected')}>Reject</button>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && <tr><td colSpan={6} className="muted">No requests</td></tr>}
              </tbody></table></div></div>
            </div>
          </div>
          <div style={{ gridColumn: 'span 5' }}>
            <div className="card">
              <h3>Submit Request</h3>
              <form onSubmit={create} className="stack">
                <input className="input" placeholder="Purpose" value={form.purpose} onChange={e => setForm(v => ({ ...v, purpose: e.target.value }))} />
                <div className="two-col">
                  <input className="input" placeholder="Amount (GHS)" value={form.amount} onChange={e => setForm(v => ({ ...v, amount: e.target.value }))} />
                  <select className="input" value={form.ministryId} onChange={e => setForm(v => ({ ...v, ministryId: e.target.value }))}>
                    <option value="">General</option>
                    {ministries.map(mi => <option key={mi.id} value={mi.id}>{mi.name}</option>)}
                  </select>
                </div>
                <div className="toolbar"><button className="button" type="submit">Submit</button></div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
