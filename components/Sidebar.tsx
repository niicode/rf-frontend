"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users as UsersIcon,
  Layers,
  UserRound,
  Shield,
  CalendarDays,
  ClipboardList,
  Lightbulb,
  Calendar as CalendarIcon,
  AlarmClock,
  Cake,
  CreditCard,
  FileText,
  Receipt,
  Flame,
  Wrench,
  LogOut,
  MessageCircle,
  BookOpen,
  Archive as ArchiveIcon,
} from "lucide-react";

export const navLinks: Array<{ href: string; label: string; Icon: any; roles?: string[] }> = [
  { href: "/", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/devotions", label: "Devotions", Icon: BookOpen, roles: ["superadmin","admin","pastor","staff"] },
  { href: "/archives", label: "Archives", Icon: ArchiveIcon, roles: ["superadmin","admin"] },
  { href: "/members", label: "Members", Icon: UsersIcon, roles: ["superadmin","admin","staff","pastor","finance"] },
  { href: "/ministries", label: "Ministries", Icon: Layers, roles: ["superadmin","admin"] },
  { href: "/pastors", label: "Pastors", Icon: UserRound, roles: ["superadmin","admin"] },
  { href: "/users", label: "Users", Icon: Shield, roles: ["superadmin"] },
  { href: "/attendance", label: "Attendance", Icon: CalendarDays, roles: ["superadmin","admin","pastor","staff"] },
  { href: "/visits", label: "Visits", Icon: ClipboardList, roles: ["superadmin","admin","pastor"] },
  { href: "/suggestions", label: "Suggestions", Icon: Lightbulb, roles: ["superadmin","admin"] },
  { href: "/calendar", label: "Calendar", Icon: CalendarIcon, roles: ["superadmin","admin"] },
  { href: "/followup/overdue", label: "Overdue Follow-up", Icon: AlarmClock, roles: ["superadmin","admin","pastor","staff"] },
  { href: "/birthdays", label: "Birthdays", Icon: Cake },
  { href: "/finances", label: "Finances", Icon: CreditCard, roles: ["superadmin","admin","finance"] },
  { href: "/finances/requests", label: "Fund Requests", Icon: FileText, roles: ["superadmin","admin","finance"] },
  { href: "/finances/expenses", label: "Expenses", Icon: Receipt, roles: ["superadmin","admin","finance"] },
  { href: "/announcements", label: "Announcements", Icon: MessageCircle, roles: ["superadmin","admin"] },
  { href: "/tools", label: "Dev Tools", Icon: Wrench, roles: ["superadmin"] },
  { href: "/messages", label: "Messages", Icon: MessageCircle, roles: ["superadmin","admin"] },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="sidebar">
      {/* role from localStorage */}
      <RoleAwareNav />
      <div className="brand">
        <Flame size={22} />
        <div>
          Redemption Fire<br />
          <span className="muted" style={{ fontWeight: 400 }}>Admin Portal</span>
        </div>
      </div>
      <div className="toolbar" style={{ marginTop: 10 }}>
        <ThemeToggle />
      </div>
      <nav className="nav">
        <NavItems pathname={pathname} />
      </nav>
      <div className="toolbar" style={{ marginTop: 'auto' }}>
        <button className="button secondary" style={{ width: "100%" }} onClick={() => { try { localStorage.removeItem("rf_token"); localStorage.removeItem("rf_user"); } catch {} window.location.href = "/login"; }}>
          <LogOut size={16} />
          <span style={{ marginLeft: 6 }}>Logout</span>
        </button>
      </div>
    </aside>
  );
}

function RoleAwareNav() {
  // placeholder div for context; no UI
  return null;
}

function NavItems({ pathname }: { pathname: string }) {
  const [role, setRole] = useState<string | null>(null);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("rf_user");
      if (raw) { const u = JSON.parse(raw) as { role?: string }; setRole(u.role || null); }
    } catch {}
  }, []);
  return <>
    {navLinks.filter(l => !l.roles || (role ? l.roles.includes(role) : false)).map(({ href, label, Icon }) => (
      <Link key={href} href={href} className={pathname === href ? "active" : undefined}>
        <Icon size={18} />
        <span>{label}</span>
      </Link>
    ))}
  </>;
}
