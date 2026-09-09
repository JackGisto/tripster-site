import type { Metadata, Viewport } from "next";
import { Archivo, Big_Shoulders, IBM_Plex_Mono } from "next/font/google";
import { SITE } from "@/content/site";
import { Nav } from "@/components/chrome/Nav";
import { Footer } from "@/components/chrome/Footer";
import { Grain } from "@/components/chrome/Grain";
import { Cursor } from "@/components/chrome/Cursor";
import { Curtain } from "@/components/chrome/Curtain";
import { Ambience } from "@/components/chrome/Ambience";
import { EasterEggs } from "@/components/chrome/EasterEggs";
import { RevealRoot } from "@/components/chrome/RevealRoot";
import "./globals.css";

/* Three voices. The display face shouts, the sans speaks, the mono reports. */
const display = Big_Shoulders({
  subsets: ["latin"],
  variable: "--font-big-shoulders",
  display: "swap",
  // The optical-size axis is what makes this face work at 13rem: the display
  // cut tightens the joins that look loose at text sizes.
  axes: ["opsz"],
});

const sans = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-plex-mono",
  display: "swap",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s — ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: "J & Ali" }],
  creator: "J & Ali",
  keywords: [
    "expedition truck",
    "MAN 12.232",
    "viaggio intorno al mondo",
    "overland",
    "camion vigili del fuoco",
    "documentario di viaggio",
    "TRIPSTER",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: SITE.locale,
    url: SITE.url,
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: SITE.name }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0c0e0f",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={SITE.lang} className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Vai al contenuto
        </a>

        <Nav />
        <main id="main">{children}</main>
        <Footer />

        <Grain />
        <Cursor />
        <Curtain />
        <Ambience />
        <EasterEggs />
        <RevealRoot />
      </body>
    </html>
  );
}
