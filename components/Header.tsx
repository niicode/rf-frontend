export default function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="header">
      <div>
        <h1>{title}</h1>
        {subtitle ? <div className="muted" style={{ fontSize: 13 }}>{subtitle}</div> : null}
      </div>
      <div className="toolbar">
        <input placeholder="Search..." className="input" />
      </div>
    </div>
  );
}

