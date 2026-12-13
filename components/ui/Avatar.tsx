const sizes = { sm: "w-8 h-8 text-xs", md: "w-12 h-12 text-base", lg: "w-20 h-20 text-2xl" } as const;

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]!.toUpperCase())
    .join("") || "?";
}

export function Avatar({ name, image, size = "md" }: { name: string; image?: string | null; size?: keyof typeof sizes }) {
  const fallback = (extra = "") => (
    <span
      aria-hidden
      className={`${sizes[size]} rounded-full bg-gradient-to-br from-trustworthyBlue to-upepo-teal text-white font-bold items-center justify-center shrink-0 ${extra || "flex"}`}
    >
      {initials(name)}
    </span>
  );
  if (!image) return fallback();
  // In low-data mode the photo isn't loaded (display:none images aren't fetched
  // lazily), and initials show instead.
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt="" loading="lazy" className={`${sizes[size]} rounded-full object-cover shrink-0 lite:hidden`} />
      {fallback("hidden lite:flex")}
    </>
  );
}
