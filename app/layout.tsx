import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Upepo Teams - From Certified to Career-Ready",
  description: "Join teams, work on real projects, build portfolios, and launch your career with expert mentorship.",
  icons: { icon: "/logo-96.png", apple: "/logo-384.png" },
};

const liteScript = `try{var m=document.cookie.match(/(?:^|; )lite=([01])/);var on=m?m[1]==="1":!!(navigator.connection&&navigator.connection.saveData);if(on)document.documentElement.classList.add("lite")}catch(e){}`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Low-data mode: on when chosen in the footer, or when the browser asks to save data. */}
        <script dangerouslySetInnerHTML={{ __html: liteScript }} />
      </head>
      <body className={`${inter.className} bg-slate-50 text-darkGray antialiased`}>
        <Providers>
          <div className="min-h-screen flex flex-col">
            <div className="print:hidden sticky top-0 z-50"><Navbar /></div>
            <div className="flex-1">{children}</div>
            <div className="print:hidden"><Footer /></div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
