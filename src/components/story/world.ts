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
import { CITIES, COUNTRIES, SEAS } from "@/content/places";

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

/*
 * Percorso. Non va da tappa a tappa in linea d'aria: passa per le città di
 * transito (`via` in stops.ts) e ogni tratto via terra viene "mosso" con
 * piccole curve, come una strada vera vista dall'alto. I tratti in nave
 * restano dritti e tratteggiati.
 */
const COORDS: [number, number][] = STOPS.map((s) => [s.lon, s.lat]);

type Node = { p: [number, number]; sea: boolean };
const NODES: Node[] = [{ p: COORDS[0], sea: false }];
const STOP_NODE: number[] = [0];
STOPS.forEach((stop, i) => {
  if (i === 0) return;
  for (const v of stop.via ?? []) NODES.push({ p: [v[1], v[0]], sea: v[2] === "nave" });
  NODES.push({ p: COORDS[i], sea: !!stop.sea });
  STOP_NODE.push(NODES.length - 1);
});

/** Rumore deterministico: la strada è sempre la stessa a ogni visita. */
function wiggle(seed: number, t: number) {
  return (
    Math.sin(t * Math.PI * 3 + seed * 1.7) * 0.55 +
    Math.sin(t * Math.PI * 7 + seed * 3.1) * 0.3 +
    Math.sin(t * Math.PI * 13 + seed * 5.3) * 0.15
  );
}

/** Punti fitti della strada, con distanza progressiva e tipo di tratto. */
const DENSE: { p: [number, number]; d: number; sea: boolean }[] = [{ p: NODES[0].p, d: 0, sea: false }];
const NODE_D: number[] = [0];
for (let i = 1; i < NODES.length; i++) {
  const a = NODES[i - 1].p;
  const b = NODES[i].p;
  const sea = NODES[i].sea;
  const len = geoDistance(a, b);
  const prev = DENSE[DENSE.length - 1];
  if (len < 1e-5) {
    NODE_D.push(prev.d);
    continue;
  }
  const interp = geoInterpolate(a, b);
  const deg = (len * 180) / Math.PI;
  const steps = sea ? Math.max(8, Math.ceil(deg / 2)) : Math.max(6, Math.ceil(deg / 0.35));
  // direzione perpendicolare al tratto, in gradi "locali"
  const midLat = ((a[1] + b[1]) / 2) * (Math.PI / 180);
  let dx = (b[0] - a[0]) * Math.cos(midLat);
  if (Math.abs(dx) > 180) dx -= Math.sign(dx) * 360;
  const dy = b[1] - a[1];
  const n = Math.hypot(dx, dy) || 1;
  const nx = -dy / n / Math.max(Math.cos(midLat), 0.2);
  const ny = dx / n;
  const amp = Math.min(deg * 0.07, 0.9);
  let last = prev.p;
  let d = prev.d;
  for (let k = 1; k <= steps; k++) {
    const t = k / steps;
    let q = interp(t) as [number, number];
    if (!sea && k < steps) {
      const o = wiggle(i, t) * amp * Math.sin(Math.PI * t);
      q = [q[0] + nx * o, q[1] + ny * o];
    }
    d += geoDistance(last, q);
    DENSE.push({ p: q, d, sea });
    last = q;
  }
  NODE_D.push(d);
}
const TOTAL = DENSE[DENSE.length - 1].d;

/** Frazione del percorso (0..1) a cui si arriva a ogni tappa. */
export const STOP_AT: number[] = STOP_NODE.map((n) => NODE_D[n] / TOTAL);

/** Tratti di strada già percorsi; quelli in nave vanno tratteggiati. */
function routeUntil(t: number): { pts: [number, number][]; sea: boolean }[] {
  const out: { pts: [number, number][]; sea: boolean }[] = [];
  const target = t * TOTAL;
  if (target <= 0) return out;
  let cur = { pts: [DENSE[0].p] as [number, number][], sea: DENSE[1]?.sea ?? false };
  for (let k = 1; k < DENSE.length; k++) {
    const pt = DENSE[k];
    const prev = DENSE[k - 1];
    if (pt.sea !== cur.sea) {
      if (cur.pts.length > 1) out.push(cur);
      cur = { pts: [prev.p], sea: pt.sea };
    }
    if (pt.d >= target) {
      const f = (target - prev.d) / Math.max(pt.d - prev.d, 1e-9);
      cur.pts.push(geoInterpolate(prev.p, pt.p)(f) as [number, number]);
      break;
    }
    cur.pts.push(pt.p);
  }
  if (cur.pts.length > 1) out.push(cur);
  return out;
}

/** Le città di passaggio, con la frazione di percorso a cui ci si arriva. */
const CITY_AT = CITIES.map(([name, lat, lon]) => {
  const p: [number, number] = [lon, lat];
  let best = Infinity;
  let at = 1;
  for (const q of DENSE) {
    const d = geoDistance(p, q.p);
    if (d < best) {
      best = d;
      at = q.d / TOTAL;
    }
  }
  return { name, p, at };
});

let FONT = "sans-serif";
let SERIF = "serif";
/** Il canvas non legge le variabili CSS: gli passiamo il nome vero dei font. */
export function setMapFont(family: string, display?: string) {
  FONT = family.trim() || "sans-serif";
  SERIF = display?.trim() || FONT;
}

type Box = { x0: number; y0: number; x1: number; y1: number };
const hits = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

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
  const legs = routeUntil(s.route);
  const last = legs[legs.length - 1]?.pts ?? [COORDS[0]];
  const head = last[last.length - 1];

  // Sugli schermi verticali la scheda della tappa copre il fondo: la mappa
  // piatta scende un po' per stare nella parte libera.
  const flatness = 1 - m;
  const ty = h / 2 + latRad * scale * flatness + (h > w ? h * 0.1 * flatness : 0);
  projection
    .scale(scale)
    .rotate([-s.lon, -s.lat * m, 0])
    .translate([w / 2, ty])
    .precision(0.4)
    .clipAngle(m < 0.02 ? (null as unknown as number) : 180 - m * 90);

  // La testa del percorso, e la strada appena fatta, non devono mai uscire
  // dallo schermo né finire sotto la barra in alto: sulla mappa piatta
  // l'inquadratura le insegue quando si avvicinano ai bordi.
  if (flatness > 0 && s.route > 0) {
    const tail: [number, number][] = [];
    let len = 0;
    outer: for (let li = legs.length - 1; li >= 0; li--) {
      const pts = legs[li].pts;
      for (let k = pts.length - 1; k >= 0; k--) {
        if (tail.length) len += geoDistance(tail[tail.length - 1], pts[k]);
        if (len > 0.55) break outer;
        tail.push(pts[k]);
      }
    }
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const pt of tail) {
      const q = projection(pt);
      if (!q) continue;
      x0 = Math.min(x0, q[0]);
      x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]);
      y1 = Math.max(y1, q[1]);
    }
    const hp = projection(head);
    if (hp && x0 <= x1) {
      const padL = Math.max(36, w * 0.08);
      const padR = Math.max(48, w * 0.16);
      const padT = Math.max(110, h * 0.16);
      const padB = h > w ? h * 0.3 : Math.max(60, h * 0.14);
      const fitAxis = (lo: number, hi: number, at: number, min: number, max: number) => {
        let d = 0;
        if (hi - lo > max - min) d = at < (min + max) / 2 ? min - lo : max - hi;
        else if (lo < min) d = min - lo;
        else if (hi > max) d = max - hi;
        // la testa ha sempre la precedenza
        if (at + d > max) d = max - at;
        if (at + d < min) d = min - at;
        return d;
      };
      const dx = fitAxis(x0, x1, hp[0], padL, w - padR);
      const dy = fitAxis(y0, y1, hp[1], padT, h - padB);
      if (dx || dy) projection.translate([w / 2 + dx * flatness, ty + dy * flatness]);
    }
  }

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

  // Nomi sulla mappa. Prima si riservano i posti delle tappe e del camion,
  // poi città e stati prendono lo spazio che resta senza sovrapporsi.
  const taken: Box[] = [];
  const visible = (pt: [number, number]) =>
    !(m > 0.5 && geoDistance(pt, [s.lon, s.lat]) > Math.PI / 2 - 0.3);
  const inView = (b: Box) => b.x0 > 4 && b.x1 < w - 4 && b.y0 > 4 && b.y1 < h - 4;
  const place = (b: Box) => {
    if (!inView(b) || taken.some((t) => hits(t, b))) return false;
    taken.push(b);
    return true;
  };
  const halo = (text: string, x: number, y: number) => {
    ctx.strokeText(text, x, y);
    ctx.fillText(text, x, y);
  };
  ctx.lineJoin = "round";
  ctx.textBaseline = "alphabetic";

  // sotto la barra in alto non si scrive
  taken.push({ x0: 0, y0: 0, x1: w, y1: h > w ? 104 : 74 });
  const hxy0 = projection(head);
  if (hxy0) taken.push({ x0: hxy0[0] - 14, y0: hxy0[1] - 14, x1: hxy0[0] + 14, y1: hxy0[1] + 14 });

  type StopLabel = { xy: [number, number]; name: string; right: boolean };
  const stopLabels: StopLabel[] = [];
  const STOP_FONT = `700 13px ${FONT}`;
  ctx.font = STOP_FONT;
  STOPS.forEach((stop, i) => {
    if (STOP_AT[i] > s.route + 1e-6) return;
    if (!visible([stop.lon, stop.lat])) return;
    const xy = projection([stop.lon, stop.lat]) as [number, number] | null;
    if (!xy) return;
    taken.push({ x0: xy[0] - 7, y0: xy[1] - 7, x1: xy[0] + 7, y1: xy[1] + 7 });
    if (s.labels <= 0.01) return;
    const tw = ctx.measureText(stop.name).width;
    // vicino al bordo destro l'etichetta va a sinistra del punto
    const right = xy[0] + 9 + tw > w - 8;
    const x0 = right ? xy[0] - 9 - tw : xy[0] + 9;
    taken.push({ x0: x0 - 3, y0: xy[1] - 22, x1: x0 + tw + 3, y1: xy[1] - 4 });
    stopLabels.push({ xy, name: stop.name, right });
  });

  const labelA = 1 - Math.min(Math.max((m - 0.85) / 0.15, 0), 1) * 0.35;
  ctx.strokeStyle = "rgba(239,225,196,.9)";

  // sul globo lontano, alla fine, restano solo gli stati
  const cityA = m > 0.5 ? Math.min(Math.max((s.zoom - 0.7) / 0.2, 0), 1) : 1;
  const city = (c: (typeof CITY_AT)[number], reached: boolean) => {
    if (cityA < 0.02 || !visible(c.p)) return;
    const xy = projection(c.p);
    if (!xy) return;
    ctx.font = `${reached ? 600 : 500} 11px ${FONT}`;
    const tw = ctx.measureText(c.name).width;
    const left = xy[0] + 6 + tw > w - 8;
    const x = left ? xy[0] - 6 - tw : xy[0] + 6;
    const box = { x0: x - 2, y0: xy[1] - 7, x1: x + tw + 2, y1: xy[1] + 7 };
    if (!place(box)) return;
    ctx.globalAlpha = labelA * cityA * (reached ? 0.9 : 0.5);
    ctx.beginPath();
    ctx.arc(xy[0], xy[1], reached ? 2.4 : 1.8, 0, Math.PI * 2);
    ctx.fillStyle = p.ink;
    ctx.fill();
    ctx.lineWidth = 3;
    halo(c.name, x, xy[1] + 4);
  };

  // le città appena passate, dalla più vicina al camion
  const done = CITY_AT.filter((c) => c.at <= s.route + 1e-4).sort((a, b) => b.at - a.at);
  for (const c of done) city(c, true);

  // gli stati
  ctx.font = `600 10.5px ${FONT}`;
  ctx.textAlign = "center";
  (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = "2px";
  for (const [name, lat, lon] of COUNTRIES) {
    const pt: [number, number] = [lon, lat];
    if (!visible(pt)) continue;
    const xy = projection(pt);
    if (!xy) continue;
    const label = name.toUpperCase();
    const tw = ctx.measureText(label).width;
    if (!place({ x0: xy[0] - tw / 2 - 4, y0: xy[1] - 10, x1: xy[0] + tw / 2 + 4, y1: xy[1] + 5 })) continue;
    ctx.globalAlpha = labelA * 0.55;
    ctx.fillStyle = "#6b5a40";
    ctx.lineWidth = 3;
    halo(label, xy[0], xy[1]);
  }
  (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = "0px";

  // i mari, in corsivo
  ctx.font = `italic 500 13px ${SERIF}`;
  for (const [name, lat, lon] of SEAS) {
    const pt: [number, number] = [lon, lat];
    if (!visible(pt)) continue;
    const xy = projection(pt);
    if (!xy) continue;
    const tw = ctx.measureText(name).width;
    if (!place({ x0: xy[0] - tw / 2, y0: xy[1] - 11, x1: xy[0] + tw / 2, y1: xy[1] + 4 })) continue;
    ctx.globalAlpha = labelA * 0.6;
    ctx.fillStyle = "#3f6878";
    ctx.fillText(name, xy[0], xy[1]);
  }
  ctx.textAlign = "left";

  // le prossime città, più tenui
  ctx.strokeStyle = "rgba(239,225,196,.9)";
  for (const c of CITY_AT.filter((c) => c.at > s.route + 1e-4)) city(c, false);
  ctx.globalAlpha = 1;

  // la strada
  ctx.strokeStyle = p.route;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  for (const leg of legs) {
    if (leg.pts.length < 2) continue;
    ctx.beginPath();
    path({ type: "LineString", coordinates: leg.pts });
    ctx.lineWidth = leg.sea ? 2.5 : 3;
    ctx.setLineDash(leg.sea ? [2, 7] : []);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // le tappe
  for (const [i, stop] of STOPS.entries()) {
    if (STOP_AT[i] > s.route + 1e-6) continue;
    if (!visible([stop.lon, stop.lat])) continue;
    const xy = projection([stop.lon, stop.lat]);
    if (!xy) continue;
    ctx.beginPath();
    ctx.arc(xy[0], xy[1], 5, 0, Math.PI * 2);
    ctx.fillStyle = "#fffaf0";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = p.route;
    ctx.stroke();
  }
  if (s.labels > 0.01) {
    ctx.font = STOP_FONT;
    ctx.globalAlpha = s.labels;
    ctx.fillStyle = p.ink;
    ctx.strokeStyle = "rgba(255,250,240,.92)";
    ctx.lineWidth = 4;
    for (const l of stopLabels) {
      ctx.textAlign = l.right ? "right" : "left";
      halo(l.name, l.right ? l.xy[0] - 9 : l.xy[0] + 9, l.xy[1] - 8);
    }
    ctx.textAlign = "left";
    ctx.globalAlpha = 1;
  }

  // il camion: un punto che pulsa in testa al percorso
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
