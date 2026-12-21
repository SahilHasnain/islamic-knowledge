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
        {children}
        <PwaRegistration />
      </body>
    </html>
  );
}
