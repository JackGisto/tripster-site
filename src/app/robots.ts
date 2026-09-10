import type { MetadataRoute } from "next";

// The whole site is a static export, so these are files, not routes.
export const dynamic = "force-static";
import { SITE } from "@/content/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
