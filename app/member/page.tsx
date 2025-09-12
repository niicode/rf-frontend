"use client";
import { useEffect, useMemo, useState } from "react";
import { portalMe, listAnnouncements, listEvents, portalListTithes, portalCreateDevotion, invalidateApiCache, type Announcement, type CalEvent, type Member, type Transaction } from "@/lib/api";
import { Calendar, Bell, Heart, User, CreditCard, ArrowRight, Sparkles, TrendingUp, Users, Clock } from "lucide-react";

export default function MemberDashboard() {
  const [me, setMe] = useState<{ user: { username: string; role: string }; member?: Member | null } | null>(null);
  const [anns, setAnns] = useState<Announcement[]>([]);
  const [events, setEvents] = useState<CalEvent[]>([]);
  const [tithes, setTithes] = useState<Transaction[]>([]);
  const [devContent, setDevContent] = useState("");
  const [devPosting, setDevPosting] = useState(false);
  const [devError, setDevError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const [meRes, annRes, evRes, titheRes] = await Promise.all([
          portalMe(),
          listAnnouncements(true),
          listEvents({ from: new Date().toISOString().slice(0,10), to: new Date(Date.now() + 1000*60*60*24*30).toISOString().slice(0,10) }),
          portalListTithes(),
        ]);
        setMe({ user: { username: meRes.user.username, role: meRes.user.role }, member: (meRes as any).member });
        setAnns(annRes);
        setEvents(evRes);
        setTithes(titheRes);
      } catch {}
    };
    load();
  }, []);
  useEffect(() => { const t = setInterval(() => setTick(v => v+1), 60_000); return () => clearInterval(t); }, []);

  const titheTotal = useMemo(() => tithes.reduce((s, t) => s + (t.amount || 0), 0), [tithes]);

  return (
    <div className="member-dashboard">
      {/* Enhanced Header */}
      <div className="dashboard-header">
        <div className="welcome-section">
          <div className="welcome-content">
            <h1 className="welcome-title">
              Welcome{me?.member ? `, ${me.member.firstName}` : ""}
              <Sparkles className="welcome-icon" size={24} />
            </h1>
            <div className="welcome-subtitle">We're blessed to have you here today</div>
          </div>
          <div className="welcome-avatar">
            <div className="avatar-large">
              {(me?.member?.firstName || 'M').charAt(0).toUpperCase()}
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Hero Section */}
      <div className="hero-card">
        <div className="hero-content">
          <div className="hero-icon">
            <Heart size={32} />
          </div>
          <div className="hero-text">
            <h2 className="hero-title">Have a blessed week!</h2>
            <p className="hero-description">Stay connected with your church family through devotions, events, and announcements.</p>
          </div>
        </div>
        <div className="hero-decoration">
          <div className="floating-icon icon-1">✨</div>
          <div className="floating-icon icon-2">🙏</div>
          <div className="floating-icon icon-3">❤️</div>
        </div>
      </div>

      {/* Enhanced Devotion Sharing */}
      <div className="devotion-card">
        <div className="devotion-header">
          <div className="devotion-icon">
            <Heart size={20} />
          </div>
          <h3 className="devotion-title">Share Your Heart</h3>
        </div>
        <form onSubmit={async (e) => { e.preventDefault(); const v = devContent.trim(); if (!v) return; setDevPosting(true); setDevError(null); try { await portalCreateDevotion(v); invalidateApiCache(["/portal/devotions"]); setDevContent(""); } catch { setDevError("Failed to post. Please try again."); } finally { setDevPosting(false); } }} className="devotion-form">
          <div className="input-container">
            <textarea 
              className="input devotion-input" 
              rows={3} 
              placeholder="What's on your heart today? Share a verse, prayer, or blessing..." 
              value={devContent} 
              onChange={e => setDevContent(e.target.value)}
              maxLength={2000}
            />
            <button 
              className="input-button devotion-button" 
              type="submit" 
              disabled={!devContent.trim() || devPosting}
            >
              {devPosting ? 'Sharing...' : 'Share'}
            </button>
          </div>
          <div className="devotion-footer">
            <div className="char-count">{devContent.length}/2000</div>
            <a className="devotion-link" href="/member/feed">
              View All Devotions <ArrowRight size={14} />
            </a>
          </div>
          {devError && <div className="devotion-error">{devError}</div>}
        </form>
      </div>

      {/* Enhanced Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card tithe-card">
          <div className="stat-icon">
            <CreditCard size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-title">My Tithes</div>
            <div className="stat-value">GH¢ {titheTotal.toFixed(2)}</div>
            <div className="stat-subtitle">Total Recorded</div>
          </div>
          <div className="stat-trend">
            <TrendingUp size={16} />
          </div>
        </div>
        
        <div className="stat-card announcement-card">
          <div className="stat-icon">
            <Bell size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-title">Announcements</div>
            <div className="stat-value">{anns.length}</div>
            <div className="stat-subtitle">Active now</div>
          </div>
          <div className="stat-badge">
            {anns.length > 0 && <div className="notification-dot"></div>}
          </div>
        </div>
        
        <div className="stat-card event-card">
          <div className="stat-icon">
            <Calendar size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-title">Upcoming Events</div>
            <div className="stat-value">{events.length}</div>
            <div className="stat-subtitle">Next 30 days</div>
          </div>
          <div className="stat-indicator">
            <Clock size={16} />
          </div>
        </div>
      </div>

      {/* Enhanced Events and Actions */}
      <div className="content-grid">
        <div className="events-card">
          <div className="card-header">
            <div className="card-icon">
              <Calendar size={20} />
            </div>
            <h3 className="card-title">Upcoming Events</h3>
          </div>
          <div className="events-list">
            {events.length === 0 ? (
              <div className="empty-state">
                <Calendar size={48} className="empty-icon" />
                <p className="empty-text">No upcoming events</p>
                <p className="empty-subtext">Check back later for new events</p>
              </div>
            ) : (
              events.map(e => (
                <div key={e.id} className="event-item">
                  <div className="event-date">
                    <div className="event-day">{new Date(e.date).getDate()}</div>
                    <div className="event-month">{new Date(e.date).toLocaleDateString('en', { month: 'short' })}</div>
                  </div>
                  <div className="event-content">
                    <div className="event-title">{e.title}</div>
                    <div className="event-time">{new Date(e.date).toLocaleDateString()}</div>
                  </div>
                  <div className="event-arrow">
                    <ArrowRight size={16} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        
        <div className="actions-card">
          <div className="card-header">
            <div className="card-icon">
              <Users size={20} />
            </div>
            <h3 className="card-title">Quick Actions</h3>
          </div>
          <div className="actions-list">
            <a className="action-item profile-action" href="/member/profile">
              <div className="action-icon">
                <User size={20} />
              </div>
              <div className="action-content">
                <div className="action-title">Update Profile</div>
                <div className="action-subtitle">Manage your information</div>
              </div>
              <ArrowRight size={16} className="action-arrow" />
            </a>
            
            <a className="action-item payment-action" href="/member/pay">
              <div className="action-icon">
                <CreditCard size={20} />
              </div>
              <div className="action-content">
                <div className="action-title">Give / Pay</div>
                <div className="action-subtitle">Make a contribution</div>
              </div>
              <ArrowRight size={16} className="action-arrow" />
            </a>
            
            <a className="action-item announcement-action" href="/member/announcements">
              <div className="action-icon">
                <Bell size={20} />
              </div>
              <div className="action-content">
                <div className="action-title">Announcements</div>
                <div className="action-subtitle">View all updates</div>
              </div>
              <ArrowRight size={16} className="action-arrow" />
            </a>
          </div>
        </div>
      </div>

      {/* Enhanced Announcements */}
      <div className="announcements-section">
        <div className="announcements-card">
          <div className="card-header">
            <div className="card-icon">
              <Bell size={20} />
            </div>
            <h3 className="card-title">Latest Announcements</h3>
            {anns.length > 0 && (
              <div className="announcement-count">{anns.length}</div>
            )}
          </div>
          
          {anns.length === 0 ? (
            <div className="empty-state">
              <Bell size={48} className="empty-icon" />
              <p className="empty-text">No announcements</p>
              <p className="empty-subtext">Stay tuned for updates from your church</p>
            </div>
          ) : (
            <div className="announcements-list">
              {anns.map(a => {
                const when = a.publishAt || a.createdAt || a.updatedAt || null;
                const rel = (() => {
                  if (!when) return "";
                  const d = new Date(when);
                  const diff = Math.max(0, Date.now() - d.getTime());
                  const sec = Math.floor(diff/1000);
                  if (sec < 45) return "Just now";
                  const min = Math.floor(sec/60); if (min < 60) return `${min} min ago`;
                  const hr = Math.floor(min/60); if (hr < 24) return `${hr} hr ago`;
                  const dd = String(d.getDate()).padStart(2,'0');
                  const mm = String(d.getMonth()+1).padStart(2,'0');
                  const yyyy = d.getFullYear();
                  return `${dd}/${mm}/${yyyy}`;
                })();
                const isNew = when ? (Date.now() - new Date(when).getTime()) < 24*60*60*1000 : false;
                return (
                  <a key={a.id} href="/member/announcements" className="announcement-item announcement-link">
                    <div className="announcement-icon">
                      <Bell size={16} />
                    </div>
                    <div className="announcement-content">
                      <div className="announcement-title">{a.title}</div>
                      <div className="announcement-message">{a.message}</div>
                    </div>
                    <div className="announcement-meta" style={{ display:'flex', alignItems:'center', gap:6 }}>
                      <Clock size={14} className="muted" />
                      <span className="muted" style={{ fontSize: 12 }}>{rel}</span>
                    </div>
                    {/* Removed per-item 'New' tag on dashboard preview */}
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
