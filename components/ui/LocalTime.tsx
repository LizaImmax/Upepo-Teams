"use client";

import { useEffect, useState } from "react";

/** Renders a date in the viewer's own timezone (server render would use the server's timezone). */
export function LocalTime({ date, withTime = true }: { date: string | Date; withTime?: boolean }) {
  const iso = typeof date === "string" ? date : date.toISOString();
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    const d = new Date(iso);
    setText(
      withTime
        ? d.toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" })
        : d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
    );
  }, [iso, withTime]);
  return <time dateTime={iso} suppressHydrationWarning>{text ?? iso.slice(0, 10)}</time>;
}
