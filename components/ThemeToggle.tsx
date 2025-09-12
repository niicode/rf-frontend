"use client";
import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle({ iconOnly = false }: { iconOnly?: boolean }) {
  const [theme, setTheme] = useState<string>("dark");
  useEffect(() => {
    try { const t = localStorage.getItem("rf_theme") || "dark"; setTheme(t); } catch {}
  }, []);
  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try { localStorage.setItem("rf_theme", next); } catch {}
    document.documentElement.setAttribute("data-theme", next);
  };
  if (iconOnly) {
    return (
      <button className="button secondary icon" onClick={toggle} aria-label="Toggle theme" title="Toggle theme">
        {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
      </button>
    );
  }
  return (
    <button className="button secondary" onClick={toggle} title="Toggle theme">
      {theme === "dark" ? (<><Sun size={16} /> <span style={{ marginLeft: 6 }}>Light mode</span></>) : (<><Moon size={16} /> <span style={{ marginLeft: 6 }}>Dark mode</span></>)}
    </button>
  );
}
