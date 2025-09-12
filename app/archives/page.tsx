"use client";
import Sidebar from "@/components/Sidebar";
import { useEffect, useState } from "react";
import { listArchives, createArchive, deleteArchive, type ArchiveItem } from "@/lib/api";
import ConfirmModal from "@/components/ConfirmModal";
import { CalendarDays, Plus, Trash2 } from "lucide-react";

export default function ArchivesPage() {
  const [items, setItems] = useState<ArchiveItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ type: "wedding", title: "", date: new Date().toISOString().slice(0,10), description: "" });

  const load = async () => {
    setLoading(true); setError(null);
    try { setItems(await listArchives()); } catch (e:any) { setError(e?.message || "Failed to load archives"); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const saved = await createArchive({ type: form.type, title: form.title, date: form.date, description: form.description || undefined });
      setItems(prev => [saved, ...prev]);
      setForm({ type: form.type, title: "", date: new Date().toISOString().slice(0,10), description: "" });
    } catch (e) { alert("Failed to save archive"); }
  };

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const onDelete = (id: number) => { setPendingDeleteId(id); setConfirmOpen(true); };

  return (
    <div className="layout">
      <Sidebar />
      <div className="content">
        <div className="header">
          <div>
            <h1>Archives</h1>
            <div className="muted" style={{ fontSize: 13 }}>Record weddings, namings, and celebrations</div>
          </div>
        </div>

        <div className="grid" style={{ marginTop: 12 }}>
          <div style={{ gridColumn: 'span 5' }}>
            <div className="card">
              <h3>Create Record</h3>
              <form className="stack" onSubmit={onCreate}>
                <select className="input" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  <option value="wedding">Wedding</option>
                  <option value="naming">Naming</option>
                  <option value="celebration">Celebration</option>
                  <option value="other">Other</option>
                </select>
                <input className="input" placeholder="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
                <div className="toolbar">
                  <CalendarDays size={16} className="muted" />
                  <input className="input" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required />
                </div>
                <textarea className="input" rows={3} placeholder="Description (optional)" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                <button className="button" type="submit"><Plus size={16} /> <span style={{ marginLeft: 6 }}>Save</span></button>
              </form>
            </div>
          </div>
          <div style={{ gridColumn: 'span 7' }}>
            <div className="card">
              <h3>Recent Records</h3>
              <div className="table-responsive"><table className="table">
                <thead>
                  <tr>
                    <th style={{ width: 120 }}>Date</th>
                    <th style={{ width: 140 }}>Type</th>
                    <th>Title</th>
                    <th style={{ width: 120 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && <tr><td colSpan={4} className="muted">Loading…</td></tr>}
                  {!loading && items.length === 0 && <tr><td colSpan={4} className="muted">No archives yet.</td></tr>}
                  {items.map(a => (
                    <tr key={a.id}>
                      <td>{new Date(a.date).toLocaleDateString()}</td>
                      <td style={{ textTransform: 'capitalize' }}>{a.type}</td>
                      <td>{a.title}</td>
                      <td>
                        <button className="button secondary" onClick={() => onDelete(a.id)}><Trash2 size={14} /> <span style={{ marginLeft: 6 }}>Delete</span></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table></div>
            </div>
          </div>
        </div>

        {error && <div className="muted" style={{ marginTop: 10 }}>{error}</div>}
      </div>
      <ConfirmModal
        open={confirmOpen}
        title="Delete Archive Item"
        message="Are you sure you want to delete this record? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        onCancel={() => { setConfirmOpen(false); setPendingDeleteId(null); }}
        onConfirm={async () => { if (pendingDeleteId) { try { await deleteArchive(pendingDeleteId); setItems(prev => prev.filter(i => i.id !== pendingDeleteId)); } catch {} } setConfirmOpen(false); setPendingDeleteId(null); }}
      />
    </div>
  );
}
