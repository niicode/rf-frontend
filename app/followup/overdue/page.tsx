"use client";
import Sidebar from "@/components/Sidebar";
import { listAbsentees, type Member } from "@/lib/api";
import { useEffect, useState } from "react";

export default function OverdueFollowupPage() {
  const [items, setItems] = useState<Member[]>([]);
  const [days, setDays] = useState(21);
  const [error, setError] = useState<string | null>(null);

  const load = async () => { try { setItems(await listAbsentees(days)); setError(null); } catch { setError("Please login and ensure backend is running."); } };
  useEffect(() => { load(); }, [days]);

  return (
    <div className="layout">
      <Sidebar />
      <div className="content">
        <div className="header"><div><h1>Overdue Follow-up</h1><div className="muted" style={{ fontSize: 13 }}>Members absent for N+ days</div></div></div>
        {error ? <div style={{ marginTop: 12 }} className="muted">{error}</div> : null}
        <div className="toolbar" style={{ marginTop: 12 }}>
          <input className="input" type="number" min={1} value={days} onChange={e => setDays(Number(e.target.value))} />
          <span className="muted">days</span>
        </div>
        <div className="card" style={{ marginTop: 12 }}>
          <div className="scroll-y"><div className="table-responsive"><table className="table"><thead><tr><th>Name</th><th>Phone</th><th>Area</th><th>Assigned Pastor</th><th>Follow-up</th><th>Last Seen</th></tr></thead><tbody>
            {items.map(m => (<tr key={m.id}><td>{m.firstName} {m.lastName}</td><td>{m.phone || '—'}</td><td>{m.area || '—'}</td><td>{m.assignedPastor?.username || '—'}</td><td>{m.followUpStatus || '—'}</td><td>{m.lastSeen ? new Date(m.lastSeen).toLocaleDateString() : '—'}</td></tr>))}
            {items.length === 0 && <tr><td colSpan={6} className="muted">No overdue follow-ups 🎉</td></tr>}
          </tbody></table></div></div>
        </div>
      </div>
    </div>
  );
}
