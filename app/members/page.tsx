"use client";
import Sidebar from "@/components/Sidebar";
import { createMember, listMembers, listMembersFiltered, listMinistries, listUsers, getSuggestedPastor, type Member, type Ministry, type UserLite } from "@/lib/api";
import { useEffect, useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "";

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    gender: "",
    phone: "",
    altPhone: "",
    email: "",
    birthday: new Date().toISOString().slice(0,10),
    address: "",
    city: "",
    area: "",
    landmark: "",
    maritalStatus: "",
    spouseName: "",
    childrenCount: "",
    occupation: "",
    employer: "",
    ministryId: "",
    dateJoined: new Date().toISOString().slice(0,10),
    baptized: false as boolean,
    baptismLocation: "",
    nextBaptismDate: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    assignedPastorId: "",
    followUpStatus: "none",
    notes: "",
  });
  const [ministries, setMinistries] = useState<Ministry[]>([]);
  const [pastors, setPastors] = useState<UserLite[]>([]);
  const [filters, setFilters] = useState({ ministryId: "", pastorId: "", followUpStatus: "", absentDays: "" });
  const [suggestedPastor, setSuggestedPastor] = useState<UserLite | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      setLoading(true);
      const data = await listMembers();
      setMembers(data);
      setError(null);
    } catch (e) {
      setError("Backend not reachable yet. Start the Go server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    (async () => {
      try { setMinistries(await listMinistries()); } catch {}
      try { setPastors(await listUsers({ role: "pastor" })); } catch {}
      try { setSuggestedPastor(await getSuggestedPastor()); } catch {}
    })();
  }, []);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createMember({
        firstName: form.firstName,
        lastName: form.lastName,
        gender: form.gender || undefined,
        phone: form.phone || undefined,
        altPhone: form.altPhone || undefined,
        email: form.email || undefined,
        birthday: form.birthday || undefined,
        address: form.address || undefined,
        city: form.city || undefined,
        area: form.area || undefined,
        landmark: form.landmark || undefined,
        maritalStatus: form.maritalStatus || undefined,
        spouseName: form.spouseName || undefined,
        childrenCount: form.childrenCount ? Number(form.childrenCount) : undefined,
        occupation: form.occupation || undefined,
        employer: form.employer || undefined,
        ministryId: form.ministryId ? Number(form.ministryId) : undefined,
        dateJoined: form.dateJoined || undefined,
        baptized: !!form.baptized,
        baptismLocation: !form.baptized ? (form.baptismLocation || undefined) : undefined,
        nextBaptismDate: !form.baptized ? (form.nextBaptismDate || undefined) : undefined,
        emergencyContactName: form.emergencyContactName || undefined,
        emergencyContactPhone: form.emergencyContactPhone || undefined,
        assignedPastorId: form.assignedPastorId ? Number(form.assignedPastorId) : undefined,
        followUpStatus: form.followUpStatus || undefined,
        notes: form.notes || undefined,
      });
      setForm({
        firstName: "", lastName: "", gender: "", phone: "", altPhone: "", email: "",
        birthday: new Date().toISOString().slice(0,10), address: "", city: "", area: "", landmark: "",
        maritalStatus: "", spouseName: "", childrenCount: "", occupation: "", employer: "",
        ministryId: "", dateJoined: new Date().toISOString().slice(0,10), baptized: false, baptismLocation: "", nextBaptismDate: "",
        emergencyContactName: "", emergencyContactPhone: "", assignedPastorId: "",
        followUpStatus: "none", notes: "",
      });
      load();
    } catch (e) {
      setError("Could not create member.");
    }
  };

  return (
    <div className="layout">
      <Sidebar />
      <div className="content">
        <div className="header"><div><h1>Members</h1><div className="muted" style={{ fontSize: 13 }}>Register and manage the church family</div></div></div>

        {error ? <div style={{ marginTop: 12 }} className="muted">{error}</div> : null}

        <div className="grid">
          <div style={{ gridColumn: "span 7" }}>
            <div className="card">
              <h3>All Members</h3>
              <div className="toolbar" style={{ marginBottom: 8 }}>
                <button className="button secondary" type="button" onClick={async () => {
                  const tok = localStorage.getItem("rf_token");
                  const res = await fetch(`${API_BASE}/api/export/members`, { headers: tok ? { Authorization: `Bearer ${tok}` } : undefined });
                  const blob = await res.blob(); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'members.csv'; a.click(); URL.revokeObjectURL(url);
                }}>Export CSV</button>
              </div>
              <div className="toolbar" style={{ marginBottom: 10 }}>
                <select className="input" value={filters.ministryId} onChange={e => setFilters(v => ({ ...v, ministryId: e.target.value }))}>
                  <option value="">All ministries</option>
                  {ministries.map(mi => <option key={mi.id} value={mi.id}>{mi.name}</option>)}
                </select>
                <select className="input" value={filters.pastorId} onChange={e => setFilters(v => ({ ...v, pastorId: e.target.value }))}>
                  <option value="">All pastors</option>
                  {pastors.map(p => <option key={p.id} value={p.id}>{p.username}</option>)}
                </select>
                <select className="input" value={filters.followUpStatus} onChange={e => setFilters(v => ({ ...v, followUpStatus: e.target.value }))}>
                  <option value="">Any follow-up</option>
                  <option value="none">none</option>
                  <option value="pending">pending</option>
                  <option value="in-progress">in-progress</option>
                  <option value="completed">completed</option>
                </select>
                <input className="input" placeholder="Absent days" type="number" min="1" value={filters.absentDays} onChange={e => setFilters(v => ({ ...v, absentDays: e.target.value }))} />
                <button className="button" onClick={async () => {
                  const res = await listMembersFiltered({
                    ministryId: filters.ministryId ? Number(filters.ministryId) : undefined,
                    pastorId: filters.pastorId ? Number(filters.pastorId) : undefined,
                    followUpStatus: filters.followUpStatus || undefined,
                    absentDays: filters.absentDays ? Number(filters.absentDays) : undefined,
                  });
                  setMembers(res);
                }}>Filter</button>
              </div>
              <div className="scroll-y"><div className="table-responsive"><table className="table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Email</th>
                    <th>Birthday</th>
                    <th>Ministry</th>
                    <th>City/Area</th>
                    <th>Assigned</th>
                    <th>Follow-up</th>
                    <th>Last Seen</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map(m => (
                    <tr key={m.id}>
                      <td>{m.code || '—'}</td>
                      <td>{m.firstName} {m.lastName}</td>
                      <td>{m.phone || "—"}</td>
                      <td>{m.email || "—"}</td>
                      <td>{m.birthday ? new Date(m.birthday).toLocaleDateString() : "—"}</td>
                      <td>{m.ministry?.name || "—"}</td>
                      <td>{[m.city, m.area].filter(Boolean).join(" / ") || "—"}</td>
                      <td>{m.assignedPastor?.username || "—"}</td>
                      <td>{m.followUpStatus || "—"}</td>
                      <td>{m.lastSeen ? new Date(m.lastSeen).toLocaleDateString() : "—"}</td>
                    </tr>
                  ))}
                  {(!loading && members.length === 0) && <tr><td colSpan={9} className="muted">No members yet.</td></tr>}
                </tbody>
              </table></div></div>
            </div>
          </div>
          <div style={{ gridColumn: "span 5" }}>
            <div className="card">
              <h3>Register Member</h3>
              <form onSubmit={onCreate} className="stack">
                <div className="two-col">
                  <input className="input" placeholder="First name" value={form.firstName} onChange={e => setForm(v => ({ ...v, firstName: e.target.value }))} required />
                  <input className="input" placeholder="Last name" value={form.lastName} onChange={e => setForm(v => ({ ...v, lastName: e.target.value }))} required />
                </div>
                <div className="two-col">
                  <select className="input" aria-label="Gender" value={form.gender} onChange={e => setForm(v => ({ ...v, gender: e.target.value }))}>
                    <option value="">Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                  <div className="stack">
                    <label className="muted">Date of birth</label>
                    <input className="input" type="date" value={form.birthday} onChange={e => setForm(v => ({ ...v, birthday: e.target.value }))} />
                  </div>
                </div>
                <div className="two-col">
                  <input className="input" placeholder="Phone" value={form.phone} onChange={e => setForm(v => ({ ...v, phone: e.target.value }))} />
                  <input className="input" placeholder="Alt phone" value={form.altPhone} onChange={e => setForm(v => ({ ...v, altPhone: e.target.value }))} />
                </div>
                <div className="two-col">
                  <input className="input" placeholder="Email" type="email" value={form.email} onChange={e => setForm(v => ({ ...v, email: e.target.value }))} />
                  <select className="input" value={form.maritalStatus} onChange={e => setForm(v => ({ ...v, maritalStatus: e.target.value }))}>
                    <option value="">Marital status</option>
                    <option value="Single">Single</option>
                    <option value="Married">Married</option>
                    <option value="Divorced">Divorced</option>
                    <option value="Widowed">Widowed</option>
                  </select>
                </div>
                <div className="two-col">
                  <input className="input" placeholder="Spouse name" value={form.spouseName} onChange={e => setForm(v => ({ ...v, spouseName: e.target.value }))} />
                  <input className="input" placeholder="Children count" type="number" min="0" value={form.childrenCount} onChange={e => setForm(v => ({ ...v, childrenCount: e.target.value }))} />
                </div>
                <div className="two-col">
                  <input className="input" placeholder="Occupation" value={form.occupation} onChange={e => setForm(v => ({ ...v, occupation: e.target.value }))} />
                  <input className="input" placeholder="Employer" value={form.employer} onChange={e => setForm(v => ({ ...v, employer: e.target.value }))} />
                </div>
                <div className="two-col">
                  <input className="input" placeholder="City" value={form.city} onChange={e => setForm(v => ({ ...v, city: e.target.value }))} />
                  <input className="input" placeholder="Area / Community" value={form.area} onChange={e => setForm(v => ({ ...v, area: e.target.value }))} />
                </div>
                <div className="two-col">
                  <input className="input" placeholder="Closest landmark" value={form.landmark} onChange={e => setForm(v => ({ ...v, landmark: e.target.value }))} />
                  <input className="input" placeholder="House address (optional)" value={form.address} onChange={e => setForm(v => ({ ...v, address: e.target.value }))} />
                </div>
                <div className="two-col">
                  <select className="input" aria-label="Ministry" value={form.ministryId} onChange={e => setForm(v => ({ ...v, ministryId: e.target.value }))}>
                    <option value="">No ministry</option>
                    {ministries.map(mi => <option key={mi.id} value={mi.id}>{mi.name}</option>)}
                  </select>
                  <div className="toolbar" style={{ gap: 10 }}>
                    <label className="muted"><input type="checkbox" checked={form.baptized} onChange={e => setForm(v => ({ ...v, baptized: e.target.checked }))} /> Baptized</label>
                  </div>
                </div>
                {!form.baptized && (
                  <div className="two-col">
                    <div className="stack">
                      <label className="muted">Baptism location</label>
                      <input className="input" placeholder="e.g., Church auditorium, beach" value={form.baptismLocation} onChange={e => setForm(v => ({ ...v, baptismLocation: e.target.value }))} />
                    </div>
                    <div className="stack">
                      <label className="muted">Next baptism date</label>
                      <input className="input" type="date" value={form.nextBaptismDate} onChange={e => setForm(v => ({ ...v, nextBaptismDate: e.target.value }))} />
                    </div>
                  </div>
                )}
                <div className="two-col">
                  <div className="stack">
                    <label className="muted">Date joined</label>
                    <input className="input" type="date" value={form.dateJoined} onChange={e => setForm(v => ({ ...v, dateJoined: e.target.value }))} />
                  </div>
                  <div className="input" style={{ display: 'flex', alignItems: 'center' }}>
                    <span className="muted">Auto-assign:</span>&nbsp;
                    <span>{suggestedPastor?.username || 'No pastor available'}</span>
                  </div>
                </div>
                <div className="two-col">
                  <input className="input" placeholder="Emergency contact name" value={form.emergencyContactName} onChange={e => setForm(v => ({ ...v, emergencyContactName: e.target.value }))} />
                  <input className="input" placeholder="Emergency contact phone" value={form.emergencyContactPhone} onChange={e => setForm(v => ({ ...v, emergencyContactPhone: e.target.value }))} />
                </div>
                <div className="two-col">
                  <div className="input" style={{ display: 'flex', alignItems: 'center' }}>
                    <span className="muted">Initial follow-up:</span>&nbsp; pending
                  </div>
                  <textarea className="input" placeholder="Notes (optional)" value={form.notes} onChange={e => setForm(v => ({ ...v, notes: e.target.value }))} />
                </div>
                <div className="toolbar">
                  <button className="button" type="submit">Save Member</button>
                  <button className="button secondary" type="button" onClick={() => setForm({
                    firstName: "", lastName: "", gender: "", phone: "", altPhone: "", email: "",
                    birthday: new Date().toISOString().slice(0,10), address: "", city: "", area: "", landmark: "",
                    maritalStatus: "", spouseName: "", childrenCount: "", occupation: "", employer: "",
                    ministryId: "", dateJoined: new Date().toISOString().slice(0,10), baptized: false,
                    baptismLocation: "", nextBaptismDate: "",
                    emergencyContactName: "", emergencyContactPhone: "", assignedPastorId: "",
                    followUpStatus: "none", notes: "",
                  })}>Clear</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
