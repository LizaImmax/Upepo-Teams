import Link from "next/link";
import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: LucideIcon;
  title: string;
  body?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center">
      <Icon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
      <p className="text-lg font-semibold text-slate-800">{title}</p>
      {body && <p className="text-slate-500 mt-1 max-w-md mx-auto">{body}</p>}
      {action && (
        <Link href={action.href} className="inline-block mt-6 px-5 py-2.5 bg-energeticOrange text-white rounded-lg font-semibold hover:bg-orange-600 transition">
          {action.label}
        </Link>
      )}
    </div>
  );
}
