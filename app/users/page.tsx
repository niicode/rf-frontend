"use client";
import Sidebar from "@/components/Sidebar";
import { listUsers, deleteUser, updateUser, type UserLite as ApiUser } from "@/lib/api";
import ConfirmModal from "@/components/ConfirmModal";
import { useEffect, useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "";
type UserLite = ApiUser;

export default function UsersPage() {
  const [users, setUsers] = useState<UserLite[]>([]);
  const [form, setForm] = useState({ username: "", email: "", phone: "", role: "pastor" });
  const [editing, setEditing] = useState<UserLite | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [temp, setTemp] = useState<string | null>(null);

  const load = async () => {
    try { setUsers(await listUsers()); } catch { setError("Please login as superadmin."); }
  };
  useEffect(() => { load(); }, []);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{ id: number; username: string } | null>(null);

  const create = async (e: React.FormEvent) => {
    e.preventDefault(); setError(null); setOk(null);
    try {
        const res = await fetch(`${API_BASE}/api/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("rf_token")}` },
        body: JSON.stringify({ username: form.username, email: form.email, phone: form.phone, role: form.role }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setTemp(data.temporaryPassword);
      setOk("User created. Temporary password generated below.");
      setForm({ username: "", email: "", phone: "", role: "pastor" });
      load();
    } catch (e: any) { setError(e?.message || "Create failed (need superadmin role)"); }
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault(); if (!editing) return;
    try {
      await updateUser(editing.id, { email: form.email || undefined, phone: form.phone || undefined, role: form.role || undefined });
      setEditing(null); setForm({ username: "", email: "", phone: "", role: "pastor" }); setOk("User updated"); load();
    } catch (e: any) { setError(e?.message || "Update failed"); }
  };

  return (
    <div className="layout">
      <Sidebar />
      <div className="content">
        <div className="header"><div><h1>Users</h1><div className="muted" style={{ fontSize: 13 }}>Create accounts for staff and pastors</div></div></div>
        <div className="muted" style={{ marginTop: 6, marginBottom: 6, fontSize: 13 }}>Note: Members are managed in the Members section. Member accounts are hidden here.</div>
        {error ? <div style={{ marginTop: 12 }} className="muted">{error}</div> : null}
        {ok ? <div style={{ marginTop: 12, color: "#86efac" }}>{ok}</div> : null}

        <div className="grid">
          <div style={{ gridColumn: "span 7" }}>
            <div className="card">
              <h3>All Users</h3>
              <div className="scroll-y"><div className="table-responsive"><table className="table">
                <thead><tr><th>Username</th><th>Role</th><th>Phone</th><th>Email</th><th>Actions</th></tr></thead>
                <tbody>
                  {users.filter(u => u.role !== 'member').map(u => (
                    <tr key={u.id}>
                      <td>{u.username}</td>
                      <td>{u.role}</td>
                      <td>{u.phone || '—'}</td>
                      <td>{u.email || '—'}</td>
                      <td className="toolbar">
                        <button className="button secondary" onClick={() => { setEditing(u); setForm({ username: u.username, email: u.email || "", phone: u.phone || "", role: u.role }); setTemp(null); setOk(null); }}>Edit</button>
                        <button className="button secondary" onClick={() => { setPendingDelete({ id: u.id, username: u.username }); setConfirmOpen(true); }}>Delete</button>
                      </td>
                    </tr>
                  ))}
                  {users.filter(u => u.role !== 'member').length === 0 && <tr><td colSpan={5} className="muted">No users.</td></tr>}
                </tbody>
              </table></div></div>
            </div>
          </div>
          <div style={{ gridColumn: "span 5" }}>
            <div className="card">
              <h3>{editing ? 'Edit User' : 'Create User'}</h3>
              <form onSubmit={editing ? saveEdit : create} className="stack">
                <div className="two-col">
                  <input className="input" placeholder="Username" value={form.username} onChange={e => setForm(v => ({ ...v, username: e.target.value }))} required disabled={!!editing} />
                  <input className="input" placeholder="Email (optional)" type="email" value={form.email} onChange={e => setForm(v => ({ ...v, email: e.target.value }))} />
                </div>
                <input className="input" placeholder="Phone (for SMS) e.g., 024XXXXXXX" value={form.phone} onChange={e => setForm(v => ({ ...v, phone: e.target.value }))} />
                <select className="input" value={form.role} onChange={e => setForm(v => ({ ...v, role: e.target.value }))}>
                  <option value="pastor">Pastor</option>
                  <option value="admin">Admin</option>
                  <option value="finance">Finance</option>
                  <option value="staff">Staff</option>
                  <option value="superadmin">Superadmin</option>
                </select>
                <div className="toolbar">
                  <button className="button" type="submit">{editing ? 'Save' : 'Create'}</button>
                  <button className="button secondary" type="button" onClick={() => { setEditing(null); setForm({ username: "", email: "", phone: "", role: "pastor" }); setTemp(null); setOk(null); }}>Clear</button>
                </div>
              </form>
              {temp && !editing && (
                <div style={{ marginTop: 10 }}>
                  <div className="muted" style={{ marginBottom: 6 }}>Temporary password (share securely):</div>
                  <input className="input" value={temp} readOnly onFocus={e => e.currentTarget.select()} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <ConfirmModal
      open={confirmOpen}
      title="Delete User"
      message={`Delete user ${pendingDelete?.username || ''}?`}
      confirmText="Delete"
      cancelText="Cancel"
      onCancel={() => { setConfirmOpen(false); setPendingDelete(null); }}
      onConfirm={async () => { if (pendingDelete) { try { await deleteUser(pendingDelete.id); await load(); } catch (e:any) { setError(e?.message || 'Delete failed'); } } setConfirmOpen(false); setPendingDelete(null); }}
    />
    </div>
  );
}
