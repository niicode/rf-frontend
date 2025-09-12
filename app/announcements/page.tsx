"use client";
import Sidebar from "@/components/Sidebar";
import { listAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement, type Announcement } from "@/lib/api";
import ConfirmModal from "@/components/ConfirmModal";
import { useEffect, useState } from "react";

export default function AnnouncementsAdminPage() {
  const [items, setItems] = useState<Announcement[]>([]);
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [form, setForm] = useState<{ title: string; message: string; publishAt: string; expireAt: string }>({ title: "", message: "", publishAt: "", expireAt: "" });
  const [ok, setOk] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = async () => {
    try { setItems(await listAnnouncements(false)); } catch { setErr("Please login as admin/superadmin."); }
  };
  useEffect(() => { load(); }, []);

  const reset = () => { setEditing(null); setForm({ title: "", message: "", publishAt: "", expireAt: "" }); setOk(null); setErr(null); };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setOk(null); setErr(null);
    try {
      if (editing) {
        await updateAnnouncement(editing.id, { title: form.title, message: form.message, publishAt: form.publishAt || undefined, expireAt: form.expireAt || undefined });
        setOk("Announcement updated");
      } else {
        await createAnnouncement({ title: form.title, message: form.message, publishAt: form.publishAt || undefined, expireAt: form.expireAt || undefined });
        setOk("Announcement created");
      }
      reset();
      load();
    } catch (e) { setErr("Save failed"); }
  };

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const onDelete = (id: number) => { setPendingDeleteId(id); setConfirmOpen(true); };

  return (
    <div className="layout">
      <Sidebar />
      <div className="content">
        <div className="header"><div><h1>Announcements</h1><div className="muted" style={{ fontSize: 13 }}>Create and manage announcements</div></div></div>
        {ok && <div style={{ color: "#86efac", marginBottom: 8 }}>{ok}</div>}
        {err && <div className="muted" style={{ marginBottom: 8 }}>{err}</div>}
        <div className="grid">
          <div style={{ gridColumn: "span 7" }}>
            <div className="card">
              <h3>All Announcements</h3>
              <div className="scroll-y"><div className="table-responsive"><table className="table">
                <thead><tr><th>Title</th><th>Publish</th><th>Expire</th><th>Actions</th></tr></thead>
                <tbody>
                  {items.map(a => (
                    <tr key={a.id}>
                      <td>{a.title}</td>
                      <td>{a.publishAt ? new Date(a.publishAt).toLocaleString() : '—'}</td>
                      <td>{a.expireAt ? new Date(a.expireAt).toLocaleString() : '—'}</td>
                      <td className="toolbar">
                        <button className="button secondary" onClick={() => { setEditing(a); setForm({ title: a.title, message: a.message, publishAt: a.publishAt || "", expireAt: a.expireAt || "" }); setOk(null); setErr(null); }}>Edit</button>
                  <button className="button secondary" onClick={() => onDelete(a.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                  {items.length === 0 && <tr><td colSpan={4} className="muted">No announcements yet.</td></tr>}
                </tbody>
              </table></div></div>
            </div>
          </div>
          <div style={{ gridColumn: "span 5" }}>
            <div className="card">
              <h3>{editing ? 'Edit' : 'Create'} Announcement</h3>
              <form onSubmit={onSubmit} className="stack">
                <input className="input" placeholder="Title" value={form.title} onChange={e => setForm(v => ({ ...v, title: e.target.value }))} required />
                <textarea className="input" placeholder="Message" value={form.message} onChange={e => setForm(v => ({ ...v, message: e.target.value }))} rows={6} required />
                <div className="two-col">
                  <input className="input" placeholder="Publish At (ISO e.g., 2025-01-20T09:00:00Z)" value={form.publishAt} onChange={e => setForm(v => ({ ...v, publishAt: e.target.value }))} />
                  <input className="input" placeholder="Expire At (ISO)" value={form.expireAt} onChange={e => setForm(v => ({ ...v, expireAt: e.target.value }))} />
                </div>
                <div className="toolbar">
                  <button className="button" type="submit">{editing ? 'Save' : 'Create'}</button>
                  <button className="button secondary" type="button" onClick={reset}>Clear</button>
                </div>
              </form>
              <div className="muted" style={{ marginTop: 6, fontSize: 12 }}>Leave times empty to show immediately without expiry.</div>
            </div>
          </div>
        </div>
      </div>
      <ConfirmModal
        open={confirmOpen}
        title="Delete Announcement"
        message="Are you sure you want to delete this announcement?"
        confirmText="Delete"
        cancelText="Cancel"
        onCancel={() => { setConfirmOpen(false); setPendingDeleteId(null); }}
        onConfirm={async () => { if (pendingDeleteId) { try { await deleteAnnouncement(pendingDeleteId); await load(); } catch { setErr("Delete failed"); } } setConfirmOpen(false); setPendingDeleteId(null); }}
      />
    </div>
  );
}
