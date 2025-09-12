"use client";
import Sidebar from "@/components/Sidebar";
import { listMembers, listUsers, type Member, type UserLite } from "@/lib/api";
import { useEffect, useMemo, useState } from "react";

export default function PastorsPage() {
  const [pastors, setPastors] = useState<UserLite[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [ps, ms] = await Promise.all([listUsers({ role: "pastor" }), listMembers()]);
        setPastors(ps);
        setMembers(ms);
      } catch {
        setError("Please login and ensure backend is running.");
      }
    })();
  }, []);

  const groups = useMemo(() => {
    const map = new Map<number, Member[]>();
    for (const m of members) {
      const pid = m.assignedPastorId || (m.assignedPastor?.id as any);
      if (!pid) continue;
      if (!map.has(pid)) map.set(pid, []);
      map.get(pid)!.push(m);
    }
    return map;
  }, [members]);

  return (
    <div className="layout">
      <Sidebar />
      <div className="content">
        <div className="header"><div><h1>Pastors</h1><div className="muted" style={{ fontSize: 13 }}>Pastors and their assigned members</div></div></div>
        {error ? <div style={{ marginTop: 12 }} className="muted">{error}</div> : null}

        <div className="grid">
          <div style={{ gridColumn: "span 12" }}>
            <div className="card">
              <h3>Overview</h3>
              <div className="scroll-y"><div className="table-responsive"><table className="table">
                <thead><tr><th>Pastor</th><th>Assigned Members</th></tr></thead>
                <tbody>
                  {pastors.map(p => (
                    <tr key={p.id}>
                      <td>{p.username}</td>
                      <td>{groups.get(p.id)?.length || 0}</td>
                    </tr>
                  ))}
                  {pastors.length === 0 && <tr><td colSpan={2} className="muted">No pastors yet.</td></tr>}
                </tbody>
              </table></div></div>
            </div>
          </div>
        </div>

        <div className="grid" style={{ marginTop: 16 }}>
          {pastors.map(p => (
            <div key={p.id} style={{ gridColumn: "span 6" }}>
              <div className="card">
                <h3>{p.username} — Members</h3>
                <div className="scroll-y"><div className="table-responsive"><table className="table">
                  <thead><tr><th>Name</th><th>Phone</th><th>Area</th><th>Follow-up</th></tr></thead>
                  <tbody>
                    {(groups.get(p.id) || []).map(m => (
                      <tr key={m.id}><td>{m.firstName} {m.lastName}</td><td>{m.phone || "—"}</td><td>{m.area || "—"}</td><td>{m.followUpStatus || "—"}</td></tr>
                    ))}
                    {(groups.get(p.id) || []).length === 0 && <tr><td colSpan={4} className="muted">No assigned members.</td></tr>}
                  </tbody>
                </table></div></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
