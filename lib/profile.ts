export const reservedHandles = new Set([
  "admin", "api", "auth", "settings", "teams", "projects", "mentors", "mentorship", "portfolio", "dashboard",
  "about", "upepo", "support", "help", "demo-day", "briefs", "notifications", "certificate",
  "moderator", "staff", "official", "root", "system", "null", "undefined", "conduct", "privacy", "terms",
]);

// Handles are public URLs. Block obvious slurs and abuse; admins can hide anything this misses.
const blockedFragments = [
  "fuck", "shit", "bitch", "cunt", "nigg", "fag", "rape", "porn", "nazi", "hitler", "slut", "whore", "kafir", "malaya",
];

/** True when a handle is reserved, pretends to be staff, or contains offensive words. */
export function handleNotAllowed(handle: string): boolean {
  const h = handle.toLowerCase().replace(/[-_]/g, "");
  if (reservedHandles.has(handle.toLowerCase())) return true;
  if (/^(upepo|admin|support|moderator)/.test(h)) return true;
  return blockedFragments.some((w) => h.includes(w));
}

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
