import type { Metadata } from "next";
import { SITE } from "@/content/site";

/**
 * One place that knows how a TRIPSTER page describes itself.
 * Every route calls this so titles, canonicals and cards can never drift.
 */
export function pageMeta({
  title,
  description,
  path,
  image,
}: {
  title: string;
  description: string;
  /** Absolute path with trailing slash, e.g. "/truck/". */
  path: string;
  /** Absolute or root-relative image path for the social card. */
  image?: string;
}): Metadata {
  const url = `${SITE.url}${path}`;
  const card = image ?? "/og.png";

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: SITE.name,
      locale: SITE.locale,
      title,
      description,
      url,
      images: [{ url: card, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [card],
    },
  };
}
