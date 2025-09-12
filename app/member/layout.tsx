"use client";
import "../globals.css";
import MemberSidebar from "@/components/MemberSidebar";
import dynamic from "next/dynamic";
const MemberTabBar = dynamic(() => import("@/components/MemberTabBar"), { ssr: false });
import { ReactNode, useEffect, useState } from "react";

export default function MemberLayout({ children }: { children: ReactNode }) {
  const [showDesktopNotice, setShowDesktopNotice] = useState(false);

  useEffect(() => {
    // Show banner on desktop widths unless dismissed in this session
    const dismissed = typeof window !== 'undefined' ? sessionStorage.getItem('rf_member_desktop_notice_dismissed') : '1';
    const isDesktop = typeof window !== 'undefined' ? window.innerWidth >= 961 : false;
    setShowDesktopNotice(isDesktop && !dismissed);
    const onResize = () => {
      const desk = window.innerWidth >= 961;
      const dis = !!sessionStorage.getItem('rf_member_desktop_notice_dismissed');
      setShowDesktopNotice(desk && !dis);
    };
    if (typeof window !== 'undefined') window.addEventListener('resize', onResize);
    return () => { if (typeof window !== 'undefined') window.removeEventListener('resize', onResize); };
  }, []);

  return (
    <div className="member-skin member-mobile-centered">
      <div className="layout">
        <MemberSidebar />
        <div className="content member-content">
          {showDesktopNotice && (
            <div className="card" style={{ marginBottom: 12, borderColor: 'rgba(124,58,237,0.35)', background: 'linear-gradient(180deg, rgba(124,58,237,0.08), transparent)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 600 }}>Best experienced on mobile</div>
                  <div className="muted" style={{ fontSize: 13 }}>For an optimized experience, please use the member portal on your mobile device.</div>
                </div>
                <button className="button secondary" onClick={() => { sessionStorage.setItem('rf_member_desktop_notice_dismissed', '1'); setShowDesktopNotice(false); }}>Dismiss</button>
              </div>
            </div>
          )}
          {children}
        </div>
      </div>
      {/* Keep mobile bottom tab bar for small screens */}
      <MemberTabBar />
    </div>
  );
}
