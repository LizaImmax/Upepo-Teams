import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const url = (process.env.NEXTAUTH_URL || "https://upepo-teams.vercel.app").replace(/\/$/, "");
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/dashboard", "/settings", "/notifications", "/feedback", "/mentorship", "/portfolio", "/auth/"] }],
    sitemap: `${url}/sitemap.xml`,
  };
}
