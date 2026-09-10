import { ImageResponse } from "next/og";
import { SITE } from "@/content/site";

export const alt = `${SITE.name} — ${SITE.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The whole site is a static export: the card is a file, rendered once.
export const dynamic = "force-static";

/**
 * The social card, generated at build time.
 *
 * Deliberately plain: a card is read at thumbnail size in a feed, so it
 * carries the name, one line, and the colour. No webfont is loaded here —
 * a build that depends on a font server is a build that breaks offline.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0b0d0e",
          padding: 72,
          position: "relative",
        }}
      >
        {/* The road: km 0, a bend, and everything after it. */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 360,
            background: "linear-gradient(to top, #2f3234 0%, rgba(11,13,14,0) 100%)",
            display: "flex",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: "#da6e00", display: "flex" }} />
          <div
            style={{
              fontSize: 24,
              letterSpacing: 8,
              color: "#8a8a88",
              textTransform: "uppercase",
              display: "flex",
            }}
          >
            MAN 12.232 · 1995 · Expedition truck
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", position: "relative" }}>
          <div
            style={{
              fontSize: 132,
              fontWeight: 800,
              letterSpacing: -2,
              lineHeight: 1,
              color: "#c8c8c7",
              display: "flex",
            }}
          >
            {SITE.name}
          </div>
          <div
            style={{
              marginTop: 24,
              fontSize: 40,
              lineHeight: 1.2,
              color: "#da6e00",
              maxWidth: 900,
              display: "flex",
            }}
          >
            La parte importante non è ancora cominciata.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(200,200,199,0.2)",
            paddingTop: 24,
            fontSize: 22,
            letterSpacing: 4,
            color: "#8a8a88",
            position: "relative",
          }}
        >
          <div style={{ display: "flex" }}>45.4642° N · 9.1900° E</div>
          <div style={{ display: "flex" }}>0 km percorsi</div>
        </div>
      </div>
    ),
    size,
  );
}
