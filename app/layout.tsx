import type { Metadata } from "next";
import "./globals.css";
import { Fira_Sans } from "next/font/google";
import dynamic from "next/dynamic";

const MobileHeader = dynamic(() => import("@/components/MobileHeader"), { ssr: false });

const fira = Fira_Sans({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: "Redemption Fire Admin Portal",
  description: "Church administration portal for Redemption Fire Tabernacle International",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fira.className} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: `
          try {
            var t = localStorage.getItem('rf_theme') || 'dark';
            document.documentElement.setAttribute('data-theme', t);
          } catch (e) { document.documentElement.setAttribute('data-theme', 'dark'); }
        `}} />
        <MobileHeader />
        {children}
      </body>
    </html>
  );
}
