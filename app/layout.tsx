import type { Metadata } from "next";
import type { Viewport } from "next";
import { Noto_Serif_Devanagari, Source_Serif_4 } from "next/font/google";
import PwaRegistration from "./pwa-registration";
import "./globals.css";

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
  variable: "--font-source-serif",
});

const notoSerifDevanagari = Noto_Serif_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "600", "700"],
  display: "swap",
  variable: "--font-hindi",
});

export const metadata: Metadata = {
  title: "Darul Kutub — The Digital Islamic Library",
  description: "A quiet place to explore a considered collection of Islamic books.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon.png",
    shortcut: "/icon.png",
    apple: "/icon.png",
  },
  appleWebApp: {
    capable: true,
    title: "Darul Kutub",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#fbf8f1",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className={`${sourceSerif.variable} ${notoSerifDevanagari.variable} min-h-full flex flex-col`}>
        <style
          dangerouslySetInnerHTML={{
            __html: `
#app-splash{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;background:#fbf8f1;color:#28251e;transition:opacity .22s ease,visibility .22s ease}
#app-splash.app-splash-hidden{opacity:0;visibility:hidden;pointer-events:none}
.app-splash-inner{display:flex;flex-direction:column;align-items:center;gap:14px;padding:24px;text-align:center;font-family:Georgia,"Times New Roman",serif}
.app-splash-icon{width:96px;height:96px;border-radius:24px;box-shadow:0 8px 24px rgba(40,37,30,.08)}
.app-splash-name{margin:0;font-size:28px;line-height:1.1;letter-spacing:-.01em}
.app-splash-loader{display:flex;gap:8px;align-items:center;height:12px;margin-top:6px}
.app-splash-loader span{width:8px;height:8px;border-radius:50%;background:#b8892e;opacity:.25;animation:app-splash-bounce 1s infinite ease-in-out}
.app-splash-loader span:nth-child(2){animation-delay:.16s}
.app-splash-loader span:nth-child(3){animation-delay:.32s}
.app-splash-note{margin:0;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#777266}
@keyframes app-splash-bounce{0%,80%,100%{transform:translateY(0);opacity:.25}40%{transform:translateY(-5px);opacity:1}}
@media (prefers-reduced-motion: reduce){#app-splash{transition:none}.app-splash-loader span{animation:none;opacity:.6}}
`,
          }}
        />
        <div id="app-splash" aria-hidden="false">
          <div className="app-splash-inner">
            <img src="/icons/icon-192.png" alt="" width="96" height="96" className="app-splash-icon" />
            <p className="app-splash-name">Darul Kutub</p>
            <div className="app-splash-loader" role="status" aria-label="Loading">
              <span />
              <span />
              <span />
            </div>
            <p className="app-splash-note">Loading library…</p>
          </div>
        </div>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var s=document.getElementById('app-splash');if(!s)return;function hide(){if(!s||s.classList.contains('app-splash-hidden'))return;s.classList.add('app-splash-hidden');setTimeout(function(){if(s&&s.parentNode)s.parentNode.removeChild(s);},260);}if(document.readyState==='complete'){hide();}else{window.addEventListener('load',hide,{once:true});}setTimeout(hide,4500);window.__hideAppSplash=hide;})();`,
          }}
        />
        {children}
        <PwaRegistration />
      </body>
    </html>
  );
}
