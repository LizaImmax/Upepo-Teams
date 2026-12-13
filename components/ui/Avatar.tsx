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
  if (image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={image} alt="" className={`${sizes[size]} rounded-full object-cover shrink-0`} />;
  }
  return (
    <span
      aria-hidden
      className={`${sizes[size]} rounded-full bg-gradient-to-br from-trustworthyBlue to-upepo-teal text-white font-bold flex items-center justify-center shrink-0`}
    >
      {initials(name)}
    </span>
  );
}
