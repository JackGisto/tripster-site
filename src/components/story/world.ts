/**
 * La mappa che diventa un globo.
 *
 * Una sola proiezione d3 che passa con continuità da equirettangolare (la
 * mappa piatta) a ortografica (il globo): `morph` va da 0 a 1 e mescola le
 * due formule. Così l'inquadratura non "salta" mai da una vista all'altra.
 */
import {
  geoProjectionMutator,
  geoEquirectangularRaw,
  geoOrthographicRaw,
  geoPath,
  geoGraticule10,
  geoInterpolate,
  geoDistance,
  type GeoRawProjection,
} from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import landTopo from "world-atlas/land-110m.json";
import { STOPS } from "@/content/stops";

const LAND = feature(
  landTopo as unknown as Topology,
  (landTopo as unknown as Topology).objects.land as GeometryCollection,
);
const GRATICULE = geoGraticule10();
const SPHERE = { type: "Sphere" } as const;

function mix(a: GeoRawProjection, b: GeoRawProjection, t: number): GeoRawProjection {
  return (x, y) => {
    const pa = a(x, y);
    const pb = b(x, y);
    return [pa[0] + (pb[0] - pa[0]) * t, pa[1] + (pb[1] - pa[1]) * t];
  };
}

// I tipi di d3 dichiarano il mutatore senza argomenti; in realtà li inoltra.
const mutate = geoProjectionMutator(((t: number) =>
  mix(geoEquirectangularRaw, geoOrthographicRaw, t)) as unknown as () => GeoRawProjection) as unknown as (
  t: number,
) => ReturnType<ReturnType<typeof geoProjectionMutator>>;
const projection = mutate(0);

/* Percorso: punti lungo i grandi cerchi tra una tappa e l'altra. */
const COORDS: [number, number][] = STOPS.map((s) => [s.lon, s.lat]);
const LEGS = COORDS.slice(1).map((c, i) => geoDistance(COORDS[i], c));
const TOTAL = LEGS.reduce((a, b) => a + b, 0);
/** Frazione del percorso (0..1) a cui si arriva a ogni tappa. */
export const STOP_AT: number[] = COORDS.map((_, i) =>
  LEGS.slice(0, i).reduce((a, b) => a + b, 0) / TOTAL,
);

/** Tratti di strada già percorsi; quelli in nave vanno tratteggiati. */
function routeUntil(t: number): { pts: [number, number][]; sea: boolean }[] {
  const out: { pts: [number, number][]; sea: boolean }[] = [];
  let covered = 0;
  const target = t * TOTAL;
  for (let i = 0; i < LEGS.length; i++) {
    if (covered >= target) break;
    const interp = geoInterpolate(COORDS[i], COORDS[i + 1]);
    const steps = 24;
    const pts: [number, number][] = [COORDS[i]];
    for (let k = 1; k <= steps; k++) {
      const d = covered + (LEGS[i] * k) / steps;
      if (d > target) {
        pts.push(interp(Math.max(0, (target - covered) / LEGS[i])) as [number, number]);
        break;
      }
      pts.push(interp(k / steps) as [number, number]);
    }
    out.push({ pts, sea: !!STOPS[i + 1].sea });
    covered += LEGS[i];
  }
  return out;
}

let FONT = "monospace";
/** Il canvas non legge le variabili CSS: gli passiamo il nome vero del font. */
export function setMapFont(family: string) {
  FONT = family.trim() || "monospace";
}

export type WorldState = {
  /** 0 = mappa piatta, 1 = globo. */
  morph: number;
  /** Centro dell'inquadratura. */
  lon: number;
  lat: number;
  /** Zoom: 1 = tutto il mondo sta nello schermo. */
  zoom: number;
  /** Quanta strada è disegnata, 0..1. */
  route: number;
  /** Opacità delle etichette delle tappe. */
  labels: number;
};

export type Palette = { ocean: string; land: string; grid: string; route: string; ink: string };

export const DAY: Palette = {
  ocean: "#cfe0e6",
  land: "#efe1c4",
  grid: "rgba(40,60,70,.10)",
  route: "#d2491f",
  ink: "#2a2520",
};

export function drawWorld(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  s: WorldState,
  p: Palette = DAY,
) {
  const m = Math.min(Math.max(s.morph, 0), 1);
  mutate(m);

  // Scala: in piatto il mondo intero (2π) riempie la larghezza; da globo il
  // raggio è il 42% del lato corto. In mezzo si interpola.
  const flat = (w / (2 * Math.PI)) * s.zoom;
  const globe = Math.min(w, h) * 0.42 * s.zoom;
  const scale = flat + (globe - flat) * m;

  const latRad = (s.lat * Math.PI) / 180;
  projection
    .scale(scale)
    .rotate([-s.lon, -s.lat * m, 0])
    .translate([w / 2, h / 2 + latRad * scale * (1 - m)])
    .precision(0.4)
    .clipAngle(m < 0.02 ? (null as unknown as number) : 180 - m * 90);

  const path = geoPath(projection, ctx);
  ctx.clearRect(0, 0, w, h);

  ctx.beginPath();
  path(SPHERE);
  ctx.fillStyle = p.ocean;
  ctx.fill();

  ctx.beginPath();
  path(GRATICULE);
  ctx.strokeStyle = p.grid;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.beginPath();
  path(LAND);
  ctx.fillStyle = p.land;
  ctx.fill();
  ctx.strokeStyle = "rgba(90,70,40,.25)";
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // la strada
  const legs = routeUntil(s.route);
  ctx.strokeStyle = p.route;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  for (const leg of legs) {
    if (leg.pts.length < 2) continue;
    ctx.beginPath();
    path({ type: "LineString", coordinates: leg.pts });
    ctx.lineWidth = leg.sea ? 2.5 : 3.5;
    ctx.setLineDash(leg.sea ? [2, 7] : []);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  const last = legs[legs.length - 1]?.pts ?? [COORDS[0]];

  // le tappe
  ctx.font = `500 12px ${FONT}`;
  STOPS.forEach((stop, i) => {
    if (STOP_AT[i] > s.route + 1e-6) return;
    const xy = projection([stop.lon, stop.lat]);
    if (!xy) return;
    // nascoste dietro al globo?
    if (m > 0.5 && geoDistance([stop.lon, stop.lat], [s.lon, s.lat]) > Math.PI / 2) return;
    ctx.beginPath();
    ctx.arc(xy[0], xy[1], 5, 0, Math.PI * 2);
    ctx.fillStyle = "#fffaf0";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = p.route;
    ctx.stroke();
    if (s.labels > 0.01) {
      ctx.globalAlpha = s.labels;
      ctx.fillStyle = p.ink;
      ctx.fillText(stop.name.toUpperCase(), xy[0] + 9, xy[1] - 8);
      ctx.globalAlpha = 1;
    }
  });

  // il camion: un punto che pulsa in testa al percorso
  const head = last[last.length - 1];
  const hxy = projection(head);
  if (hxy) {
    ctx.beginPath();
    ctx.arc(hxy[0], hxy[1], 12, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(210,73,31,.25)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(hxy[0], hxy[1], 6, 0, Math.PI * 2);
    ctx.fillStyle = p.route;
    ctx.fill();
  }

  // bordo del globo
  if (m > 0.6) {
    ctx.beginPath();
    path(SPHERE);
    ctx.strokeStyle = `rgba(255,255,255,${(m - 0.6) * 0.9})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

/** Indice dell'ultima tappa raggiunta per una data frazione di percorso. */
export function reachedStop(route: number): number {
  let idx = 0;
  STOP_AT.forEach((at, i) => {
    if (at <= route + 1e-6) idx = i;
  });
  return idx;
}
