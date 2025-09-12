"use client";
import Sidebar from "@/components/Sidebar";
import { createMinistry, deleteMinistry, listMembers, listMinistries, updateMinistry, type Member, type Ministry } from "@/lib/api";
import ConfirmModal from "@/components/ConfirmModal";
import { useEffect, useMemo, useState } from "react";

export default function MinistriesPage() {
  const [items, setItems] = useState<Ministry[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [name, setName] = useState("");
  const [headQuery, setHeadQuery] = useState("");
  const [headId, setHeadId] = useState<string>("");
  const [editing, setEditing] = useState<Ministry | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [assigning, setAssigning] = useState<Record<number, string>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

  const load = async () => {
    try { setItems(await listMinistries()); setError(null); } catch { setError("Please login and ensure backend is running."); }
    try { setMembers(await listMembers()); } catch {}
  };
  useEffect(() => { load(); }, []);

  const headOptions = useMemo(() => {
    const q = headQuery.trim().toLowerCase();
    const list = q ? members.filter(m => `${m.firstName} ${m.lastName}`.toLowerCase().includes(q)) : members;
    return list.slice(0, 8);
  }, [members, headQuery]);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createMinistry({ name, headMemberId: headId ? Number(headId) : undefined } as any);
      setName(""); setHeadQuery(""); setHeadId("");
      load();
    } catch { setError("Create failed"); }
  };

  const onSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault(); if (!editing) return;
    try {
      // Send 0 to explicitly clear head (backend interprets 0 as NULL)
      const payload: any = { name: name || undefined };
      if (headId === "") payload.headMemberId = 0; else payload.headMemberId = Number(headId);
      await updateMinistry(editing.id, payload);
      setEditing(null); setName(""); setHeadQuery(""); setHeadId("");
      load();
    } catch { setError("Update failed"); }
  };

  return (
    <div className="layout">
      <Sidebar />
      <div className="content">
        <div className="header"><div><h1>Ministries</h1><div className="muted" style={{ fontSize: 13 }}>Departments and groups</div></div></div>
        {error ? <div style={{ marginTop: 12 }} className="muted">{error}</div> : null}
        <div className="grid">
          <div style={{ gridColumn: "span 7" }}>
            <div className="card">
              <h3>All Ministries</h3>
              <div className="scroll-y"><div className="table-responsive"><table className="table"><thead><tr><th>Name</th><th>Head</th><th>Actions</th></tr></thead><tbody>
                {items.map(m => (
                  <tr key={m.id}>
                    <td>{m.name}</td>
                    <td>{m.headMember ? `${m.headMember.firstName} ${m.headMember.lastName}` : "—"}</td>
                    <td className="toolbar">
                      <button className="button secondary" onClick={() => { setEditing(m); setName(m.name); setHeadId(m.headMemberId ? String(m.headMemberId) : ""); setHeadQuery(m.headMember ? `${m.headMember.firstName} ${m.headMember.lastName}` : ""); }}>Edit</button>
                      <button className="button secondary" onClick={() => { setPendingDeleteId(m.id); setConfirmOpen(true); }}>Delete</button>
                      <select className="input" value={assigning[m.id] || ""} onChange={e => setAssigning(s => ({ ...s, [m.id]: e.target.value }))}>
                        <option value="">Assign head…</option>
                        {members.map(mem => (
                          <option key={mem.id} value={mem.id}>{`${mem.firstName} ${mem.lastName}`}</option>
                        ))}
                      </select>
                      <button className="button" onClick={async () => {
                        const val = assigning[m.id];
                        if (!val) { alert('Select a member first'); return; }
                        try { await updateMinistry(m.id, { headMemberId: Number(val) }); await load(); } catch { alert('Assign failed'); }
                      }}>Save Head</button>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && <tr><td colSpan={3} className="muted">No ministries yet.</td></tr>}
              </tbody></table></div></div>
            </div>
          </div>
          <div style={{ gridColumn: "span 5" }}>
            <div className="card">
              <h3>{editing ? "Edit Ministry" : "Create Ministry"}</h3>
              <form onSubmit={editing ? onSaveEdit : onCreate} className="stack">
                <input className="input" placeholder="Name" value={name} onChange={e => setName(e.target.value)} required />
                <div className="stack">
                  <input className="input" placeholder="Head (type to search members)" value={headQuery} onChange={e => setHeadQuery(e.target.value)} />
                  {headOptions.length > 0 && (
                    <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 8, background: 'var(--panel)' }}>
                      {headOptions.map(m => (
                        <div key={m.id} className="muted" style={{ padding: '4px 6px', cursor: 'pointer' }} onClick={() => { setHeadId(String(m.id)); setHeadQuery(`${m.firstName} ${m.lastName}`); }}>
                          {m.firstName} {m.lastName} — {m.phone || '—'}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="toolbar">
                  <button className="button" type="submit">{editing ? "Save" : "Create"}</button>
                  {editing && <button className="button secondary" type="button" onClick={() => { setEditing(null); setName(""); setHeadQuery(""); setHeadId(""); }}>Cancel</button>}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
      <ConfirmModal
        open={confirmOpen}
        title="Delete Ministry"
        message="Are you sure you want to delete this ministry? This cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        onCancel={() => { setConfirmOpen(false); setPendingDeleteId(null); }}
        onConfirm={async () => { if (pendingDeleteId) { try { await deleteMinistry(pendingDeleteId); await load(); } catch { setError("Delete failed"); } } setConfirmOpen(false); setPendingDeleteId(null); }}
      />
    </div>
  );
}
