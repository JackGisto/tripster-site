/**
 * Global site configuration.
 *
 * Anything that could change without a redesign lives here: URLs, handles,
 * navigation, the counters shown in the HUD. Nothing else should hardcode
 * a social link or a brand string.
 */

export const SITE = {
  name: "TRIPSTER",
  /**
   * Origin used for canonical URLs, the sitemap and Open Graph. Set
   * NEXT_PUBLIC_SITE_URL at build time to point it at a preview deployment;
   * the default is the real domain.
   */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://tripster-tales.com",
  tagline: "Il primo capitolo digitale del viaggio.",
  description:
    "TRIPSTER è il viaggio di J e Ali intorno al mondo a bordo di un MAN 12.232 del 1995, ex mezzo dei vigili del fuoco, trasformato in expedition truck. La costruzione, gli errori, le persone, la strada.",
  locale: "it_IT",
  lang: "it",
} as const;

export type SocialKey = "youtube" | "instagram" | "tiktok" | "email";

export type Social = {
  key: SocialKey;
  /** Channel name as people say it out loud. */
  label: string;
  handle: string;
  href: string;
  /** What this channel is *for*. Each one is a different door into the story. */
  role: string;
  detail: string;
};

export const SOCIALS: Social[] = [
  {
    key: "youtube",
    label: "YouTube",
    handle: "@tripster",
    href: "https://www.youtube.com/@tripster",
    role: "Gli episodi",
    detail:
      "Il racconto lungo. La costruzione, le tappe, i documentari. È qui che il viaggio si vede per intero.",
  },
  {
    key: "instagram",
    label: "Instagram",
    handle: "@tripster",
    href: "https://www.instagram.com/tripster",
    role: "I momenti",
    detail:
      "Quello che succede tra un episodio e l'altro. Fotografie, cantieri, strade sbagliate, cene con sconosciuti.",
  },
  {
    key: "tiktok",
    label: "TikTok",
    handle: "@tripster",
    href: "https://www.tiktok.com/@tripster",
    role: "Le storie brevi",
    detail:
      "Trenta secondi di viaggio. Un problema, una soluzione, una faccia, una risata.",
  },
  {
    key: "email",
    label: "Email",
    handle: "ciao@tripster.life",
    href: "mailto:ciao@tripster.life",
    role: "Le persone",
    detail:
      "Collaborazioni, aziende, inviti, consigli su una strada che conosci meglio di noi.",
  },
];

export type NavItem = {
  href: string;
  label: string;
  /** Two-digit chapter marker used by the navigation overlay. */
  index: string;
  hint: string;
};

export const NAV: NavItem[] = [
  { href: "/journey/", label: "Journey", index: "01", hint: "Dove siamo, dove andiamo" },
  { href: "/truck/", label: "Truck", index: "02", hint: "MAN 12.232 — 1995" },
  { href: "/stories/", label: "Stories", index: "03", hint: "Le persone della strada" },
  { href: "/videos/", label: "Videos", index: "04", hint: "Gli episodi" },
  { href: "/about/", label: "About", index: "05", hint: "J & Ali" },
  { href: "/paladini/", label: "Paladini", index: "06", hint: "Chi rende possibile tutto questo" },
  { href: "/shop/", label: "Shop", index: "07", hint: "Presto" },
];

/**
 * The numbers in the head-up display. Keep them honest — the whole project
 * is built on not pretending to be further along than we are.
 */
export const HUD = {
  truck: "MAN 12.232",
  year: "1995",
  origin: { label: "KM 0", lat: 45.4642, lon: 9.19 },
  /** Rough weight of the truck, in tonnes. Used by the counters. */
  tonnes: 12,
  /** Days spent in the workshop so far. */
  buildDays: 480,
  /** Countries on the planned first leg. */
  plannedCountries: 12,
} as const;
