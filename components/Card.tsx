import { ReactNode } from "react";

export default function Card({ title, metric, children }: { title: string; metric?: string | ReactNode; children?: ReactNode }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      {metric ? <div className="metric">{metric}</div> : null}
      {children}
    </div>
  );
}

