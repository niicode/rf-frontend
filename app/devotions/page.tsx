"use client";
import Sidebar from "@/components/Sidebar";
import { useEffect, useMemo, useState } from "react";
import { portalListDevotions, portalDeleteDevotion, portalMe, type DevotionPost } from "@/lib/api";
import ConfirmModal from "@/components/ConfirmModal";
import { Trash2, RefreshCcw, Search, CalendarClock } from "lucide-react";

export default function AdminDevotionsPage() {
  const [posts, setPosts] = useState<DevotionPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [from, setFrom] = useState(""), [to, setTo] = useState("");
  const [beforeId, setBeforeId] = useState<number | null>(null);
  const [role, setRole] = useState<string>("");

  useEffect(() => {
    (async () => { try { const me = await portalMe(); const r = (me.user.role||"").toLowerCase(); setRole(r); if (r === 'member') { window.location.href = '/member'; } } catch {} })();
  }, []);

  const load = async (opts?: { append?: boolean }) => {
    setLoading(true); setError(null);
    try {
      const list = await portalListDevotions({ limit: 100, beforeId: beforeId || undefined });
      setPosts(prev => opts?.append ? [...prev, ...list] : list);
    } catch (e:any) { setError(e?.message || "Failed to load posts"); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); /* initial load */ }, []);

  const filtered = useMemo(() => {
    let out = posts;
    if (from || to) {
      const fromTs = from ? new Date(from).setHours(0,0,0,0) : -Infinity;
      const toTs = to ? new Date(to).setHours(23,59,59,999) : Infinity;
      out = out.filter(p => { const ts = new Date(p.createdAt).getTime(); return ts >= fromTs && ts <= toTs; });
    }
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      out = out.filter(p => (p.authorName||'').toLowerCase().includes(q) || (p.content||'').toLowerCase().includes(q));
    }
    return out;
  }, [posts, from, to, query]);

  const loadMore = async () => {
    if (!posts.length) return;
    setBeforeId(posts[posts.length-1].id);
    await load({ append: true });
  };

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

  return (
    <div className="layout">
      <Sidebar />
      <div className="content">
        <div className="header">
          <div>
            <h1>Devotions</h1>
            <div className="muted" style={{ fontSize: 13 }}>Moderate devotions: filter, search, delete</div>
          </div>
          <div className="toolbar" style={{ gap: 8, flexWrap: 'wrap' }}>
            <span className="muted" title="Filter by date range"><CalendarClock size={16} /></span>
            <input className="input" type="date" value={from} onChange={e => setFrom(e.target.value)} />
            <input className="input" type="date" value={to} onChange={e => setTo(e.target.value)} />
            <span className="muted" title="Search"><Search size={16} /></span>
            <input className="input" placeholder="Search author or text" value={query} onChange={e => setQuery(e.target.value)} />
            <button className="button secondary" onClick={() => { setFrom(""); setTo(""); setQuery(""); }}>Reset</button>
            <button className="button" onClick={() => { setBeforeId(null); load(); }}><RefreshCcw size={16} /></button>
          </div>
        </div>

        {error && <div className="muted" style={{ marginTop: 10 }}>{error}</div>}

        <div className="grid" style={{ marginTop: 12 }}>
          <div style={{ gridColumn: 'span 12' }}>
            <div className="card">
              <div className="table-responsive"><table className="table">
                <thead>
                  <tr>
                    <th style={{ width: 160 }}>Date</th>
                    <th style={{ width: 220 }}>Author</th>
                    <th>Content</th>
                    <th style={{ width: 120 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && <tr><td colSpan={4} className="muted">Loading...</td></tr>}
                  {!loading && filtered.length === 0 && <tr><td colSpan={4} className="muted">No posts found.</td></tr>}
                  {filtered.map(p => (
                    <tr key={p.id}>
                      <td>{new Date(p.createdAt).toLocaleString()}</td>
                      <td>{p.authorName || 'Member'}</td>
                      <td>{p.content.length > 140 ? p.content.slice(0,140)+"…" : p.content}</td>
                      <td>
                        <button className="button secondary" onClick={() => { setPendingDeleteId(p.id); setConfirmOpen(true); }}>
                          <Trash2 size={14} /> <span style={{ marginLeft: 6 }}>Delete</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table></div>
              {posts.length > 0 && (
                <div className="toolbar" style={{ justifyContent: 'flex-end', marginTop: 10 }}>
                  <button className="button secondary" onClick={loadMore}>Load More</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <ConfirmModal
        open={confirmOpen}
        title="Delete Post"
        message="Are you sure you want to delete this post? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        onCancel={() => { setConfirmOpen(false); setPendingDeleteId(null); }}
        onConfirm={async () => { if (pendingDeleteId) { try { await portalDeleteDevotion(pendingDeleteId); setPosts(prev => prev.filter(x => x.id !== pendingDeleteId)); } catch {} } setConfirmOpen(false); setPendingDeleteId(null); }}
      />
    </div>
  );
}
