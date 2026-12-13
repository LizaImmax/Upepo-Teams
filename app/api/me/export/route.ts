import { handler, requireUser, tooManyRequests } from "@/lib/api";
import { exportAccount } from "@/lib/account";
import { hit } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

// GET /api/me/export - download everything we hold about you, as JSON
export const GET = handler(async () => {
  const user = await requireUser();
  const rate = hit(`export:${user.id}`, { limit: 10, windowMs: 60 * 60_000 });
  if (!rate.ok) throw tooManyRequests(rate.retryAfter);
  const data = await exportAccount(user.id);
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="upepo-teams-data-${new Date().toISOString().slice(0, 10)}.json"`,
      "Cache-Control": "no-store",
    },
  });
});
