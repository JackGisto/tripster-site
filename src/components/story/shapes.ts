/**
 * Le "forme" del racconto: per ognuna, la posizione e il colore di ciascuno
 * degli N punti. Le particelle passano da una forma all'altra.
 *
 * Le figure (J, Ali, il camion) si ricavano dai disegni SVG di art.tsx:
 * vengono rasterizzati fuori schermo e si pescano a caso i pixel pieni.
 * Mappa e globo si ricavano dalle terre emerse di Natural Earth, usando le
 * stesse coordinate geografiche: per questo la mappa si "avvolge" nel globo
 * punto per punto.
 */
import { geoDistance, geoEquirectangular, geoInterpolate, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import landTopo from "world-atlas/land-110m.json";
import { STOPS } from "@/content/stops";
import { asset } from "@/lib/asset";

export type ShapeKey =
  | "logo"
  | "duo"
  | "walk1"
  | "walk2"
  | "fire"
  | "bare"
  | "cell"
  | "exp"
  | "drive"
  | "mapEu"
  | "mapRoute"
  | "globe";

/** Chi è ogni punto: serve a mettere in primo piano J o Ali. */
export const OWNER = { none: 0, j: 1, ali: 2, route: 3, streak: 4 } as const;

export type Shape = {
  pos: Float32Array;
  col: Float32Array;
  own: Float32Array;
};

export type Shapes = Record<ShapeKey, Shape> & { n: number; route: number; order: Float32Array };

type Px = { x: number; y: number; r: number; g: number; b: number };

const rand = mulberry32(1995);
function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* -------------------------------------------------------------------------- */
/*  Rasterizzare i disegni                                                    */
/* -------------------------------------------------------------------------- */

const SCALE = 0.5; // si campiona a metà risoluzione: bastano e avanzano

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function pixels(img: CanvasImageSource, w: number, h: number, draw?: (c: CanvasRenderingContext2D) => void): Px[] {
  const cw = Math.round(1600 * SCALE);
  const ch = Math.round(900 * SCALE);
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  if (draw) draw(ctx);
  else ctx.drawImage(img, 0, 0, w, h, 0, 0, cw, ch);
  const data = ctx.getImageData(0, 0, cw, ch).data;
  const out: Px[] = [];
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const i = (y * cw + x) * 4;
      if (data[i + 3] > 140) {
        out.push({ x: x / SCALE, y: y / SCALE, r: data[i] / 255, g: data[i + 1] / 255, b: data[i + 2] / 255 });
      }
    }
  }
  return out;
}

type Layer = {
  src: "truck" | "j" | "ali";
  x: number;
  y: number;
  s: number;
  tweak?: (g: Element) => void;
};

async function rasterLayer(template: SVGSVGElement, layer: Layer): Promise<Px[]> {
  const svg = template.cloneNode(true) as SVGSVGElement;
  svg.querySelectorAll("[data-src]").forEach((g) => {
    if (g.getAttribute("data-src") !== layer.src) g.remove();
  });
  const g = svg.querySelector(`[data-src="${layer.src}"]`)!;
  g.setAttribute("transform", `translate(${layer.x} ${layer.y}) scale(${layer.s})`);
  // ombre ed effetti non fanno parte della figura
  g.querySelectorAll('[data-part="exhaust"], [data-part="dust"], [data-part="sparks"], [data-part="clasp"], [data-part="heart"]').forEach((e) => e.remove());
  g.querySelectorAll("[data-part=truck] > ellipse, [data-part=j] > ellipse, [data-part=ali] > ellipse").forEach((e) => e.remove());
  layer.tweak?.(g);
  const xml = new XMLSerializer().serializeToString(svg);
  const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml" }));
  try {
    const img = await loadImage(url);
    return pixels(img, 1600, 900);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* Pose e varianti ---------------------------------------------------------- */

function rot(el: Element | null, a: number, cx: number, cy: number) {
  el?.setAttribute("transform", `rotate(${a} ${cx} ${cy})`);
}

/** Mette in posa una persona: `phase` del passo, `hold` = mano nella mano. */
function pose(phase: number, amp: number, hold: number, who: "j" | "ali") {
  return (g: Element) => {
    const hip = who === "j" ? -86 : -90;
    const s = Math.sin(phase);
    const L = (n: string) => g.querySelector(`[data-limb="${n}"]`);
    rot(L("leg-front"), s * 26 * amp, 0, hip);
    rot(L("leg-back"), -s * 26 * amp, 0, hip);
    const armF = -s * 20 * amp;
    const armB = s * 20 * amp;
    if (who === "j") {
      rot(L("arm-front"), armF + (-36 - armF) * hold, 0, -142);
      rot(L("arm-back"), armB, 0, -142);
    } else {
      rot(L("arm-front"), armF, 0, -142);
      rot(L("arm-back"), armB + (36 - armB) * hold, 0, -142);
    }
  };
}

type TruckLook = "fire" | "bare" | "cell" | "exp";

function truckLook(look: TruckLook) {
  return (g: Element) => {
    const show = (name: string, on: boolean) =>
      g.querySelectorAll(`[data-part="${name}"]`).forEach((e) => e.setAttribute("opacity", on ? "1" : "0"));
    const fire = look === "fire";
    const exp = look === "exp";
    show("fire-box", fire);
    show("ladder", fire);
    show("bluelight", fire);
    show("fire-decal", fire);
    show("cell", look === "cell" || exp);
    ["windows", "logo", "sand-tracks", "jerrycans"].forEach((p) => show(p, exp));
    show("door", look === "cell" || exp);
    show("roof", exp);
    show("snorkel", exp);
    show("lightbar", exp);
    if (exp) {
      g.querySelector('[data-part="body"]')?.setAttribute("transform", "translate(0 -16)");
      g.querySelectorAll('[data-part="tyre"]').forEach((t, i) => {
        const cx = i === 0 ? 170 : 590;
        t.setAttribute("transform", `translate(${cx} ${-52 - 52 * 0.2}) scale(1.2) translate(${-cx} 52)`);
      });
    }
  };
}

/* -------------------------------------------------------------------------- */
/*  Comporre una forma                                                         */
/* -------------------------------------------------------------------------- */

/** Coordinate SVG (1600×900) → unità 3D: il centro è l'origine, 100 px = 1. */
const toX = (x: number) => (x - 800) / 100;
const toY = (y: number) => -(y - 450) / 100;

type Part = { px: Px[]; owner: number; weight?: number; depth?: number; tint?: [number, number, number] };

function compose(parts: Part[], count: number, into: Shape, offset = 0) {
  const total = parts.reduce((a, p) => a + p.px.length * (p.weight ?? 1), 0);
  let i = offset;
  parts.forEach((p, k) => {
    const share =
      k === parts.length - 1
        ? offset + count - i
        : Math.round((count * p.px.length * (p.weight ?? 1)) / total);
    const depth = p.depth ?? 0.35;
    for (let n = 0; n < share; n++, i++) {
      const q = p.px[Math.floor(rand() * p.px.length)];
      into.pos[i * 3] = toX(q.x + (rand() - 0.5) * 2);
      into.pos[i * 3 + 1] = toY(q.y + (rand() - 0.5) * 2);
      into.pos[i * 3 + 2] = (rand() - 0.5) * depth;
      const c = p.tint ?? [q.r * 0.88, q.g * 0.88, q.b * 0.88];
      into.col[i * 3] = c[0];
      into.col[i * 3 + 1] = c[1];
      into.col[i * 3 + 2] = c[2];
      into.own[i] = p.owner;
    }
  });
}

/**
 * Riordina i punti per persona e poi per posizione (fasce orizzontali, da
 * sinistra a destra). Due forme ordinate così si corrispondono punto per
 * punto quasi sul posto: è ciò che rende il passo di J e Ali nitido invece
 * che una nuvola che si rimescola.
 */
function sortSpatially(s: Shape) {
  const n = s.own.length;
  const idx = Array.from({ length: n }, (_, i) => i);
  const band = (i: number) => Math.round(s.pos[i * 3 + 1] / 0.06);
  idx.sort((a, b) => s.own[a] - s.own[b] || band(b) - band(a) || s.pos[a * 3] - s.pos[b * 3]);
  const pos = s.pos.slice();
  const col = s.col.slice();
  const own = s.own.slice();
  idx.forEach((from, to) => {
    s.pos.set(pos.subarray(from * 3, from * 3 + 3), to * 3);
    s.col.set(col.subarray(from * 3, from * 3 + 3), to * 3);
    s.own[to] = own[from];
  });
}

function empty(n: number): Shape {
  return { pos: new Float32Array(n * 3), col: new Float32Array(n * 3), own: new Float32Array(n) };
}

function hex(h: string): [number, number, number] {
  const v = parseInt(h.slice(1), 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}

/* -------------------------------------------------------------------------- */
/*  Geografia                                                                  */
/* -------------------------------------------------------------------------- */

const COORDS: [number, number][] = STOPS.map((s) => [s.lon, s.lat]);
const LEGS = COORDS.slice(1).map((c, i) => geoDistance(COORDS[i], c));
const TOTAL = LEGS.reduce((a, b) => a + b, 0);
/** Frazione del percorso (0..1) a cui si arriva a ogni tappa. */
export const STOP_AT = COORDS.map((_, i) => LEGS.slice(0, i).reduce((a, b) => a + b, 0) / TOTAL);

export function reachedStop(route: number): number {
  let idx = 0;
  STOP_AT.forEach((at, i) => {
    if (at <= route + 1e-6) idx = i;
  });
  return idx;
}

function routePoint(t: number): [number, number] {
  let d = t * TOTAL;
  for (let i = 0; i < LEGS.length; i++) {
    if (d <= LEGS[i] || i === LEGS.length - 1) {
      return geoInterpolate(COORDS[i], COORDS[i + 1])(Math.min(1, d / LEGS[i])) as [number, number];
    }
    d -= LEGS[i];
  }
  return COORDS[COORDS.length - 1];
}

/** Pixel di terraferma sulla mappa del mondo, come coppie [lon, lat]. */
function landLonLat(): [number, number][] {
  const W = 1440;
  const H = 720;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  const topo = landTopo as unknown as Topology;
  const land = feature(topo, topo.objects.land as GeometryCollection);
  const proj = geoEquirectangular().fitSize([W, H], { type: "Sphere" });
  ctx.fillStyle = "#000";
  ctx.beginPath();
  geoPath(proj, ctx)(land);
  ctx.fill();
  const data = ctx.getImageData(0, 0, W, H).data;
  const out: [number, number][] = [];
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      if (data[(y * W + x) * 4 + 3] > 128) {
        const ll = proj.invert!([x + rand(), y + rand()]);
        if (ll && ll[1] > -60) out.push(ll as [number, number]);
      }
    }
  }
  return out;
}

const inBox = (b: [number, number, number, number]) => (p: [number, number]) =>
  p[0] >= b[0] && p[0] <= b[2] && p[1] >= b[1] && p[1] <= b[3];

function pick<T>(arr: T[], n: number): T[] {
  return Array.from({ length: n }, () => arr[Math.floor(rand() * arr.length)]);
}

/* -------------------------------------------------------------------------- */
/*  Tutte le forme                                                             */
/* -------------------------------------------------------------------------- */

export async function buildShapes(template: SVGSVGElement, n: number): Promise<Shapes> {
  const R = Math.round(n * 0.045);
  const order = new Float32Array(n).fill(-1);
  for (let i = 0; i < R; i++) order[n - R + i] = i / (R - 1);

  /* --- logo --- */
  const logo = await loadImage(asset("/media/wordmark.png"));
  const logoW = 1080;
  const logoH = (logo.height / logo.width) * logoW;
  const logoPx = pixels(logo, logo.width, logo.height, (ctx) => {
    ctx.drawImage(logo, (800 - logoW / 2) * SCALE, (420 - logoH / 2) * SCALE, logoW * SCALE, logoH * SCALE);
  });

  /* --- persone e camion --- */
  const D = { j: 700, s: 2.4, y: 740 };
  const duoAt = (phase: number, amp: number) =>
    Promise.all([
      rasterLayer(template, { src: "j", x: D.j, y: D.y, s: D.s, tweak: pose(phase, amp, 1, "j") }),
      rasterLayer(template, { src: "ali", x: D.j + 62 * D.s, y: D.y, s: D.s, tweak: pose(phase, amp, 1, "ali") }),
    ]);
  const [duoJ, duoA] = await duoAt(0, 0);
  const [w1J, w1A] = await duoAt(Math.PI / 2, 1);
  const [w2J, w2A] = await duoAt(-Math.PI / 2, 1);

  const T = { x: 520, y: 700, s: 1.05 };
  const sideJ = await rasterLayer(template, { src: "j", x: 330, y: T.y, s: T.s, tweak: pose(0, 0, 1, "j") });
  const sideA = await rasterLayer(template, { src: "ali", x: 330 + 62 * T.s, y: T.y, s: T.s, tweak: pose(0, 0, 1, "ali") });
  const truck = (look: TruckLook, x = T.x, y = T.y, s = T.s) =>
    rasterLayer(template, { src: "truck", x, y, s, tweak: truckLook(look) });
  const [fire, bare, cell, exp] = await Promise.all([truck("fire"), truck("bare"), truck("cell"), truck("exp")]);
  const drive = await truck("exp", 800 - 358 * 1.3, 720, 1.3);

  const shapes = {} as Record<ShapeKey, Shape>;
  const make = (key: ShapeKey, parts: Part[]) => {
    const s = empty(n);
    compose(parts, n, s);
    shapes[key] = s;
  };
  const ink = hex("#2a2520");

  make("logo", [{ px: logoPx, owner: OWNER.none, tint: ink, depth: 0.6 }]);
  make("duo", [
    { px: duoJ, owner: OWNER.j },
    { px: duoA, owner: OWNER.ali },
  ]);
  make("walk1", [
    { px: w1J, owner: OWNER.j },
    { px: w1A, owner: OWNER.ali },
  ]);
  make("walk2", [
    { px: w2J, owner: OWNER.j },
    { px: w2A, owner: OWNER.ali },
  ]);
  sortSpatially(shapes.duo);
  sortSpatially(shapes.walk1);
  sortSpatially(shapes.walk2);
  const withDuo = (px: Px[]): Part[] => [
    { px, owner: OWNER.none },
    { px: sideJ, owner: OWNER.j, weight: 2.2 },
    { px: sideA, owner: OWNER.ali, weight: 2.2 },
  ];
  make("fire", withDuo(fire));
  make("bare", withDuo(bare));
  make("cell", withDuo(cell));
  make("exp", withDuo(exp));

  // in viaggio: il camion e le scie della strada che scorre
  {
    const s = empty(n);
    const streaks = Math.round(n * 0.22);
    compose([{ px: drive, owner: OWNER.none }], n - streaks, s);
    const road = hex("#8c8577");
    for (let i = n - streaks; i < n; i++) {
      const lane = rand();
      s.pos[i * 3] = (rand() - 0.5) * 22;
      s.pos[i * 3 + 1] = lane < 0.7 ? -2.75 - rand() * 1.6 : 1.2 + rand() * 3;
      s.pos[i * 3 + 2] = (rand() - 0.5) * 2;
      s.col.set(lane < 0.7 ? road : hex("#c9bfae"), i * 3);
      s.own[i] = OWNER.streak;
    }
    shapes.drive = s;
  }

  /* --- mappa e globo --- */
  const land = landLonLat();
  const eurasia = land.filter(inBox([-12, 0, 135, 70]));
  const europe = land.filter(inBox([-12, 33, 36, 60]));
  const L = n - R;
  // un velo di punti sul mare disegna il contorno del globo e delle coste
  const SEA = Math.round(L * 0.16);
  const sea: [number, number][] = Array.from({ length: SEA }, () => [
    rand() * 360 - 180,
    (Math.asin(rand() * 2 - 1) * 180) / Math.PI,
  ]);
  const landN = L - SEA;
  const ll = [...pick(eurasia, Math.round(landN * 0.55)), ...pick(land, landN - Math.round(landN * 0.55))];
  const seaEu: [number, number][] = Array.from({ length: SEA }, () => [rand() * 70 - 22, 25 + rand() * 45]);
  const llEu = pick(europe, landN);
  const route = Array.from({ length: R }, (_, i) => routePoint(i / (R - 1)));

  const landInk = hex("#4f3f2e");
  const routeCol = hex("#d2491f");
  const flat = (key: ShapeKey, pts: [number, number][], lon0: number, lat0: number, k: number) => {
    const s = empty(n);
    const put = (i: number, p: [number, number], c: [number, number, number], own: number) => {
      s.pos[i * 3] = (p[0] - lon0) * k;
      s.pos[i * 3 + 1] = (p[1] - lat0) * k;
      s.pos[i * 3 + 2] = (rand() - 0.5) * 0.15;
      s.col.set(c, i * 3);
      s.own[i] = own;
    };
    pts.forEach((p, i) => put(i, p, landInk, OWNER.none));
    seaPts.forEach((p, i) => put(landN + i, p, seaCol, OWNER.none));
    route.forEach((p, i) => put(L + i, p, routeCol, OWNER.route));
    shapes[key] = s;
  };
  const seaCol = hex("#b9cbd6");
  let seaPts = seaEu;
  flat("mapEu", llEu, 14, 46, 0.3);
  seaPts = sea;
  flat("mapRoute", ll, 60, 40, 0.1);

  {
    const s = empty(n);
    const Rg = 3.3;
    const lon0 = (60 * Math.PI) / 180;
    const lat0 = (30 * Math.PI) / 180;
    const put = (i: number, p: [number, number], c: [number, number, number], own: number, lift = 1) => {
      const l = (p[0] * Math.PI) / 180 - lon0;
      const f = (p[1] * Math.PI) / 180;
      const r = Rg * lift;
      s.pos[i * 3] = r * Math.cos(f) * Math.sin(l);
      s.pos[i * 3 + 1] = r * (Math.cos(lat0) * Math.sin(f) - Math.sin(lat0) * Math.cos(f) * Math.cos(l));
      s.pos[i * 3 + 2] = r * (Math.sin(lat0) * Math.sin(f) + Math.cos(lat0) * Math.cos(f) * Math.cos(l));
      s.col.set(c, i * 3);
      s.own[i] = own;
    };
    const sand = hex("#efe1c4");
    ll.forEach((p, i) => put(i, p, sand, OWNER.none));
    sea.forEach((p, i) => put(landN + i, p, hex("#3d5f8f"), OWNER.none, 0.995));
    route.forEach((p, i) => put(L + i, p, hex("#ff7a45"), OWNER.route, 1.012));
    shapes.globe = s;
  }

  return Object.assign(shapes, { n, route: R, order });
}
