import Link from "next/link";
import { LiteToggle } from "./LiteToggle";

const sections = [
  { title: "Platform", links: [["/teams", "Browse Teams"], ["/briefs", "Real briefs"], ["/demo-day", "Demo day"], ["/mentors", "Find Mentors"]] },
  { title: "Company", links: [["/about", "About"], ["/blog", "Blog"], ["/careers", "Careers"], ["mailto:upepoecosystem@gmail.com", "Contact"]] },
  { title: "Resources", links: [["/docs", "Documentation"], ["/guides", "Guides"], ["/faq", "FAQ"], ["/support", "Support"]] },
];

export function Footer() {
  return (
    <footer className="bg-slate-900 text-white pt-12 pb-8 px-4 sm:px-6 lg:px-8 mt-16">
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-2 flex flex-col items-start gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-96.png" alt="" width={48} height={48} className="w-12 h-12 object-contain rounded-md mb-1" />
          <span className="text-xl font-bold">Upepo Teams</span>
          <span className="text-slate-400 text-sm max-w-xs">Where learning meets doing. Build real products with a team and a mentor.</span>
        </div>
        {sections.map((s) => (
          <div key={s.title}>
            <h2 className="font-semibold mb-3 text-base">{s.title}</h2>
            <ul className="space-y-2 text-slate-400 text-sm">
              {s.links.map(([href, label]) => (
                <li key={href}>
                  {href.startsWith("mailto:") ? (
                    <a href={href} className="hover:text-white transition">{label}</a>
                  ) : (
                    <Link href={href} className="hover:text-white transition">{label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="max-w-7xl mx-auto border-t border-slate-800 mt-10 pt-6 text-slate-400 text-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <span>&copy; {new Date().getFullYear()} Upepo Teams. All rights reserved.</span>
        <nav aria-label="Legal" className="flex gap-4">
          <Link href="/privacy" className="hover:text-white transition">Privacy</Link>
          <Link href="/terms" className="hover:text-white transition">Terms</Link>
          <Link href="/conduct" className="hover:text-white transition">Code of conduct</Link>
        </nav>
        <LiteToggle />
      </div>
    </footer>
  );
}
