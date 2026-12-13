import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function PageShell({
  title,
  subtitle,
  back,
  actions,
  width = "wide",
  children,
}: {
  title: string;
  subtitle?: string;
  back?: { href: string; label: string };
  actions?: React.ReactNode;
  width?: "narrow" | "medium" | "wide";
  children: React.ReactNode;
}) {
  const w = { narrow: "max-w-2xl", medium: "max-w-4xl", wide: "max-w-7xl" }[width];
  return (
    <div className={`${w} mx-auto px-4 sm:px-6 lg:px-8 py-10`}>
      {back && (
        <Link href={back.href} className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 mb-6">
          <ArrowLeft className="w-4 h-4" /> {back.label}
        </Link>
      )}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">{title}</h1>
          {subtitle && <p className="text-lg text-slate-600 mt-2">{subtitle}</p>}
        </div>
        {actions && <div className="flex gap-3 shrink-0">{actions}</div>}
      </div>
      {children}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`bg-white rounded-xl border border-slate-200 shadow-sm ${className}`}>{children}</div>;
}
