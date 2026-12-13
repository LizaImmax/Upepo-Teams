import { HeartPulse } from "lucide-react";
import { healthStyle, type HealthResult } from "@/lib/health";

export function HealthDot({ level }: { level: HealthResult["level"] }) {
  const s = healthStyle[level];
  return <span title={s.label} className={`inline-block w-2.5 h-2.5 rounded-full ${s.dot}`} />;
}

export function HealthPanel({ health, audience }: { health: HealthResult; audience: "member" | "mentor" }) {
  const s = healthStyle[health.level];
  return (
    <div className={`rounded-lg border p-4 ${s.cls}`}>
      <div className="flex items-center gap-2 font-semibold">
        <HeartPulse className="w-4 h-4" /> Team health: {s.label}
      </div>
      {health.reasons.length > 0 ? (
        <ul className="mt-2 space-y-1 text-sm list-disc pl-5">
          {health.reasons.map((r) => <li key={r}>{r}</li>)}
        </ul>
      ) : health.level === "green" ? (
        <p className="mt-1 text-sm">Check-ins are coming in and nobody has flagged a problem.</p>
      ) : null}
      {health.level === "red" && (
        <p className="mt-2 text-sm font-medium">
          {audience === "mentor" ? "A short call with the team this week could help." : "Your mentors have been alerted. Consider booking a team session."}
        </p>
      )}
    </div>
  );
}
