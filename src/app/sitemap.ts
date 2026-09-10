import type { MetadataRoute } from "next";

// The whole site is a static export, so these are files, not routes.
export const dynamic = "force-static";
import { SITE } from "@/content/site";
import { STORIES } from "@/content/stories";

/**
 * Every route the site actually has, generated from the content files, so a
 * new story cannot be published and left out of the sitemap.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const pages = [
    { path: "/", priority: 1 },
    { path: "/journey/", priority: 0.9 },
    { path: "/truck/", priority: 0.9 },
    { path: "/stories/", priority: 0.8 },
    { path: "/videos/", priority: 0.8 },
    { path: "/about/", priority: 0.7 },
    { path: "/paladini/", priority: 0.6 },
    { path: "/shop/", priority: 0.4 },
    { path: "/contact/", priority: 0.5 },
    { path: "/privacy/", priority: 0.2 },
  ];

  return [
    ...pages.map((page) => ({
      url: `${SITE.url}${page.path}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: page.priority,
    })),
    ...STORIES.map((story) => ({
      url: `${SITE.url}/stories/${story.slug}/`,
      lastModified: new Date(story.dateISO),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
