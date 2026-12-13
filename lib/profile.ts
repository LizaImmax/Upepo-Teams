export const reservedHandles = new Set([
  "admin", "api", "auth", "settings", "teams", "projects", "mentors", "mentorship", "portfolio", "dashboard",
  "about", "upepo", "support", "help", "demo-day", "briefs", "notifications", "certificate",
]);

/** Suggests a handle from a name: "Amina Otieno" → "amina-otieno". */
export function suggestHandle(name: string | null | undefined) {
  return (name ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 30)
    .replace(/^-|-$/g, "");
}
