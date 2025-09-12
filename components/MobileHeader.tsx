"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navLinks } from "./Sidebar";
import { memberLinks } from "./MemberSidebar";
import ThemeToggle from "./ThemeToggle";
import { Flame, Menu, X, LogOut } from "lucide-react";
import { useEffect, useState } from "react";

export default function MobileHeader() {
  const [open, setOpen] = useState(false);
  const [authed, setAuthed] = useState<boolean>(() => {
    try { return !!localStorage.getItem("rf_token"); } catch { return false; }
  });
  const [role, setRole] = useState<string | null>(() => {
    try {
      const raw = localStorage.getItem("rf_user");
      if (raw) { const u = JSON.parse(raw) as { role?: string }; return (u.role || "").toLowerCase(); }
    } catch {}
    return null;
  });
  const pathname = usePathname();
  useEffect(() => {
    try {
      setAuthed(!!localStorage.getItem("rf_token"));
      const raw = localStorage.getItem("rf_user");
      if (raw) { const u = JSON.parse(raw) as { role?: string }; setRole((u.role || "").toLowerCase()); }
    } catch {}
  }, []);
  const logout = () => { try { localStorage.removeItem("rf_token"); localStorage.removeItem("rf_user"); } catch {} window.location.href = "/login"; };

  const isMember = role === "member";
  const links = isMember
    ? memberLinks
    : navLinks.filter(l => !l.roles || (role ? l.roles.includes(role) : false));
  const portalLabel = isMember ? "Member Portal" : "Admin Portal";

  if (!authed) return null;

  return (
    <div className="mobile-header" data-portal={isMember ? "member" : "admin"}>
      <button className="button secondary" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={18} /></button>
      <div className="brand" style={{ gap: 8 }}>
        <Flame size={18} /> <span>Redemption Fire</span>
      </div>
      <ThemeToggle />

      {open && (
        <div className="drawer" role="dialog" aria-modal="true">
          <div className="backdrop" onClick={() => setOpen(false)} />
          <div className="drawer-panel">
            <div className="toolbar" style={{ justifyContent: 'space-between' }}>
              <div className="brand" style={{ gap: 8 }}><Flame size={18} /><span>{portalLabel}</span></div>
              <button className="button secondary" onClick={() => setOpen(false)} aria-label="Close menu"><X size={16} /></button>
            </div>
            <nav className="nav" style={{ marginTop: 10 }}>
              {links.map(({ href, label }) => (
                <Link key={href} href={href} className={pathname === href ? "active" : undefined} onClick={() => setOpen(false)}>
                  <span>{label}</span>
                </Link>
              ))}
            </nav>
            {/* Admin/staff logout at bottom of drawer (sidebar analog) */}
            {!isMember && (
              <div className="toolbar" style={{ marginTop: 10 }}>
                <button className="button secondary" style={{ width: '100%' }} onClick={logout}>
                  <LogOut size={16} />
                  <span style={{ marginLeft: 6 }}>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
