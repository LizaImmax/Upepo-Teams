"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { Menu, X, LogOut, LayoutDashboard, UserCircle2, MessageSquareHeart, Shield, CalendarDays, Briefcase } from "lucide-react";
import { Avatar } from "./ui/Avatar";
import { NotificationBell } from "./NotificationBell";

const links = [
  { href: "/teams", label: "Teams" },
  { href: "/projects", label: "Projects" },
  { href: "/briefs", label: "Briefs" },
  { href: "/mentors", label: "Mentors" },
  { href: "/about", label: "About" },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menus on navigation.
  useEffect(() => {
    setOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const user = session?.user;

  const accountLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/mentorship/my-mentors", label: "Mentorship & sessions", icon: CalendarDays },
    { href: "/portfolio", label: "My portfolio", icon: Briefcase },
    { href: "/feedback", label: "My feedback", icon: MessageSquareHeart },
    { href: "/settings", label: "Settings", icon: UserCircle2 },
    ...(user?.role === "ADMIN" ? [{ href: "/admin", label: "Admin", icon: Shield }] : []),
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-softCream/85 backdrop-blur supports-[backdrop-filter]:bg-softCream/70">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Main">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-96.png" alt="" width={40} height={40} className="w-10 h-10 object-contain rounded-md" />
            <span className="text-xl font-bold text-darkGray">Upepo Teams</span>
          </Link>

          {/* Desktop */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={`px-3 py-2 rounded-md text-sm font-medium transition ${
                  isActive(l.href) ? "text-energeticOrange" : "text-darkGray hover:text-energeticOrange"
                }`}
              >
                {l.label}
              </Link>
            ))}

            <div className="w-px h-6 bg-slate-300 mx-3" aria-hidden />

            {status === "loading" ? (
              <div className="w-28 h-9 rounded-lg bg-slate-200/70 animate-pulse" />
            ) : user ? (
              <>
              <NotificationBell />
              <div className="relative ml-1" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 rounded-full pl-1 pr-3 py-1 hover:bg-white/70 transition"
                >
                  <Avatar name={user.name ?? user.email ?? "?"} image={user.image} size="sm" />
                  <span className="text-sm font-medium text-darkGray max-w-[10rem] truncate">
                    {user.name?.split(" ")[0] ?? "Account"}
                  </span>
                </button>
                {menuOpen && (
                  <div role="menu" className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 bg-white shadow-lg py-2">
                    <div className="px-4 py-2 border-b border-slate-100 mb-1">
                      <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    </div>
                    {accountLinks.map(({ href, label, icon: Icon }) => (
                      <Link key={href} href={href} role="menuitem" className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
                        <Icon className="w-4 h-4 text-slate-400" /> {label}
                      </Link>
                    ))}
                    <button
                      role="menuitem"
                      onClick={() => signOut({ callbackUrl: "/" })}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 border-t border-slate-100 mt-1"
                    >
                      <LogOut className="w-4 h-4 text-slate-400" /> Sign out
                    </button>
                  </div>
                )}
              </div>
              </>
            ) : (
              <>
                <Link href="/auth/signin" className="px-3 py-2 text-sm font-medium text-darkGray hover:text-energeticOrange transition">
                  Sign in
                </Link>
                <Link href="/auth/signup" className="ml-2 bg-energeticOrange text-white text-sm font-semibold px-5 py-2 rounded-lg hover:bg-orange-800 transition">
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <div className="md:hidden flex items-center gap-1">
          {user && <NotificationBell />}
          <button
            className="md:hidden p-2 -mr-2 rounded-md text-darkGray hover:bg-white/70"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div id="mobile-menu" className="md:hidden border-t border-slate-200 bg-white">
          <div className="px-4 py-3 space-y-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`block px-3 py-2.5 rounded-lg text-base font-medium ${
                  isActive(l.href) ? "bg-orange-50 text-energeticOrange" : "text-darkGray hover:bg-slate-50"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>
          <div className="px-4 py-3 border-t border-slate-100">
            {user ? (
              <>
                <div className="flex items-center gap-3 px-3 py-2 mb-1">
                  <Avatar name={user.name ?? user.email ?? "?"} image={user.image} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>
                </div>
                {accountLinks.map(({ href, label, icon: Icon }) => (
                  <Link key={href} href={href} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-darkGray hover:bg-slate-50">
                    <Icon className="w-5 h-5 text-slate-400" /> {label}
                  </Link>
                ))}
                <button onClick={() => signOut({ callbackUrl: "/" })} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-darkGray hover:bg-slate-50">
                  <LogOut className="w-5 h-5 text-slate-400" /> Sign out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link href="/auth/signin" className="text-center px-4 py-2.5 border border-slate-300 rounded-lg font-medium text-darkGray">
                  Sign in
                </Link>
                <Link href="/auth/signup" className="text-center px-4 py-2.5 bg-energeticOrange text-white rounded-lg font-semibold">
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
