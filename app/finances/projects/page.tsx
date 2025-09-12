"use client";
import Sidebar from "@/components/Sidebar";
import { createProject, listProjects, type Project } from "@/lib/api";
import { useEffect, useState } from "react";

export default function ProjectsPage() {
  const [items, setItems] = useState<Project[]>([]);
  const [form, setForm] = useState({ name: "", budget: "", startDate: new Date().toISOString().slice(0,10), endDate: "" });
  const [error, setError] = useState<string | null>(null);

  const load = async () => { try { setItems(await listProjects()); } catch { setError("Please login"); } };
  useEffect(() => { load(); }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault(); setError(null);
    try {
      await createProject({ name: form.name, budget: Number(form.budget || 0), startDate: form.startDate || undefined, endDate: form.endDate || undefined });
      setForm({ name: "", budget: "", startDate: new Date().toISOString().slice(0,10), endDate: "" });
      load();
    } catch { setError("Create failed (need finance/admin)"); }
  };

  return (
    <div className="layout">
      <Sidebar />
      <div className="content">
        <div className="header"><div><h1>Projects</h1><div className="muted" style={{ fontSize: 13 }}>Budgets and spending</div></div></div>
        {error ? <div style={{ marginTop: 12 }} className="muted">{error}</div> : null}
        <div className="grid">
          <div style={{ gridColumn: 'span 7' }}>
            <div className="card">
              <h3>All Projects</h3>
              <div className="scroll-y"><div className="table-responsive"><table className="table"><thead><tr><th>Name</th><th>Budget</th><th>Spent</th><th>Remaining</th></tr></thead><tbody>
                {items.map(p => {
                  const spent = (p as any).spent || 0; const rem = (p.budget || 0) - spent;
                  return (<tr key={p.id}><td>{p.name}</td><td>GHS {p.budget?.toLocaleString()}</td><td>GHS {spent.toLocaleString()}</td><td>GHS {rem.toLocaleString()}</td></tr>);
                })}
                {items.length === 0 && <tr><td colSpan={4} className="muted">No projects yet.</td></tr>}
              </tbody></table></div></div>
            </div>
          </div>
          <div style={{ gridColumn: 'span 5' }}>
            <div className="card">
              <h3>Create Project</h3>
              <form onSubmit={create} className="stack">
                <input className="input" placeholder="Name" value={form.name} onChange={e => setForm(v => ({ ...v, name: e.target.value }))} />
                <div className="two-col">
                  <input className="input" placeholder="Budget (GHS)" value={form.budget} onChange={e => setForm(v => ({ ...v, budget: e.target.value }))} />
                  <div />
                </div>
                <div className="two-col">
                  <input className="input" type="date" value={form.startDate} onChange={e => setForm(v => ({ ...v, startDate: e.target.value }))} />
                  <input className="input" type="date" value={form.endDate} onChange={e => setForm(v => ({ ...v, endDate: e.target.value }))} />
                </div>
                <div className="toolbar"><button className="button" type="submit">Create</button></div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
