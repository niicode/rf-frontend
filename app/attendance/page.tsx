"use client";
import Sidebar from "@/components/Sidebar";
import { listMembers, recordAttendance, listAbsentees, type Member } from "@/lib/api";
import { useEffect, useState } from "react";

export default function AttendancePage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [present, setPresent] = useState<Record<number, boolean>>({});
  const [date, setDate] = useState(new Date().toISOString().slice(0,10));
  const [service, setService] = useState("Sunday");
  const [absentees, setAbsentees] = useState<Member[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => { (async () => { try { setMembers(await listMembers()); setAbsentees(await listAbsentees(21)); } catch {} })(); }, []);

  const toggle = (id: number) => setPresent(p => ({ ...p, [id]: !p[id] }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null);
    const ids = Object.entries(present).filter(([,v]) => v).map(([k]) => Number(k));
    try {
      const res = await recordAttendance({ date, service, presentMemberIds: ids });
      setMsg(`Saved attendance for ${res.saved} members.`);
    } catch { setMsg("Failed to save attendance"); }
  };

  return (
    <div className="layout">
      <Sidebar />
      <div className="content">
        <div className="header"><div><h1>Attendance</h1><div className="muted" style={{ fontSize: 13 }}>Record service attendance and track absentees</div></div></div>
        {msg && <div style={{ marginTop: 12 }} className="muted">{msg}</div>}

        <div className="grid">
          <div style={{ gridColumn: 'span 7' }}>
            <div className="card">
              <h3>Record Attendance</h3>
              <form onSubmit={save} className="stack">
                <div className="two-col">
                  <input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} />
                  <select className="input" value={service} onChange={e => setService(e.target.value)}>
                    <option>Sunday</option>
                    <option>Midweek</option>
                    <option>Prayer</option>
                    <option>Youth</option>
                  </select>
                </div>
                <div className="stack" style={{ maxHeight: 360, overflow: 'auto', border: '1px solid var(--border)', borderRadius: 12, padding: 12 }}>
                  {members.map(m => (
                    <label key={m.id} className="muted" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <input type="checkbox" checked={!!present[m.id]} onChange={() => toggle(m.id)} />
                      <span>{m.firstName} {m.lastName} — <span className="muted">{m.phone || '—'}</span></span>
                    </label>
                  ))}
                </div>
                <div className="toolbar"><button className="button" type="submit">Save Attendance</button></div>
              </form>
            </div>
          </div>
          <div style={{ gridColumn: 'span 5' }}>
            <div className="card">
              <h3>Absentees (21+ days)</h3>
              <table className="table"><thead><tr><th>Name</th><th>Last Seen</th></tr></thead><tbody>
                {absentees.map(a => (<tr key={a.id}><td>{a.firstName} {a.lastName}</td><td>{a.lastSeen ? new Date(a.lastSeen).toLocaleDateString() : '—'}</td></tr>))}
                {absentees.length === 0 && <tr><td colSpan={2} className="muted">No absentees 🎉</td></tr>}
              </tbody></table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

