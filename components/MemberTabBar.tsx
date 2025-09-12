"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CreditCard, Megaphone, CalendarDays, Settings as SettingsIcon, BookOpen } from "lucide-react";
import { useMemo } from "react";

export default function MemberTabBar() {
  const pathname = usePathname();
  const authed = useMemo(() => {
    try { return !!localStorage.getItem("rf_token"); } catch { return false; }
  }, []);
  if (!authed) return null;
  // Reorder to place Home in the middle; left tab opens Devotions feed
  const items = [
    { href: "/member/feed", label: "Devotions", Icon: BookOpen },
    { href: "/member/pay", label: "Give", Icon: CreditCard },
    { href: "/member", label: "Home", Icon: LayoutDashboard },
    { href: "/member/calendar", label: "Events", Icon: CalendarDays },
    { href: "/member/settings", label: "Settings", Icon: SettingsIcon },
  ];
  return (
    <div className="tabbar" role="navigation" aria-label="Member quick navigation">
      {items.map(({ href, label, Icon }, idx) => {
        const active = pathname === href;
        return (
          <Link key={href} href={href} className={(active ? "active" : "") + (idx === 2 ? " center" : "") }>
            <Icon size={18} />
            <span>{label}</span>
          </Link>
        );
      })}
    </div>
  );
}
