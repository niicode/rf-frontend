"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";
import { useEffect, useState } from "react";
import { Flame, LayoutDashboard, UserRound, CreditCard, CalendarDays, Megaphone, Settings, BookOpen, Heart, Sparkles, ArrowRight } from "lucide-react";

export const memberLinks: Array<{ href: string; label: string; Icon: any; description?: string; badge?: string }> = [
  { href: "/member", label: "Dashboard", Icon: LayoutDashboard, description: "Overview & insights" },
  { href: "/member/feed", label: "Devotions", Icon: Heart, description: "Share & connect", badge: "New" },
  { href: "/member/profile", label: "My Profile", Icon: UserRound, description: "Personal info" },
  { href: "/member/tithes", label: "My Tithes", Icon: CreditCard, description: "Giving history" },
  { href: "/member/pay", label: "Give / Pay", Icon: CreditCard, description: "Make contribution" },
  { href: "/member/announcements", label: "Announcements", Icon: Megaphone, description: "Latest updates" },
  { href: "/member/calendar", label: "Calendar", Icon: CalendarDays, description: "Events & dates" },
  { href: "/member/settings", label: "Settings", Icon: Settings, description: "Preferences" },
];

export default function MemberSidebar({ onCollapseChange }: { onCollapseChange?: (collapsed: boolean) => void }) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);

  // Determine if user is new and mark current page as visited
  useEffect(() => {
    try {
      setIsNewUser(localStorage.getItem('rf_member_is_new') === '1');
      if (pathname) localStorage.setItem(`rf_member_seen_${pathname}`, '1');
    } catch {}
  }, [pathname]);

  const handleCollapseToggle = () => {
    const newCollapsed = !isCollapsed;
    setIsCollapsed(newCollapsed);
    onCollapseChange?.(newCollapsed);
  };

  return (
    <aside className={`member-sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      {/* Enhanced Brand Section */}
      <div className="sidebar-brand">
        <div className="brand-logo">
          <div className="logo-icon">
            <Flame size={24} />
          </div>
          {!isCollapsed && (
            <div className="brand-text">
              <div className="brand-title">Redemption Fire</div>
              <div className="brand-subtitle">Member Portal</div>
            </div>
          )}
        </div>
      </div>
      {/* Floating collapse/expand control pinned to top-right of the sidebar */}
      <button
        className="collapse-toggle sidebar-toggle-floating"
        onClick={handleCollapseToggle}
        aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        title={isCollapsed ? "Expand" : "Collapse"}
      >
        {/* Show arrow pointing toward the action: left to collapse, right to expand */}
        <ArrowRight size={16} className={!isCollapsed ? 'rotate-180' : ''} />
      </button>

      {/* Theme Toggle Section */}
      <div className="sidebar-theme">
        <ThemeToggle iconOnly={isCollapsed} />
      </div>

      {/* Enhanced Navigation */}
      <nav className="sidebar-nav">
        <div className="nav-section">
          <div className="nav-section-title">Main</div>
          {memberLinks.slice(0, 4).map(({ href, label, Icon, description }) => {
            let showNew = false;
            if (label === 'Devotions') {
              try { showNew = isNewUser && localStorage.getItem('rf_member_seen_/member/feed') !== '1'; } catch { showNew = false; }
            }
            const onVisit = () => {
              try {
                localStorage.setItem(`rf_member_seen_${href}`, '1');
                if (href === '/member/feed') { localStorage.setItem('rf_member_is_new', '0'); setIsNewUser(false); }
              } catch {}
            };
            return (
            <Link key={href} href={href} className={`nav-item ${pathname === href ? 'active' : ''}`} title={label} onClick={onVisit}>
              <div className="nav-item-icon">
                <Icon size={20} />
                {showNew && <div className="nav-badge">New</div>}
              </div>
              {!isCollapsed && (
                <div className="nav-item-content">
                  <div className="nav-item-label">{label}</div>
                  <div className="nav-item-description">{description}</div>
                </div>
              )}
              {pathname === href && !isCollapsed && (
                <div className="nav-item-indicator">
                  <div className="active-indicator"></div>
                </div>
              )}
            </Link>
            );
          })}
        </div>

        <div className="nav-section">
          <div className="nav-section-title">Tools</div>
          {memberLinks.slice(4).map(({ href, label, Icon, description }) => (
            <Link key={href} href={href} className={`nav-item ${pathname === href ? 'active' : ''}`} title={label}>
              <div className="nav-item-icon">
                <Icon size={20} />
              </div>
              {!isCollapsed && (
                <div className="nav-item-content">
                  <div className="nav-item-label">{label}</div>
                  <div className="nav-item-description">{description}</div>
                </div>
              )}
              {pathname === href && !isCollapsed && (
                <div className="nav-item-indicator">
                  <div className="active-indicator"></div>
                </div>
              )}
            </Link>
          ))}
        </div>
      </nav>

      {/* Sidebar Footer */}
      {!isCollapsed && (
        <div className="sidebar-footer">
          <div className="footer-content">
            <div className="footer-icon">
              <Sparkles size={16} />
            </div>
            <div className="footer-text">
              <div className="footer-title">Blessed to serve</div>
              <div className="footer-subtitle">Your church family</div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
