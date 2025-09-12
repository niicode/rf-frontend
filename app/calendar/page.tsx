"use client";
import Sidebar from "@/components/Sidebar";
import { createEvent, generateYouthPlan, getTheme, listEvents, listMinistries, setTheme, getCalendarKnowledge, setCalendarKnowledge, type CalEvent, type Ministry } from "@/lib/api";
import { useEffect, useState } from "react";

export default function CalendarPage() {
  const [theme, setThemeState] = useState<{ year: number; title: string }>({ year: new Date().getFullYear(), title: "" });
  const [events, setEvents] = useState<CalEvent[]>([]);
  const [ministries, setMinistries] = useState<Ministry[]>([]);
  const [newEvent, setNewEvent] = useState({ title: "", date: new Date().toISOString().slice(0,10), ministryId: "" });
  const [plan, setPlan] = useState<{ month: number; focus: string; budget: string; preview: Array<{ title: string; date: string }> } | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [knowledge, setKnowledge] = useState<string>(`{
  "scriptures": ["Jer 29:11", "Isa 40:31"],
  "activities": ["Skills Workshop: Media & Sound", "Bible Study Small Groups"],
  "outreachIdeas": ["Neighborhood Evangelism Drive"]
}`);

  const load = async () => {
    try {
      const th = await getTheme();
      setThemeState({ year: th.year, title: th.title || "" });
      setEvents(await listEvents());
      setMinistries(await listMinistries());
      try { const k = await getCalendarKnowledge(); setKnowledge(k.jsonValue || knowledge); } catch {}
    } catch {}
  };
  useEffect(() => { load(); }, []);

  const saveTheme = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null);
    try { await setTheme({ year: theme.year, title: theme.title }); setMsg("Theme saved"); } catch { setMsg("Save failed"); }
  };

  const addEvent = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null);
    try {
      await createEvent({ title: newEvent.title, date: newEvent.date, ministryId: newEvent.ministryId ? Number(newEvent.ministryId) : undefined });
      setNewEvent({ title: "", date: new Date().toISOString().slice(0,10), ministryId: "" });
      setEvents(await listEvents());
    } catch { setMsg("Event create failed"); }
  };

  const genPlan = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null);
    const month = plan?.month || new Date().getMonth() + 1;
    const focus = plan?.focus || "Youth growth & discipleship";
    const budget = Number(plan?.budget || 0);
    try { const p = await generateYouthPlan({ month, focus, budget, year: theme.year, apply: false }); setPlan({ month, focus, budget: String(budget), preview: p.events }); }
    catch { setMsg("Plan generation failed"); }
  };

  const applyPlan = async () => {
    if (!plan) return;
    try { await generateYouthPlan({ month: plan.month, focus: plan.focus, budget: Number(plan.budget || 0), year: theme.year, apply: true }); setMsg("Plan applied to calendar"); setEvents(await listEvents()); }
    catch { setMsg("Apply failed"); }
  };

  return (
    <div className="layout">
      <Sidebar />
      <div className="content">
        <div className="header"><div><h1>Calendar & Theme</h1><div className="muted" style={{ fontSize: 13 }}>Year theme and ministry events</div></div></div>
        {msg && <div style={{ marginTop: 12 }} className="muted">{msg}</div>}

        <div className="grid">
          <div style={{ gridColumn: 'span 5' }}>
            <div className="card">
              <h3>Theme for {theme.year}</h3>
              <form onSubmit={saveTheme} className="stack">
                <div className="two-col">
                  <input className="input" type="number" value={theme.year} onChange={e => setThemeState(v => ({ ...v, year: Number(e.target.value) }))} />
                  <input className="input" placeholder="Theme title" value={theme.title} onChange={e => setThemeState(v => ({ ...v, title: e.target.value }))} />
                </div>
                <div className="toolbar"><button className="button" type="submit">Save Theme</button></div>
              </form>
            </div>
            <div className="card" style={{ marginTop: 12 }}>
              <h3>Add Event</h3>
              <form onSubmit={addEvent} className="stack">
                <input className="input" placeholder="Title" value={newEvent.title} onChange={e => setNewEvent(v => ({ ...v, title: e.target.value }))} />
                <div className="two-col">
                  <input className="input" type="date" value={newEvent.date} onChange={e => setNewEvent(v => ({ ...v, date: e.target.value }))} />
                  <select className="input" value={newEvent.ministryId} onChange={e => setNewEvent(v => ({ ...v, ministryId: e.target.value }))}>
                    <option value="">General</option>
                    {ministries.map(mi => <option key={mi.id} value={mi.id}>{mi.name}</option>)}
                  </select>
                </div>
                <div className="toolbar"><button className="button" type="submit">Add Event</button></div>
              </form>
            </div>
          </div>
          <div style={{ gridColumn: 'span 7' }}>
            <div className="card">
              <h3>Events</h3>
              <div className="scroll-y"><div className="table-responsive"><table className="table"><thead><tr><th>Date</th><th>Title</th><th>Ministry</th></tr></thead><tbody>
                {events.map(e => (<tr key={e.id}><td>{new Date(e.date).toLocaleDateString()}</td><td>{e.title}</td><td>{ministries.find(m => m.id === (e.ministryId as any))?.name || '—'}</td></tr>))}
                {events.length === 0 && <tr><td colSpan={3} className="muted">No events yet.</td></tr>}
              </tbody></table></div></div>
            </div>
            <div className="card" style={{ marginTop: 12 }}>
              <h3>Youth Plan Generator</h3>
              <form onSubmit={genPlan} className="stack">
                <div className="two-col">
                  <input className="input" type="number" min={1} max={12} placeholder="Month (1-12)" value={plan?.month || ''} onChange={e => setPlan(v => ({ ...(v || { month: 1, focus: '', budget: '0', preview: [] }), month: Number(e.target.value) }))} />
                  <input className="input" placeholder="Focus" value={plan?.focus || ''} onChange={e => setPlan(v => ({ ...(v || { month: 1, focus: '', budget: '0', preview: [] }), focus: e.target.value }))} />
                </div>
                <div className="two-col">
                  <input className="input" placeholder="Budget (GHS)" value={plan?.budget || ''} onChange={e => setPlan(v => ({ ...(v || { month: 1, focus: '', budget: '0', preview: [] }), budget: e.target.value }))} />
                  <div />
                </div>
                <div className="toolbar"><button className="button" type="submit">Generate Plan</button></div>
              </form>
              {plan?.preview && plan.preview.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <div className="scroll-y"><div className="table-responsive"><table className="table"><thead><tr><th>Date</th><th>Activity</th></tr></thead><tbody>
                    {plan.preview.map((p, i) => (<tr key={i}><td>{new Date(p.date).toLocaleDateString()}</td><td>{p.title}</td></tr>))}
                  </tbody></table></div></div>
                  <div className="toolbar" style={{ marginTop: 8 }}><button className="button" onClick={applyPlan}>Add To Calendar</button></div>
                </div>
              )}
            </div>
            <div className="card" style={{ marginTop: 12 }}>
              <h3>Knowledge Base (JSON)</h3>
              <div className="stack">
                <textarea className="input" style={{ minHeight: 140 }} value={knowledge} onChange={e => setKnowledge(e.target.value)} />
                <div className="toolbar"><button className="button" onClick={async () => { try { await setCalendarKnowledge(knowledge); setMsg("Knowledge saved"); } catch { setMsg("Save failed"); } }}>Save Knowledge</button></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
