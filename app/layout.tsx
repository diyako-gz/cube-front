import "./globals.css";
import "./lowpower.css";
import type { Metadata, Viewport } from "next";
import { PwaRegister } from "@/components/PwaRegister";
import { PERF_INIT_SCRIPT } from "@/lib/perf";
import { GoogleAnalytics } from "@next/third-parties/google";

export const metadata: Metadata = {
  title: "CUBE",
  description:
    "مدیریت زبان‌آموزان، جلسه‌ها، شهریه و درآمد برای معلم‌ها و مربی‌ها",
  applicationName: "CUBE",
  appleWebApp: {
    capable: true,
    title: "CUBE",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: "/icons/cube-mark.svg",
    apple: "/icons/cube-mark.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#151b23",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const themeInit = `(function(){try{var t=localStorage.getItem('daftar_theme');if(t!=='light')document.documentElement.classList.add('dark');if(localStorage.getItem('daftar_brand')==='sport')document.documentElement.setAttribute('data-brand','sport')}catch(e){document.documentElement.classList.add('dark')}})()`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <script dangerouslySetInnerHTML={{ __html: PERF_INIT_SCRIPT }} />
      </head>
      <body
        className="font-sans antialiased"
        style={{ fontFamily: "iranyekan" }}
      >
        <PwaRegister />
        <div className="aurora" aria-hidden>
          <i />
          <i />
          <i />
        </div>
        {children}
        <GoogleAnalytics gaId="G-884VM8NXKP" />
      </body>
    </html>
  );
}
