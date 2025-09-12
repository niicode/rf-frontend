"use client";
import { useEffect, useState } from "react";
import { portalCreateDevotion, portalListDevotions, portalLikeDevotion, portalUnlikeDevotion, portalAddComment, portalListComments, portalDeleteDevotion, portalLikeComment, portalUnlikeComment, portalMe, invalidateApiCache, type DevotionPost, type DevotionComment } from "@/lib/api";
import { ThumbsUp, MessageCircle, Send, Trash2, PlusSquare } from "lucide-react";
import ConfirmModal from "@/components/ConfirmModal";

export default function MemberFeedPage() {
  const [content, setContent] = useState("");
  const [posts, setPosts] = useState<DevotionPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [commenting, setCommenting] = useState<Record<number, string>>({});
  const [openComments, setOpenComments] = useState<Record<number, DevotionComment[]>>({});
  const [likeBusy, setLikeBusy] = useState<Record<number, boolean>>({});
  const [commentLikeBusy, setCommentLikeBusy] = useState<Record<number, boolean>>({});
  const [repliesOpen, setRepliesOpen] = useState<Record<number, boolean>>({});
  const [replies, setReplies] = useState<Record<number, DevotionPost[]>>({});
  const [replyText, setReplyText] = useState<Record<number, string>>({});
  const [tick, setTick] = useState(0);
  const [meId, setMeId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true); setErr(null);
    try { 
      const list = await portalListDevotions({ limit: 25 }); 
      setPosts(list); 
    }
    catch (e) { 
      setErr("Unable to load feed"); 
    }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); (async () => { try { const me = await portalMe(); setMeId(me.user.id); } catch {} })(); }, []);
  useEffect(() => { const t = setInterval(() => setTick(v => v+1), 60_000); return () => clearInterval(t); }, []);
  // keep render light; avoid noisy logs

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); const v = content.trim(); if (!v) return;
    setPosting(true); setErr(null);
    try {
      await portalCreateDevotion(v);
      invalidateApiCache(["/portal/devotions"]);
      setContent("");
      await load();
    } catch { setErr("Post failed"); }
    finally { setPosting(false); }
  };

  const toggleLike = async (postId: number, currentlyLiked: boolean) => {
    if (likeBusy[postId]) return;
    const willLike = !currentlyLiked;
    // Optimistic UI update
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, likedByMe: willLike, likes: Math.max(0, (p.likes || 0) + (willLike ? 1 : -1)) } : p));
    setLikeBusy(s => ({ ...s, [postId]: true }));
    try {
      if (willLike) await portalLikeDevotion(postId); else await portalUnlikeDevotion(postId);
      invalidateApiCache(["/portal/devotions"]);
    } catch {
      // Revert on failure
      setPosts(prev => prev.map(p => p.id === postId ? { ...p, likedByMe: currentlyLiked, likes: Math.max(0, (p.likes || 0) + (willLike ? -1 : 1)) } : p));
    } finally {
      setLikeBusy(s => { const { [postId]:_, ...rest } = s; return rest; });
    }
  };

  const toggleComments = async (postId: number) => {
    // If comments are already open, close them
    if (openComments[postId]) {
      setOpenComments(s => {
        const { [postId]: _, ...rest } = s;
        return rest;
      });
      return;
    }
    
    // Otherwise, load and show comments
    try { 
      const cms = await portalListComments(postId); 
      setOpenComments(s => ({ ...s, [postId]: cms })); 
    }
    catch {}
  };

  const addComment = async (postId: number) => {
    const v = (commenting[postId] || "").trim(); if (!v) return;
    try {
      await portalAddComment(postId, v);
      invalidateApiCache([`/portal/devotions/${postId}/comments`]);
      setCommenting(s => ({ ...s, [postId]: "" }));
      // Refresh comments after adding a new one
      try { 
        const cms = await portalListComments(postId); 
        setOpenComments(s => ({ ...s, [postId]: cms })); 
      } catch {}
      setPosts(ps => ps.map(p => p.id === postId ? { ...p, comments: (p.comments||0)+1 } : p));
    } catch {}
  };

  const toggleReplies = async (postId: number) => {
    // If replies are already open, close them
    if (repliesOpen[postId]) {
      setRepliesOpen(s => {
        const { [postId]: _, ...rest } = s;
        return rest;
      });
      setReplies(s => {
        const { [postId]: _, ...rest } = s;
        return rest;
      });
      return;
    }
    
    // Otherwise, load and show replies
    try {
      const list = await portalListDevotions({ parentId: postId, limit: 20 });
      const dedup = (list || []).filter(r => r.id !== postId);
      setReplies(s => ({ ...s, [postId]: dedup }));
      setRepliesOpen(s => ({ ...s, [postId]: true }));
    }
    catch {}
  };

  const addReply = async (postId: number) => {
    const v = (replyText[postId] || "").trim(); if (!v) return;
    try {
      await portalCreateDevotion(v, postId);
      invalidateApiCache([`/portal/devotions`, `/portal/devotions?parentId=${postId}`]);
      setReplyText(s => ({ ...s, [postId]: "" }));
      // Refresh replies after adding a new one
      try {
        const list = await portalListDevotions({ parentId: postId, limit: 20 });
        const dedup = (list || []).filter(r => r.id !== postId);
        setReplies(s => ({ ...s, [postId]: dedup }));
      } catch {}
    } catch {}
  };

  // toggleReplies defined above

  function formatRel(iso: string) {
    const d = new Date(iso);
    const diff = Math.max(0, Date.now() - d.getTime());
    const sec = Math.floor(diff/1000);
    if (sec < 45) return "Just now";
    const min = Math.floor(sec/60); if (min < 60) return `${min} min ago`;
    const hr = Math.floor(min/60); if (hr < 24) return `${hr} hr ago`;
    const dd = String(d.getDate()).padStart(2,'0');
    const mm = String(d.getMonth()+1).padStart(2,'0');
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }

  const role = (() => { try { const raw = localStorage.getItem("rf_user"); return raw ? (JSON.parse(raw)?.role || "").toLowerCase() : ""; } catch { return ""; } })();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

  return (
    <div>
      <div className="header"><div><h1>Devotions</h1><div className="muted" style={{ fontSize: 13 }}>Share and be blessed</div></div></div>

      <div className="card" style={{ marginTop: 12 }}>
        <form onSubmit={submit} className="stack">
          <div className="input-container">
            <textarea 
              className="input" 
              rows={3} 
              placeholder="Share today's devotion..." 
              value={content} 
              onChange={e => setContent(e.target.value)}
              maxLength={2000}
            />
            <button 
              className="input-button" 
              type="submit" 
              disabled={!content.trim() || posting}
            >
              {posting ? 'Posting...' : 'Post'}
            </button>
          </div>
          <div className="toolbar" style={{ justifyContent: 'space-between', marginTop: 8 }}>
            <span className="muted" style={{ fontSize: 12 }}>{content.length}/2000</span>
            {err && <div className="muted" style={{ fontSize: 12, color: '#ef4444' }}>{err}</div>}
          </div>
        </form>
      </div>

      <div className="stack" style={{ marginTop: 12 }}>
        {loading && <div className="muted">Loading...</div>}
        {!loading && posts.length === 0 && <div className="muted">No posts yet.</div>}
        {posts.map(p => (
          <div key={p.id} className="card">
            <div className="post-header" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="avatar" aria-hidden>{(p.authorName||'M').charAt(0).toUpperCase()}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{p.authorName}</div>
                <div className="muted" style={{ fontSize: 13 }}>{formatRel(p.createdAt)}</div>
              </div>
            </div>
            <div className="post-content" style={{ marginTop: 12, whiteSpace: 'pre-wrap', lineHeight: 1.6, fontSize: 15 }}>{p.content}</div>
            <div className="toolbar" style={{ marginTop: 12, gap: 12, flexWrap: 'wrap', justifyContent: 'flex-start' }}>
              <button
                type="button"
                className={`interaction-btn like-btn${p.likedByMe ? ' liked' : ''}${likeBusy[p.id] ? ' loading' : ''}`}
                aria-label="Like"
                title="Like"
                onClick={() => toggleLike(p.id, p.likedByMe)}
                disabled={!!likeBusy[p.id]}
              >
                <ThumbsUp size={18} />
                <span className="count">{p.likes || 0}</span>
              </button>
              <button 
                type="button" 
                className={`interaction-btn comment-btn${openComments[p.id] ? ' active' : ''}`}
                aria-label="Comments" 
                title="Comments" 
                onClick={() => toggleComments(p.id)}
              >
                <MessageCircle size={18} />
                <span className="count">{p.comments || 0}</span>
              </button>
              {(role && role !== 'member') || (meId && meId === p.authorId) ? (
                <button 
                  type="button" 
                  className="interaction-btn delete-btn" 
                  aria-label="Delete post" 
                  onClick={() => { setPendingDeleteId(p.id); setConfirmOpen(true); }}
                >
                  <Trash2 size={18} />
                </button>
              ) : null}
              <button 
                type="button" 
                className={`interaction-btn thread-btn${repliesOpen[p.id] ? ' active' : ''}`}
                aria-label="View thread" 
                title="View thread" 
                onClick={() => toggleReplies(p.id)}
              >
                <PlusSquare size={18} />
              </button>
            </div>
            {repliesOpen[p.id] && (
              <div style={{ marginTop: 10, paddingLeft: 10, borderLeft: '2px solid var(--border)' }}>
                {(replies[p.id] || []).map(r => (
                  <div key={r.id} style={{ marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="avatar sm" aria-hidden>{(r.authorName||'M').charAt(0).toUpperCase()}</div>
                      <div style={{ fontWeight: 600 }}>{r.authorName || 'Member'}</div>
                      <div className="muted" style={{ fontSize: 12, marginLeft: 'auto' }}>{formatRel(r.createdAt as any)}</div>
                    </div>
                    <div style={{ marginTop: 4, whiteSpace: 'pre-wrap' }}>{r.content}</div>
                  </div>
                ))}
                <div className="input-container" style={{ marginTop: 6 }}>
                  <input 
                    className="input" 
                    placeholder="Continue thread" 
                    value={replyText[p.id] || ""} 
                    onChange={e => setReplyText(s => ({ ...s, [p.id]: e.target.value }))}
                    maxLength={2000}
                  />
                  <button 
                    className="input-button" 
                    type="button" 
                    onClick={() => addReply(p.id)}
                  >
                    Reply
                  </button>
                </div>
              </div>
            )}
            {openComments[p.id] && (
              <div style={{ marginTop: 10 }}>
                <div className="stack">
                  {openComments[p.id].map(c => (
                    <div key={c.id} className="comment-card" style={{ border: '1px solid var(--border)', borderRadius: 12, padding: 12, background: 'var(--panel)', marginBottom: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="avatar sm" aria-hidden>{(c.authorName||'M').charAt(0).toUpperCase()}</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: 14 }}>{c.authorName || 'Member'}</div>
                          <div className="muted" style={{ fontSize: 12 }}>{formatRel(c.createdAt)}</div>
                        </div>
                        <div style={{ marginLeft: 'auto' }}>
                          <button 
                            className={`interaction-btn comment-like-btn${c.likedByMe ? ' liked' : ''}${commentLikeBusy[c.id] ? ' loading' : ''}`} 
                            onClick={async () => {
                              if (commentLikeBusy[c.id]) return;
                              setCommentLikeBusy(s => ({ ...s, [c.id]: true }));
                              try {
                                const willLike = !c.likedByMe;
                                if (willLike) { await portalLikeComment(c.id); }
                                else { await portalUnlikeComment(c.id); }
                                // Safely update state with new array copy
                                setOpenComments(prev => {
                                  const arr = (prev[p.id] || []).map(cm => cm.id === c.id ? { ...cm, likedByMe: willLike, likes: Math.max(0, (cm.likes || 0) + (willLike ? 1 : -1)) } : cm);
                                  return { ...prev, [p.id]: arr };
                                });
                                // Invalidate cache so reopen shows fresh counts
                                invalidateApiCache([`/portal/devotions/${p.id}/comments`]);
                              } catch {}
                              finally { setCommentLikeBusy(s => { const { [c.id]:_, ...rest } = s; return rest; }); }
                            }} 
                            aria-label="Like comment" 
                            disabled={!!commentLikeBusy[c.id]}
                          >
                            <ThumbsUp size={16} />
                            <span className="count">{c.likes || 0}</span>
                          </button>
                        </div>
                      </div>
                      <div className="comment-content" style={{ whiteSpace: 'pre-wrap', marginTop: 8, fontSize: 14, lineHeight: 1.5 }}>{c.content}</div>
                    </div>
                  ))}
                </div>
                <div className="input-container" style={{ marginTop: 8 }}>
                  <input 
                    className="input" 
                    placeholder="Write a comment" 
                    value={commenting[p.id] || ""} 
                    onChange={e => setCommenting(s => ({ ...s, [p.id]: e.target.value }))}
                    maxLength={2000}
                  />
                  <button 
                    className="input-button" 
                    type="button" 
                    onClick={() => addComment(p.id)}
                    aria-label="Send comment"
                  >
                    <Send size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      <ConfirmModal
      open={confirmOpen}
      title="Delete Post"
      message="Are you sure you want to delete this post? This cannot be undone."
      confirmText="Delete"
      cancelText="Cancel"
      onCancel={() => { setConfirmOpen(false); setPendingDeleteId(null); }}
      onConfirm={async () => { if (pendingDeleteId) { try { await portalDeleteDevotion(pendingDeleteId); setPosts(prev => prev.filter(x => x.id !== pendingDeleteId)); } catch {} } setConfirmOpen(false); setPendingDeleteId(null); }}
    />
    </div>
  );
}
