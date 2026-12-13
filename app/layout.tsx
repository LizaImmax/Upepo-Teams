import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const inter = Inter({ subsets: ["latin"] });

const siteUrl = (process.env.NEXTAUTH_URL || "https://upepo-teams.vercel.app").replace(/\/$/, "");
const siteDescription = "Join a team, build a real project with a mentor, and leave with a verified portfolio employers can check.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Upepo Teams · Build real products with your team",
  description: siteDescription,
  icons: { icon: "/logo-96.png", apple: "/logo-384.png" },
  openGraph: {
    type: "website",
    siteName: "Upepo Teams",
    title: "Upepo Teams · Build real products with your team",
    description: siteDescription,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Upepo Teams" }],
  },
  twitter: { card: "summary_large_image", title: "Upepo Teams", description: siteDescription, images: ["/og.png"] },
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
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-white focus:text-slate-900 focus:shadow-lg">
            Skip to content
          </a>
          <div className="min-h-screen flex flex-col">
            <div className="print:hidden sticky top-0 z-50"><Navbar /></div>
            <main id="main" className="flex-1">{children}</main>
            <div className="print:hidden"><Footer /></div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
