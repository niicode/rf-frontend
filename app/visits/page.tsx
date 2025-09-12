"use client";
import Sidebar from "@/components/Sidebar";
import { generateVisits, listVisits, updateVisit, type Visit } from "@/lib/api";
import { useEffect, useState } from "react";

export default function VisitsPage() {
  const [weekStart, setWeekStart] = useState<string>(computeMonday(new Date()).toISOString().slice(0,10));
  const [visits, setVisits] = useState<Visit[]>([]);
  const [info, setInfo] = useState<string | null>(null);

  const load = async () => { try { setVisits(await listVisits({ weekStart })); } catch {} };
  useEffect(() => { load(); }, [weekStart]);

  const generate = async () => {
    try { const res = await generateVisits(weekStart); setInfo(`Generated ${res.created} visits for week ${res.weekStart}`); load(); }
    catch { setInfo("Generate failed"); }
  };

  const mark = async (id: number, status: string) => { try { await updateVisit(id, { status }); load(); } catch {} };

  return (
    <div className="layout">
      <Sidebar />
      <div className="content">
        <div className="header"><div><h1>Pastoral Visits</h1><div className="muted" style={{ fontSize: 13 }}>Weekly visit assignments and status</div></div></div>
        {info && <div style={{ marginTop: 12 }} className="muted">{info}</div>}
        <div className="toolbar" style={{ marginTop: 12 }}>
          <input className="input" type="date" value={weekStart} onChange={e => setWeekStart(e.target.value)} />
          <button className="button" onClick={generate}>Auto-generate Visits</button>
        </div>
        <div className="card" style={{ marginTop: 12 }}>
          <div className="scroll-y"><div className="table-responsive"><table className="table">
            <thead><tr><th>Week</th><th>Pastor</th><th>Member</th><th>Area</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {visits.map(v => (
                <tr key={v.id}>
                  <td>{new Date(v.weekStart).toLocaleDateString()}</td>
                  <td>{v.pastor?.username || v.pastorId}</td>
                  <td>{v.member ? `${v.member.firstName} ${v.member.lastName}` : v.memberId}</td>
                  <td>{v.member?.area || '—'}</td>
                  <td>{v.status}</td>
                  <td className="toolbar">
                    <button className="button secondary" onClick={() => mark(v.id, 'done')}>Done</button>
                    <button className="button secondary" onClick={() => mark(v.id, 'unreachable')}>Unreachable</button>
                    <button className="button secondary" onClick={() => mark(v.id, 'pending')}>Pending</button>
                  </td>
                </tr>
              ))}
              {visits.length === 0 && <tr><td colSpan={6} className="muted">No visits for selected week.</td></tr>}
            </tbody>
          </table></div></div>
        </div>
      </div>
    </div>
  );
}

function computeMonday(d: Date) {
  const x = new Date(d);
  const day = (x.getDay() + 6) % 7; // 0 => Monday
  x.setDate(x.getDate() - day);
  x.setHours(0,0,0,0);
  return x;
}
