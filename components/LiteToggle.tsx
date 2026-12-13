"use client";

import { useEffect, useState } from "react";
import { Gauge } from "lucide-react";

/** Low-data mode: hides photos and turns off animations. Remembered for a year. */
export function LiteToggle() {
  const [on, setOn] = useState<boolean | null>(null);
  useEffect(() => setOn(document.documentElement.classList.contains("lite")), []);
  if (on === null) return null;
  return (
    <label className="inline-flex items-center gap-2 cursor-pointer text-slate-400 hover:text-white">
      <Gauge className="w-4 h-4" />
      <span>Low-data mode</span>
      <input
        type="checkbox"
        className="w-4 h-4 rounded"
        checked={on}
        onChange={(e) => {
          const next = e.target.checked;
          document.documentElement.classList.toggle("lite", next);
          document.cookie = `lite=${next ? 1 : 0}; path=/; max-age=31536000; samesite=lax`;
          setOn(next);
        }}
      />
    </label>
  );
}
