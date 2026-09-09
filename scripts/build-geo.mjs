/**
 * Generates the world land outline used by the JOURNEY map.
 *
 * Source: Natural Earth (public domain) via the `world-atlas` package.
 * Projection: equirectangular, so that lat/lon -> x/y stays a one-line
 * conversion at runtime and new stops can be added by coordinates alone.
 *
 * Run with:  node scripts/build-geo.mjs
 */
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { feature } from "topojson-client";

const require = createRequire(import.meta.url);
const topo = require("world-atlas/land-110m.json");
const land = feature(topo, topo.objects.land);

/** Equirectangular projection into a 2000 x 1000 canvas. */
const W = 2000;
const H = 1000;
const px = (lon) => ((lon + 180) / 360) * W;
const py = (lat) => ((90 - lat) / 180) * H;

const round = (n) => Math.round(n * 10) / 10;

/** Douglas–Peucker-lite: drop points closer than `tol` to the previous one. */
function thin(ring, tol) {
  const out = [ring[0]];
  for (let i = 1; i < ring.length - 1; i++) {
    const [ax, ay] = out[out.length - 1];
    const [bx, by] = ring[i];
    if (Math.hypot(bx - ax, by - ay) >= tol) out.push(ring[i]);
  }
  out.push(ring[ring.length - 1]);
  return out;
}

function ringToPath(ring) {
  const projected = ring.map(([lon, lat]) => [round(px(lon)), round(py(lat))]);
  const thinned = thin(projected, 2.2);
  if (thinned.length < 4) return "";
  return (
    "M" + thinned.map(([x, y]) => `${x} ${y}`).join("L") + "Z"
  );
}

const parts = [];
for (const geom of land.features) {
  const polys =
    geom.geometry.type === "Polygon"
      ? [geom.geometry.coordinates]
      : geom.geometry.coordinates;
  for (const poly of polys) {
    for (const ring of poly) {
      // Skip specks: they add weight without reading at any usable zoom.
      if (ring.length < 12) continue;
      const d = ringToPath(ring);
      if (d) parts.push(d);
    }
  }
}

const d = parts.join("");

const file = `// GENERATED FILE — do not edit by hand.
// Run \`node scripts/build-geo.mjs\` to regenerate.
// Source: Natural Earth 110m land (public domain), equirectangular projection.

/** Width of the projected canvas, in SVG user units. */
export const MAP_WIDTH = ${W};
/** Height of the projected canvas, in SVG user units. */
export const MAP_HEIGHT = ${H};

/** Converts a longitude to an x coordinate inside the projected canvas. */
export function projectX(lon: number): number {
  return ((lon + 180) / 360) * MAP_WIDTH;
}

/** Converts a latitude to a y coordinate inside the projected canvas. */
export function projectY(lat: number): number {
  return ((90 - lat) / 180) * MAP_HEIGHT;
}

export const LAND_PATH =
  ${JSON.stringify(d)};
`;

writeFileSync(new URL("../src/content/geo/land.ts", import.meta.url), file);
console.log(`land.ts written — ${parts.length} rings, ${(d.length / 1024).toFixed(1)} kB of path data`);
