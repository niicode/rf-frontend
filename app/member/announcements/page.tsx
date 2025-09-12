"use client";
import { useEffect, useState } from "react";
import { listAnnouncements, type Announcement } from "@/lib/api";
import { Bell, Calendar, Clock, Megaphone } from "lucide-react";

export default function MemberAnnouncementsPage() {
  const [items, setItems] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);
  const rel = (iso?: string | null) => {
    if (!iso) return "";
    const d = new Date(iso);
    const now = new Date();
    const diff = Math.max(0, now.getTime() - d.getTime());
    const sec = Math.floor(diff / 1000);
    if (sec < 45) return "Just now";
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min} min ago`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr} hr ago`;
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth()+1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  };
  
  useEffect(() => { 
    listAnnouncements(true)
      .then(setItems)
      .catch(() => {})
      .finally(() => setLoading(false)); 
  }, []);
  useEffect(() => { const t = setInterval(() => setTick(v => v+1), 60_000); return () => clearInterval(t); }, []);

  return (
    <div className="member-page">
      <div className="page-header">
        <div className="header-content">
          <div className="header-icon">
            <Megaphone size={24} />
          </div>
          <div className="header-text">
            <h1>Announcements</h1>
            <p className="header-subtitle">Latest updates from the church</p>
          </div>
        </div>
      </div>

      <div className="announcements-container">
        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading announcements...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Bell size={48} />
            </div>
            <h3>No Announcements</h3>
            <p>There are no announcements at this time. Check back later for updates.</p>
          </div>
        ) : (
          <div className="announcements-grid">
            {items.map(a => {
              const when = a.publishAt || a.createdAt || a.updatedAt || null;
              const isNew = (() => { if (!when) return false; return (Date.now() - new Date(when).getTime()) < 24*60*60*1000; })();
              return (
              <div key={a.id} className="announcement-card-modern">
                <div className="announcement-header">
                  <div className="announcement-icon">
                    <Bell size={20} />
                  </div>
                  {isNew && (
                    <div className="announcement-badge">
                      <span className="new-badge">New</span>
                    </div>
                  )}
                </div>
                <div className="announcement-content">
                  <h3 className="announcement-title">{a.title}</h3>
                  <p className="announcement-message">{a.message}</p>
                </div>
                <div className="announcement-footer">
                  <div className="announcement-meta">
                    <Clock size={14} />
                    <span>{rel(when)}</span>
                  </div>
                </div>
              </div>
            ); })}
          </div>
        )}
      </div>
    </div>
  );
}
