"use client";
import Sidebar from "@/components/Sidebar";
import { api } from "@/lib/api";
import { useEffect, useState } from "react";

type Upcoming = { id: string; name: string; birthday: string; date: string; turns: number };

export default function BirthdaysPage() {
  const [items, setItems] = useState<Upcoming[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await api<Upcoming[]>("/birthdays/upcoming");
        setItems(data);
        setError(null);
      } catch (e) {
        setError("Backend not reachable yet. Start the Go server.");
      }
    })();
  }, []);

  return (
    <div className="layout">
      <Sidebar />
      <div className="content">
        <div className="header"><div><h1>Birthdays</h1><div className="muted" style={{ fontSize: 13 }}>Upcoming birthdays in the next 30 days</div></div></div>

        {error ? <div style={{ marginTop: 12 }} className="muted">{error}</div> : null}

        <div className="card" style={{ marginTop: 14 }}>
          <div className="scroll-y"><div className="table-responsive"><table className="table">
            <thead><tr><th>Name</th><th>Birthday</th><th>Date</th><th>Turns</th></tr></thead>
            <tbody>
              {items.map(i => (
                <tr key={i.id}>
                  <td>{i.name}</td>
                  <td>{i.birthday}</td>
                  <td>{new Date(i.date).toLocaleDateString()}</td>
                  <td>{i.turns}</td>
                </tr>
              ))}
              {items.length === 0 && <tr><td colSpan={4} className="muted">No upcoming birthdays.</td></tr>}
            </tbody>
          </table></div></div>
        </div>
      </div>
    </div>
  );
}
