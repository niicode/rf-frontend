"use client";
import Sidebar from "@/components/Sidebar";
import { listMembers, listMinistries, type Member, type Ministry } from "@/lib/api";
import { useEffect, useMemo, useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "";

export default function MessagesPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [ministries, setMinistries] = useState<Ministry[]>([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Record<number, boolean>>({});
  const [ministryId, setMinistryId] = useState("");
  const [target, setTarget] = useState("members");
  const [message, setMessage] = useState("Hi {firstName}, we have a meeting this Sunday with Apostle. You are encouraged to attend. If you can't make it, kindly inform your pastor.");
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => { (async () => { try { setMembers(await listMembers()); setMinistries(await listMinistries()); } catch {} })(); }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return members.slice(0, 100);
    return members.filter(m => `${m.firstName} ${m.lastName}`.toLowerCase().includes(q) || (m.phone || '').includes(q)).slice(0, 100);
  }, [members, query]);

  const sendToMembers = async () => {
    setStatus(null);
    const ids = Object.entries(selected).filter(([,v]) => v).map(([k]) => Number(k));
    if (ids.length === 0) { setStatus('Select at least one member'); return; }
    const tok = localStorage.getItem('rf_token');
    const res = await fetch(`${API_BASE}/api/sms/members`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: `Bearer ${tok}` } : {}) }, body: JSON.stringify({ memberIds: ids, message }) });
    if (!res.ok) { setStatus('Send failed'); return; }
    setStatus('Message sent');
  };

  const sendToMinistry = async () => {
    setStatus(null);
    if (!ministryId) { setStatus('Choose a ministry'); return; }
    const tok = localStorage.getItem('rf_token');
    const res = await fetch(`${API_BASE}/api/sms/ministry`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: `Bearer ${tok}` } : {}) }, body: JSON.stringify({ ministryId: Number(ministryId), target, message }) });
    setStatus(res.ok ? 'Message sent' : 'Send failed');
  };

  return (
    <div className="layout">
      <Sidebar />
      <div className="content">
        <div className="header"><div><h1>Messages</h1><div className="muted" style={{ fontSize: 13 }}>Send SMS via mNotify</div></div></div>
        {status && <div style={{ marginTop: 12 }} className="muted">{status}</div>}

        <div className="grid">
          <div style={{ gridColumn: 'span 8' }}>
            <div className="card">
              <h3>Send to Members</h3>
              <input className="input" placeholder="Search name or phone" value={query} onChange={e => setQuery(e.target.value)} />
              <div className="scroll-y" style={{ marginTop: 8 }}>
                <div className="table-responsive"><table className="table"><thead><tr><th></th><th>Name</th><th>Phone</th></tr></thead><tbody>
                  {filtered.map(m => (
                    <tr key={m.id}>
                      <td><input type="checkbox" checked={!!selected[m.id]} onChange={e => setSelected(s => ({ ...s, [m.id]: e.target.checked }))} /></td>
                      <td>{m.firstName} {m.lastName}</td>
                      <td>{m.phone || '—'}</td>
                    </tr>
                  ))}
                </tbody></table></div>
              </div>
              <textarea className="input" style={{ marginTop: 8, minHeight: 90 }} value={message} onChange={e => setMessage(e.target.value)} />
              <div className="toolbar" style={{ marginTop: 8 }}>
                <button className="button" onClick={sendToMembers}>Send SMS</button>
              </div>
              <div className="muted" style={{ marginTop: 6, fontSize: 12 }}>Templates: use {'{firstName}'}, {'{lastName}'}, {'{fullName}'}, {'{ministry}'}, {'{pastor}'}. Pastors support {'{username}'}.</div>
            </div>
          </div>
          <div style={{ gridColumn: 'span 4', display: 'grid', gap: 14 }}>
            <div className="card">
              <h3>Send to Ministry</h3>
              <div className="two-col">
                <select className="input" value={ministryId} onChange={e => setMinistryId(e.target.value)}>
                  <option value="">Select ministry</option>
                  {ministries.map(mi => <option key={mi.id} value={mi.id}>{mi.name}</option>)}
                </select>
                <select className="input" value={target} onChange={e => setTarget(e.target.value)}>
                  <option value="members">Members</option>
                  <option value="head">Head only</option>
                  <option value="all">Head + Members</option>
                </select>
              </div>
              <textarea className="input" style={{ marginTop: 8, minHeight: 90 }} value={message} onChange={e => setMessage(e.target.value)} />
              <div className="toolbar" style={{ marginTop: 8 }}>
                <button className="button" onClick={sendToMinistry}>Send SMS</button>
              </div>
              <div className="muted" style={{ marginTop: 6, fontSize: 12 }}>Templates: {'{firstName}'}, {'{ministry}'}, {'{pastor}'}</div>
            </div>
            <div className="card">
              <h3>Send to Pastors</h3>
              <textarea className="input" value={message} style={{ minHeight: 90 }} onChange={e => setMessage(e.target.value)} />
              <div className="toolbar" style={{ marginTop: 8 }}>
                <button className="button" onClick={async () => {
                  const tok = localStorage.getItem('rf_token');
                  const res = await fetch(`${API_BASE}/api/sms/pastors`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: `Bearer ${tok}` } : {}) }, body: JSON.stringify({ message }) });
                  setStatus(res.ok ? 'Message sent to pastors' : 'Send failed');
                }}>Send to Pastors</button>
              </div>
              <div className="muted" style={{ marginTop: 6, fontSize: 12 }}>Templates: {'{username}'} or {'{pastor}'}</div>
            </div>
          </div>
        </div>
        <div className="grid" style={{ marginTop: 12 }}>
          <div style={{ gridColumn: 'span 12' }}>
            <div className="card">
              <h3>Send to All Members</h3>
              <textarea className="input" value={message} style={{ minHeight: 90 }} onChange={e => setMessage(e.target.value)} />
              <div className="toolbar" style={{ marginTop: 8 }}>
                <button className="button" onClick={async () => {
                  const tok = localStorage.getItem('rf_token');
                  const res = await fetch(`${API_BASE}/api/sms/all-members`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: `Bearer ${tok}` } : {}) }, body: JSON.stringify({ message }) });
                  setStatus(res.ok ? 'Message sent to all members' : 'Send failed');
                }}>Send to All</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
