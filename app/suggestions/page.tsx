"use client";
import Sidebar from "@/components/Sidebar";
import { listSuggestions, type Suggestion } from "@/lib/api";
import { useEffect, useState } from "react";

export default function SuggestionsPage() {
  const [items, setItems] = useState<Suggestion[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { (async () => { try { setItems(await listSuggestions()); } catch { setError("Please login and ensure backend is running."); } })(); }, []);

  return (
    <div className="layout">
      <Sidebar />
      <div className="content">
        <div className="header"><div><h1>Suggestions</h1><div className="muted" style={{ fontSize: 13 }}>Insights and recommended actions</div></div></div>
        {error ? <div style={{ marginTop: 12 }} className="muted">{error}</div> : null}

        <div className="grid" style={{ marginTop: 12 }}>
          {items.map((s, i) => (
            <div key={i} style={{ gridColumn: 'span 6' }}>
              <div className="card">
                <h3 style={{ textTransform: 'capitalize' }}>{s.kind}</h3>
                <div>{s.message}</div>
              </div>
            </div>
          ))}
          {items.length === 0 && (
            <div style={{ gridColumn: 'span 12' }}>
              <div className="card"><div className="muted">No suggestions at the moment.</div></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

