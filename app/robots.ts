import type { MetadataRoute } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(
    /\/+$/,
    "",
  );

export default function robots(): MetadataRoute.Robots {
  if (!SITE_URL) {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL is missing.",
    );
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/admin/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
