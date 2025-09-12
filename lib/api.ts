export type Member = {
  id: number;
  code?: string;
  firstName: string;
  lastName: string;
  gender?: string | null;
  phone?: string | null;
  altPhone?: string | null;
  email?: string | null;
  birthday?: string | null; // ISO date (YYYY-MM-DD)
  address?: string | null;
  city?: string | null;
  area?: string | null;
  landmark?: string | null;
  maritalStatus?: string | null;
  spouseName?: string | null;
  childrenCount?: number | null;
  occupation?: string | null;
  employer?: string | null;
  active?: boolean;
  lastSeen?: string | null; // ISO
  ministryId?: number | null;
  ministry?: Ministry | null;
  dateJoined?: string | null;
  baptized?: boolean;
  baptismLocation?: string | null;
  nextBaptismDate?: string | null;
  emergencyContactName?: string | null;
  emergencyContactPhone?: string | null;
  assignedPastorId?: number | null;
  assignedPastor?: UserLite | null;
  followUpStatus?: string;
  notes?: string | null;
};

export type Transaction = {
  id: number;
  date: string; // ISO
  type: "tithe" | "offering" | "other";
  amount: number;
  memo?: string;
  memberId?: number;
};

export type Ministry = { id: number; name: string; headMemberId?: number | null; headMember?: Member | null };
export type UserLite = { id: number; username: string; role: string; email?: string | null; phone?: string | null };

function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("rf_token");
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "";

// Simple in-memory GET cache with TTL to avoid re-fetching on every navigation
type CacheEntry = { ts: number; data: any };
const GET_CACHE = new Map<string, CacheEntry>();
const INFLIGHT = new Map<string, Promise<any>>();

function cacheKey(path: string, token?: string) {
  // Include token in the key so per-user data doesn't leak across sessions
  const tok = token || getToken() || "";
  return `${API_BASE}/api${path}|${tok}`;
}

function cacheGet<T>(key: string, ttlMs: number): T | null {
  const hit = GET_CACHE.get(key);
  if (!hit) return null;
  if (Date.now() - hit.ts > ttlMs) { GET_CACHE.delete(key); return null; }
  return hit.data as T;
}

function cacheSet<T>(key: string, data: T) {
  GET_CACHE.set(key, { ts: Date.now(), data });
}

export function invalidateApiCache(paths: string[]) {
  if (paths.length === 0) return;
  const keys = [...GET_CACHE.keys()];
  for (const k of keys) {
    for (const p of paths) { if (k.includes(`/api${p}`) || k.includes(p)) { GET_CACHE.delete(k); break; } }
  }
}

async function apiCached<T>(path: string, ttlMs: number, init?: RequestInit): Promise<T> {
  const tok = getToken();
  const key = cacheKey(path, tok || undefined);
  const cached = cacheGet<T>(key, ttlMs);
  if (cached) return cached;
  if (INFLIGHT.has(key)) return INFLIGHT.get(key)!;
  const p = (async () => {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (tok) headers["Authorization"] = `Bearer ${tok}`;
    const url = `${API_BASE}/api${path}`;
    const res = await fetch(url, { headers, ...init });
    if (res.status === 401) { if (typeof window !== "undefined") window.location.href = "/login"; throw new Error("Unauthorized"); }
    if (!res.ok) throw new Error(await res.text());
    const data = await res.json();
    cacheSet(key, data);
    INFLIGHT.delete(key);
    return data as T;
  })();
  INFLIGHT.set(key, p);
  try { return await p; } finally { INFLIGHT.delete(key); }
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const tok = getToken();
  if (tok) headers["Authorization"] = `Bearer ${tok}`;
  const url = `${API_BASE}/api${path}`;
  const res = await fetch(url, {
    headers,
    ...init,
  });
  if (res.status === 401) {
    if (typeof window !== "undefined") window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  if (!res.ok) throw new Error(await res.text());
  // Gracefully handle empty responses (e.g., 204 No Content)
  if (res.status === 204) return undefined as unknown as T;
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) {
    try { return (await res.json()) as T; } catch { return undefined as unknown as T; }
  }
  // Fallback: return text as any
  try { return (await res.text()) as unknown as T; } catch { return undefined as unknown as T; }
}

export async function getSummary() {
  return api<{ members: number; thisMonthGiving: number; upcomingBirthdays: number }>("/summary");
}

export async function listMembers() {
  return api<Member[]>("/members");
}

export async function listMembersFiltered(filters: { ministryId?: number; pastorId?: number; followUpStatus?: string; absentDays?: number }) {
  const sp = new URLSearchParams();
  if (filters.ministryId) sp.set("ministryId", String(filters.ministryId));
  if (filters.pastorId) sp.set("pastorId", String(filters.pastorId));
  if (filters.followUpStatus) sp.set("followUpStatus", filters.followUpStatus);
  if (filters.absentDays) sp.set("absentDays", String(filters.absentDays));
  const qs = sp.toString();
  return api<Member[]>(`/members${qs ? `?${qs}` : ""}`);
}

export async function createMember(m: Partial<Member>) {
  return api<Member>("/members", { method: "POST", body: JSON.stringify(m) });
}

export async function listTransactions() {
  return api<Transaction[]>("/transactions");
}

export async function createTransaction(t: Partial<Transaction>) {
  return api<Transaction>("/transactions", { method: "POST", body: JSON.stringify(t) });
}

// Ministries
export async function listMinistries() { return api<Ministry[]>("/ministries"); }
export async function createMinistry(m: { name: string }) { return api<Ministry>("/ministries", { method: "POST", body: JSON.stringify(m) }); }
export async function updateMinistry(id: number, m: Partial<Ministry>) { return api<Ministry>(`/ministries/${id}`, { method: "PUT", body: JSON.stringify(m) }); }
export async function deleteMinistry(id: number) { const res = await fetch(`${API_BASE}/api/ministries/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${localStorage.getItem("rf_token")}` } }); if (!res.ok) throw new Error(await res.text()); }
export async function getSuggestedPastor() {
  const res = await api<{ pastor: UserLite | null }>("/pastors/auto-suggest");
  return res.pastor;
}

// Auth
export async function login(username: string, password: string) {
  const res = await fetch(`${API_BASE}/api/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  if (typeof window !== "undefined") {
    localStorage.setItem("rf_token", data.token);
    try { localStorage.setItem("rf_user", JSON.stringify({ username: data.username, role: data.role })); } catch {}
  }
  return data as { token: string; mustChangePassword: boolean; role: string; username: string };
}

export async function changePassword(oldPassword: string, newPassword: string) {
  const res = await fetch(`${API_BASE}/api/auth/change-password`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }, body: JSON.stringify({ oldPassword, newPassword }) });
  if (!res.ok) throw new Error(await res.text());
}

export async function listUsers(params?: { role?: string }) {
  const q = params?.role ? `?role=${encodeURIComponent(params.role)}` : "";
  return api<UserLite[]>(`/users${q}`);
}
export async function updateUser(id: number, data: Partial<UserLite>) {
  return api<UserLite>(`/users/${id}`, { method: "PUT", body: JSON.stringify(data) });
}
export async function deleteUser(id: number) {
  const tok = (typeof window !== 'undefined') ? localStorage.getItem('rf_token') : null;
  const res = await fetch(`${API_BASE}/api/users/${id}`, { method: 'DELETE', headers: tok ? { Authorization: `Bearer ${tok}` } : undefined });
  if (!res.ok) throw new Error(await res.text());
}

// Attendance & Absentees
export async function recordAttendance(args: { date: string; service: string; presentMemberIds: number[] }) {
  return api<{ saved: number }>(`/attendance/record`, { method: "POST", body: JSON.stringify(args) });
}
export async function listAbsentees(days?: number) {
  const q = days ? `?days=${days}` : "";
  return api<Member[]>(`/absentees${q}`);
}

// Visits
export type Visit = { id: number; weekStart: string; pastorId: number; memberId: number; status: string; notes?: string; pastor?: UserLite; member?: Member };
export async function generateVisits(weekStart?: string) {
  const q = weekStart ? `?weekStart=${encodeURIComponent(weekStart)}` : "";
  return api<{ created: number; weekStart: string }>(`/visits/generate${q}`, { method: "POST" });
}
export async function listVisits(params?: { weekStart?: string; pastorId?: number }) {
  const sp = new URLSearchParams();
  if (params?.weekStart) sp.set("weekStart", params.weekStart);
  if (params?.pastorId) sp.set("pastorId", String(params.pastorId));
  const qs = sp.toString();
  return api<Visit[]>(`/visits${qs ? `?${qs}` : ""}`);
}
export async function updateVisit(id: number, payload: Partial<Visit>) {
  return api<Visit>(`/visits/${id}`, { method: "PUT", body: JSON.stringify(payload) });
}

// Suggestions
export type Suggestion = { kind: string; message: string; data?: any };
export async function listSuggestions() { return api<Suggestion[]>(`/suggestions`); }

// Theme & Events
export async function getTheme(year?: number) { return api<{ id?: number; year: number; title: string }>(`/theme${year ? `?year=${year}` : ""}`); }
export async function setTheme(payload: { year?: number; title: string }) { return api(`/theme`, { method: "POST", body: JSON.stringify(payload) }); }
export type CalEvent = { id: number; title: string; date: string; ministryId?: number | null };
// listEvents is defined below with caching
export async function createEvent(payload: { title: string; date: string; ministryId?: number }) { return api<CalEvent>(`/events`, { method: "POST", body: JSON.stringify(payload) }); }

// Youth Plan
export async function generateYouthPlan(payload: { year?: number; month: number; focus: string; budget: number; apply?: boolean }) {
  return api<{ events: Array<{ title: string; date: string; ministryId?: number | null }> }>(`/plan/youth/generate`, { method: "POST", body: JSON.stringify(payload) });
}

// Finance balances
export async function getFinanceBalance() { return api<{ givingTotal: number; expenseTotal: number; bankBalance: number; approvedReservations: number; availableBalance: number }>(`/finance/balance`); }

// Projects
export type Project = { id: number; name: string; budget: number; startDate?: string | null; endDate?: string | null; spent?: number };
export async function listProjects() { return api<Project[]>(`/projects`); }
export async function createProject(p: { name: string; budget: number; startDate?: string; endDate?: string }) { return api<Project>(`/projects`, { method: "POST", body: JSON.stringify(p) }); }

// Knowledge
export async function getCalendarKnowledge() { return api<{ key: string; jsonValue: string }>(`/calendar/knowledge`); }
export async function setCalendarKnowledge(jsonValue: string) { return api(`/calendar/knowledge`, { method: "POST", body: JSON.stringify({ key: "calendar_knowledge", jsonValue }) }); }

// Announcements
export type Announcement = { id: number; title: string; message: string; publishAt?: string | null; expireAt?: string | null; createdAt?: string; updatedAt?: string };
// listAnnouncements is defined below with caching

// Archives
export type ArchiveItem = { id: number; type: string; title: string; date: string; description?: string | null; memberId?: number | null; secondaryMemberId?: number | null; otherPersonName?: string | null };
export async function listArchives(params?: { type?: string }) {
  const q = params?.type ? `?type=${encodeURIComponent(params.type)}` : "";
  return api<ArchiveItem[]>(`/archives${q}`);
}
export async function createArchive(payload: { type: string; title: string; date: string; description?: string | null; memberId?: number | null; secondaryMemberId?: number | null; otherPersonName?: string | null }) {
  return api<ArchiveItem>(`/archives`, { method: "POST", body: JSON.stringify(payload) });
}
export async function updateArchive(id: number, payload: Partial<ArchiveItem>) {
  return api<ArchiveItem>(`/archives/${id}`, { method: "PUT", body: JSON.stringify(payload) });
}
export async function deleteArchive(id: number) {
  const res = await fetch(`${API_BASE}/api/archives/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${getToken()}` || "" } });
  if (!res.ok) throw new Error(await res.text());
}

// Member Portal APIs
// Member Portal APIs (cached to reduce refetching between navigations)
export async function portalMe() { return apiCached<{ user: { id: number; username: string; role: string; email?: string | null; phone?: string | null }; member?: Member | null }>(`/portal/me`, 5 * 60_000); }
export async function portalGetProfile() { return apiCached<Member>(`/portal/profile`, 5 * 60_000); }
export async function portalUpdateProfile(payload: Partial<Member>) {
  const out = await api<Member>(`/portal/profile`, { method: "PUT", body: JSON.stringify(payload) });
  // Invalidate cached profile + me so subsequent views reflect changes
  invalidateApiCache(["/portal/profile", "/portal/me"]);
  return out;
}
export async function portalListTithes() { return apiCached<Transaction[]>(`/portal/tithes`, 2 * 60_000); }
export async function listAnnouncements(activeOnly = true) {
  const q = activeOnly ? `?active=1` : `?active=0`;
  return apiCached<Announcement[]>(`/announcements${q}`, 5 * 60_000);
}
export async function listEvents(params?: { from?: string; to?: string; ministryId?: number }) {
  const sp = new URLSearchParams();
  if (params?.from) sp.set("from", params.from);
  if (params?.to) sp.set("to", params.to);
  if (params?.ministryId) sp.set("ministryId", String(params?.ministryId));
  const qs = sp.toString();
  return apiCached<CalEvent[]>(`/events${qs ? `?${qs}` : ""}`, 5 * 60_000);
}
// portalListTithes is defined above with caching

// Admin Announcements
export async function createAnnouncement(payload: { title: string; message: string; publishAt?: string; expireAt?: string }) { return api<Announcement>(`/announcements`, { method: "POST", body: JSON.stringify(payload) }); }
export async function updateAnnouncement(id: number, payload: Partial<Announcement>) { return api<Announcement>(`/announcements/${id}`, { method: "PUT", body: JSON.stringify(payload) }); }
export async function deleteAnnouncement(id: number) { const res = await fetch(`${API_BASE}/api/announcements/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${getToken()}` || "" } }); if (!res.ok) throw new Error(await res.text()); }

// Devotions (member feed)
export type DevotionPost = { id: number; content: string; createdAt: string; authorId: number; authorName: string; likes: number; comments: number; likedByMe: boolean };
export type DevotionComment = { id: number; postId: number; userId: number; authorName: string; content: string; createdAt: string; likes: number; likedByMe: boolean };
export async function portalCreateDevotion(content: string, parentId?: number) { return api(`/portal/devotions`, { method: "POST", body: JSON.stringify(parentId ? { content, parentId } : { content }) }); }
export async function portalListDevotions(params?: { limit?: number; beforeId?: number; parentId?: number }) {
  const sp = new URLSearchParams();
  if (params?.limit) sp.set("limit", String(params.limit));
  if (params?.beforeId) sp.set("beforeId", String(params.beforeId));
  if (params?.parentId) sp.set("parentId", String(params.parentId));
  const qs = sp.toString();
  return apiCached<DevotionPost[]>(`/portal/devotions${qs ? `?${qs}` : ""}`, 60_000);
}
export async function portalLikeDevotion(id: number) { return api(`/portal/devotions/${id}/like`, { method: "POST" }); }
export async function portalUnlikeDevotion(id: number) { return api(`/portal/devotions/${id}/like`, { method: "DELETE" }); }
export async function portalAddComment(id: number, content: string) { return api<DevotionComment>(`/portal/devotions/${id}/comments`, { method: "POST", body: JSON.stringify({ content }) }); }
export async function portalListComments(id: number) { return apiCached<DevotionComment[]>(`/portal/devotions/${id}/comments`, 60_000); }
export async function portalDeleteDevotion(id: number) { return api(`/portal/devotions/${id}`, { method: "DELETE" }); }
export async function portalLikeComment(id: number) { return api(`/portal/devotion-comments/${id}/like`, { method: "POST" }); }
export async function portalUnlikeComment(id: number) { return api(`/portal/devotion-comments/${id}/like`, { method: "DELETE" }); }
