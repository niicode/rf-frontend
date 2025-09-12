"use client";
import Card from "@/components/Card";
import Sidebar from "@/components/Sidebar";
import { useEffect, useMemo, useState } from "react";
import { getSummary, listTransactions, type Transaction } from "@/lib/api";
import { api } from "@/lib/api";
import BarCompare from "@/components/BarCompare";

export default function Dashboard() {
  const [summary, setSummary] = useState<{ members: number; thisMonthGiving: number; upcomingBirthdays: number } | null>(null);
  const [txns, setTxns] = useState<Transaction[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [attTrend, setAttTrend] = useState<Array<{ date: string; count: number }>>([]);
  const [finSeries, setFinSeries] = useState<Array<{ month: string; giving: number; expenses: number }>>([]);

  useEffect(() => {
    (async () => {
      try {
        const [s, t, a, f] = await Promise.all([
          getSummary(),
          listTransactions(),
          api<Array<{ date: string; count: number }>>("/metrics/attendance-trend"),
          api<Array<{ month: string; giving: number; expenses: number }>>("/metrics/finance-monthly"),
        ]);
        setSummary(s);
        setTxns(t.slice(0, 5));
        setAttTrend(a.map(d => ({ date: String(d.date), count: d.count })));
        setFinSeries(f);
      } catch (e: any) {
        setError("Backend not reachable yet. Start the Go server.");
      }
    })();
  }, []);

  const attSvg = useMemo(() => renderLineChart(attTrend, 280, 60), [attTrend]);
  // bar chart now uses React component with tooltips and labels

  return (
    <div className="layout">
      <Sidebar />
      <div className="content">
        <div className="header">
          <div>
            <h1>Dashboard</h1>
            <div className="muted" style={{ fontSize: 13 }}>Overview of members and giving</div>
          </div>
        </div>

        {error ? <div style={{ marginTop: 12 }} className="muted">{error}</div> : null}

        <div className="grid">
          <div style={{ gridColumn: "span 4" }}>
            <Card title="Total Members" metric={summary?.members ?? "--"} />
          </div>
          <div style={{ gridColumn: "span 4" }}>
            <Card title="This Month Giving" metric={`GHS ${summary?.thisMonthGiving?.toLocaleString() ?? "--"}`} />
          </div>
          <div style={{ gridColumn: "span 4" }}>
            <Card title="Upcoming Birthdays (30d)" metric={summary?.upcomingBirthdays ?? "--"} />
          </div>
        </div>

        <div className="grid">
          <div style={{ gridColumn: "span 12" }}>
              <div className="card">
                <h3>Recent Transactions</h3>
              <div className="scroll-y"><div className="table-responsive"><table className="table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Memo</th>
                  </tr>
                </thead>
                <tbody>
                  {txns.map(t => (
                    <tr key={t.id}>
                      <td>{new Date(t.date).toLocaleDateString()}</td>
                      <td><span className={`chip ${t.type}`}>{t.type}</span></td>
                      <td>GHS {t.amount.toLocaleString()}</td>
                      <td>{t.memo || "—"}</td>
                    </tr>
                  ))}
                  {txns.length === 0 && (
                    <tr><td colSpan={4} className="muted">No data yet.</td></tr>
                  )}
                </tbody>
              </table></div></div>
              </div>
            </div>
          </div>

        <div className="grid">
          <div style={{ gridColumn: "span 6" }}>
            <div className="card">
              <h3>Attendance Trend</h3>
              <div dangerouslySetInnerHTML={{ __html: attSvg }} />
            </div>
          </div>
          <div style={{ gridColumn: "span 6" }}>
            <div className="card">
              <h3>Giving vs Expenses (6 months)</h3>
              <BarCompare data={finSeries} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function renderLineChart(items: Array<{ date: string; count: number }>, w: number, h: number) {
  if (!items || items.length === 0) return `<div class='muted'>No data</div>`;
  const max = Math.max(...items.map(d => d.count), 1);
  const pts = items.map((d, i) => {
    const x = (i / Math.max(1, items.length - 1)) * (w - 20) + 10;
    const y = h - 10 - (d.count / max) * (h - 20);
    return `${x},${y}`;
  }).join(' ');
  return `<svg width='100%' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'>
    <polyline fill='none' stroke='var(--primary)' stroke-width='2' points='${pts}' />
  </svg>`;
}

// bar chart moved to component
