"use client";
import { useMemo, useRef, useState } from "react";

type Item = { month: string; giving: number; expenses: number };

export default function BarCompare({ data, width = 560, height = 140 }: { data: Item[]; width?: number; height?: number }) {
  const [tip, setTip] = useState<{ x: number; y: number; html: string } | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const { max, bars, labels } = useMemo(() => {
    const m = Math.max(1, ...data.flatMap(d => [d.giving, d.expenses]));
    const padX = 10; const innerW = width - padX * 2;
    const barGroupW = innerW / Math.max(1, data.length);
    const bars = data.map((d, i) => {
      const gx = padX + i * barGroupW;
      const gH = Math.round((d.giving / m) * (height - 30));
      const eH = Math.round((d.expenses / m) * (height - 30));
      return { gx, gH, eH };
    });
    const labels = data.map(d => abbrevMonth(d.month));
    return { max: m, bars, labels };
  }, [data, width, height]);

  const ticks = useMemo(() => {
    const t = [0, Math.round(max / 2), max];
    return t;
  }, [max]);

  const onEnter = (e: React.MouseEvent, d: Item) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    setTip({ x: e.clientX - rect.left + 8, y: e.clientY - rect.top - 8, html: tipHtml(d) });
  };
  const onMove = (e: React.MouseEvent) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    setTip(t => t ? { ...t, x: e.clientX - rect.left + 8, y: e.clientY - rect.top - 8 } : null);
  };
  const onLeave = () => setTip(null);

  return (
    <div ref={wrapRef} style={{ position: "relative", width: "100%" }} onMouseMove={onMove}>
      <svg width="100%" viewBox={`0 0 ${width} ${height + 22}`} preserveAspectRatio="none">
        {/* grid lines */}
        {ticks.map((t, i) => {
          const y = height - 10 - (t / max) * (height - 30);
          return <g key={i}><line x1={0} y1={y} x2={width} y2={y} stroke="var(--border)" strokeWidth="1" /><text x={2} y={y - 2} fill="var(--muted)" fontSize="10">{fmtGHS(t)}</text></g>;
        })}
        {/* bars and month labels */}
        {data.map((d, i) => {
          const { gx, gH, eH } = bars[i];
          const barW = (width - 20) / Math.max(1, data.length);
          const w = Math.max(6, (barW / 2) - 8);
          const x1 = gx + 8;
          const x2 = gx + (barW / 2) + 2;
          const y1 = height - 10 - gH;
          const y2 = height - 10 - eH;
          const monthLabelX = gx + barW / 2;
          const monthLabelY = height + 12;
          return (
            <g key={i} onMouseEnter={(e) => onEnter(e, d)} onMouseLeave={onLeave}>
              <rect x={x1} y={y1} width={w} height={gH} fill="var(--accent)" rx={3} />
              <rect x={x2} y={y2} width={w} height={eH} fill="var(--warn)" rx={3} />
              <text x={monthLabelX} y={monthLabelY} textAnchor="middle" fill="var(--muted)" fontSize="10">{labels[i]}</text>
            </g>
          );
        })}
      </svg>
      {tip && (
        <div style={{ position: "absolute", left: tip.x, top: tip.y, background: "var(--panel)", border: "1px solid var(--border)", color: "var(--text)", padding: "6px 8px", borderRadius: 8, fontSize: 12, pointerEvents: "none", whiteSpace: "nowrap", boxShadow: "0 4px 12px rgba(0,0,0,0.2)" }} dangerouslySetInnerHTML={{ __html: tip.html }} />
      )}
    </div>
  );
}

function abbrevMonth(ym: string) {
  // ym: YYYY-MM
  const [y, m] = ym.split("-");
  const d = new Date(Number(y), Number(m) - 1, 1);
  return d.toLocaleString(undefined, { month: "short" });
}

function fmtGHS(n: number) {
  return `GHS ${Math.round(n).toLocaleString()}`;
}

function tipHtml(d: Item) {
  const date = ymToFull(d.month);
  const net = d.giving - d.expenses;
  return `<div><strong>${date}</strong></div>
  <div>Giving: <b>${fmtGHS(d.giving)}</b></div>
  <div>Expenses: <b>${fmtGHS(d.expenses)}</b></div>
  <div>Net: <b style=\"color:${net>=0?"#22c55e":"#ef4444"}\">${fmtGHS(net)}</b></div>`;
}

function ymToFull(ym: string) {
  const [y, m] = ym.split("-");
  const d = new Date(Number(y), Number(m) - 1, 1);
  return d.toLocaleString(undefined, { month: "long", year: "numeric" });
}

