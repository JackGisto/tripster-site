"use client";

/**
 * La regia: un'unica timeline GSAP legata allo scroll.
 *
 * Tutto ciò che si muove legge da un solo oggetto `P` (posizioni, fasi del
 * passo, pezzi del camion, mappa). La timeline anima i numeri di `P`; ad ogni
 * aggiornamento `render()` li applica all'SVG e al canvas. Scorrere avanti o
 * indietro produce sempre lo stesso fotogramma.
 */
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { Scene, GROUND } from "./Scene";
import { drawWorld, reachedStop, setMapFont, STOP_AT, type WorldState } from "./world";
import { FLAT_UNTIL } from "@/content/stops";
import {
  BUILD,
  BUILD_START,
  CHANNELS,
  SPONSORS,
  PRESS,
  CHAPTERS,
  EMAIL,
  FILM_CHAPTERS,
  SLATES,
  FILM_END,
  HERO,
  HOURS_PER_DAY,
  LINES,
  MISSION,
  OPENING,
  OUTRO,
  PARTNER_SECTION,
  PEOPLE,
  PROMISE,
  HOTSPOTS,
  STORY_SECTION,
  type ChapterId,
  type Voice,
  type Who,
} from "@/content/story";
import { STOPS, ROUTE_NOTE } from "@/content/stops";
import { asset } from "@/lib/asset";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SocialIcon } from "@/components/ui/social-icon";

/** Lunghezza totale del racconto in unità di timeline; 1 unità ≈ 11vh di scroll. */
const VH_PER_UNIT = 11;

const TRUCK_X = 580;
const J_MEET = 400;
/** Centro dello schermo: lì J e Ali si incontrano. */
const MEET_MID = 810;
const PAIR_GAP = 62;
const DOOR_X = TRUCK_X + 545;

const P = {
  // persone
  jx: MEET_MID - 1080,
  ax: MEET_MID + 1080,
  aliFacing: -1,
  phaseJ: 0,
  phaseA: 0,
  ampJ: 1,
  ampA: 1,
  hold: 0,
  peopleO: 1,
  // mondo
  travel: 0,
  // camion
  truckX: 1750,
  wheel: 0,
  bounce: 0,
  ladderY: 0,
  ladderO: 1,
  fireO: 1,
  fireY: 0,
  blueO: 1,
  decalO: 1,
  cellY: -700,
  cellO: 0,
  winO: 0,
  doorO: 0,
  roofO: 0,
  solarO: 0,
  logoO: 0,
  tyreS: 1,
  lift: 0,
  snorkelO: 0,
  sandO: 0,
  lightbarO: 0,
  // effetti
  birds: 0,
  // 1 = tutto a matita, 0 = a colori
  sketch: 1,
  drive: 0,
  spark: 0,
  sparkX: 300,
  sparkY: -110,
  heart: 0,
  veil: 0,
  // inquadratura
  // quanto l'inquadratura può stringere sul personaggio scelto in ogni scena
  pz: 0.4,
  cam: 1,
  camO: 1,
  mapO: 0,
  mapY: 0,
  mapX: 0,
  starsO: 0,
  // schede delle tappe visibili
  cards: 0,
  // punti da toccare sul camion: A = camion base, B = expedition truck
  hotA: 0,
  hotB: 0,
  // primo piano su J e Ali, e la scelta
  close: 0,
  chooseO: 0,
  // giorni che passano: ogni unità è un giro completo del sole
  day: 0,
};

/** Quanto dura l'apertura (schermo nero, logo, promessa) prima del film. */
const OPEN = 10;

/** Giorni e ore di lavoro sul camion, contati da oggi. */
function useBuildCount() {
  const [n, setN] = useState<{ days: number; hours: number } | null>(null);
  useEffect(() => {
    const start = new Date(`${BUILD_START}T00:00:00`).getTime();
    const days = Math.max(1, Math.floor((Date.now() - start) / 86_400_000) + 1);
    setN({ days, hours: days * HOURS_PER_DAY });
  }, []);
  return n;
}
const fmt = (n: number) => n.toLocaleString("it-IT");

/**
 * Vibrazione "a rotella" mentre si scorre, sui telefoni che la supportano
 * (Android con Chrome, Firefox, Samsung Internet; Safari su iPhone no).
 * Il browser la attiva solo dopo il primo tocco sulla pagina.
 * Spenta per chi chiede movimento ridotto; si può spegnere dalla barra.
 */
function useHaptics() {
  const [supported, setSupported] = useState(false);
  const [on, setOn] = useState(true);
  // Il browser lascia vibrare solo dopo un tocco vero sulla pagina
  // (scorrere non basta): finché non c'è, chiediamo un tocco per iniziare.
  const [armed, setArmed] = useState(true);
  const onRef = useRef(true);
  onRef.current = on;
  useEffect(() => {
    const ok =
      "vibrate" in navigator &&
      window.matchMedia("(pointer: coarse)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setSupported(ok);
    if (!ok) return;
    const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
    if (!ua?.hasBeenActive) {
      setArmed(false);
      const arm = () => {
        // primo tocco: un piccolo saluto, da qui in poi la rotella vibra
        if (onRef.current) navigator.vibrate([15, 60, 15]);
        setArmed(true);
        window.removeEventListener("pointerup", arm);
        window.removeEventListener("keydown", arm);
      };
      window.addEventListener("pointerup", arm);
      window.addEventListener("keydown", arm);
    }
    if (localStorage.getItem("tripster-vibra") === "off") setOn(false);
    let lastY = window.scrollY;
    let acc = 0;
    let lastBuzz = 0;
    const STEP = 56; // px di scroll per ogni "scatto"
    const onScroll = () => {
      const y = window.scrollY;
      acc += Math.abs(y - lastY);
      lastY = y;
      if (acc < STEP) return;
      acc %= STEP;
      const now = performance.now();
      if (onRef.current && now - lastBuzz > 40) {
        lastBuzz = now;
        navigator.vibrate(4);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const buzz = (ms: number | number[]) => {
    if (supported && onRef.current) navigator.vibrate(ms);
  };
  /**
   * Tocco su un pulsante. Su iPhone (iOS 18+) Safari non ha la vibrazione,
   * ma un interruttore nativo <input switch> dà un piccolo colpo quando lo si
   * attiva: lo teniamo nascosto e lo "tocchiamo" noi, solo dopo un tocco vero.
   */
  const tap = (ms = 12) => {
    if (!onRef.current) return;
    if ("vibrate" in navigator && supported) {
      navigator.vibrate(ms);
      return;
    }
    document.getElementById("ios-tap-label")?.click();
  };
  const toggle = () => {
    const next = !onRef.current;
    setOn(next);
    localStorage.setItem("tripster-vibra", next ? "on" : "off");
    if (next) navigator.vibrate(12);
  };
  return { supported, on, armed, buzz, tap, toggle };
}

const WORLD: WorldState = { morph: 0, lon: 9.19, lat: 45.46, zoom: 40, route: 0, labels: 0 };

type Q = (sel: string) => Element;

function rot(el: Element, a: number, cx: number, cy: number) {
  el.setAttribute("transform", `rotate(${a.toFixed(2)} ${cx} ${cy})`);
}

export function Story() {
  const root = useRef<HTMLDivElement>(null);
  const [stop, setStop] = useState(-1);
  const [chapter, setChapter] = useState<ChapterId | "intro">("intro");
  // chi racconta: "noi" finché non si sceglie J o Ali
  const [voice, setVoice] = useState<Voice>("noi");
  const voiceRef = useRef<Voice>("noi");
  voiceRef.current = voice;
  const choose = (v: Voice) => {
    setVoice(v);
  };
  const jump = useRef<(id: ChapterId) => void>(() => {});
  /** Scorrimento automatico: parte, si ferma, si mette in pausa per leggere. */
  const auto = useRef<{ start: () => void; stop: () => void }>({ start: () => {}, stop: () => {} });
  const [autoOn, setAutoOn] = useState(false);
  /** Invito a proseguire quando chi guarda si ferma troppo a lungo. */
  const [nudge, setNudge] = useState<string | null>(null);
  const goNext = useRef<() => void>(() => {});
  /** Il percorso laterale: dove sta ogni capitolo, da 0 (inizio) a 1 (fine pagina). */
  const [marks, setMarks] = useState<{ id: ChapterId; label: string; at: number }[]>([]);
  const railApi = useRef<{ seek: (f: number) => void; end: () => void }>({ seek: () => {}, end: () => {} });
  // punto del camion aperto (null = nessuno)
  const [spot, setSpot] = useState<string | null>(null);
  const haptics = useHaptics();
  // un colpo più deciso a ogni cambio di capitolo
  const buzzRef = useRef(haptics.buzz);
  buzzRef.current = haptics.buzz;
  useEffect(() => {
    if (chapter !== "intro") buzzRef.current([10, 40, 10]);
  }, [chapter]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);

    const q: Q = (sel) => el.querySelector(sel)!;
    const qa = (sel: string) => Array.from(el.querySelectorAll(sel));
    const part = (name: string, scope: ParentNode = el) =>
      scope.querySelector(`[data-part="${name}"]`)!;

    /* ---------- riferimenti all'SVG ---------- */
    const svg = q("svg.scene") as SVGSVGElement;
    const stage = q(".stage") as HTMLElement;
    const canvas = q("canvas.map") as HTMLCanvasElement;
    const ctx = canvas.getContext("2d")!;
    const tiles = {
      clouds: part("clouds"),
      far: part("far"),
      mid: part("mid"),
      near: part("near"),
      road: part("road"),
      grass: part("grass"),
    };
    const jPos = part("j-pos");
    const aPos = part("ali-pos");
    const aFlip = part("ali-flip");
    const clasp = part("clasp");
    const peoplePos = part("people-pos");
    const limbs = (who: string) => {
      const g = part(who);
      return {
        bob: g.querySelector("[data-bob]")!,
        legF: g.querySelector('[data-limb="leg-front"]')!,
        legB: g.querySelector('[data-limb="leg-back"]')!,
        armF: g.querySelector('[data-limb="arm-front"]')!,
        armB: g.querySelector('[data-limb="arm-back"]')!,
      };
    };
    const J = limbs("j");
    const A = limbs("ali");
    const truckPos = part("truck-pos");
    const truckBody = part("body");
    const spins = qa('[data-part="spin"]');
    const tyres = qa('[data-part="tyre"]');
    const T = {
      ladder: part("ladder"),
      fire: part("fire-box"),
      blue: part("bluelight"),
      decal: part("fire-decal"),
      cell: part("cell"),
      windows: part("windows"),
      door: part("door"),
      roof: part("roof"),
      solar: part("solar"),
      logo: part("logo"),
      snorkel: part("snorkel"),
      sand: part("sand-tracks"),
      jerry: part("jerrycans"),
      lightbar: part("lightbar"),
    };
    const camera = part("camera");
    const worldG = part("world");
    const blurDev = part("bgblur-dev");
    const spot = part("spot");
    const focusVeil = q(".focus-vignette") as HTMLElement;
    // F.amt: 0 = racconto a due voci, 1 = con gli occhi di qualcuno; F.side: 0 = J, 1 = Ali
    const F = { amt: 0, side: 0 };
    const birds = part("birds");
    const heart = part("heart");
    const puffs = qa("[data-puff]");
    const motes = qa("[data-mote]");
    const sparks = part("sparks");
    const sparkLines = qa("[data-spark]");
    const veil = q(".veil") as HTMLElement;
    const hsLayer = q(".hotspots") as HTMLElement;
    const chooseEl = q(".choose") as HTMLElement;
    const dayEl = q(".daycount") as HTMLElement;
    const dayNum = q(".daycount b") as HTMLElement;
    const sun = part("sun") as SVGCircleElement;
    const moon = part("moon");
    const duskEl = q(".dusk") as HTMLElement;
    const nightEl = q(".night") as HTMLElement;
    const vb = { x: 0, y: 0, w: 1600, h: 900 };
    const hsNodes = qa(".hs") as HTMLElement[];
    let hsShown: string | null = null;

    {
      const cs = getComputedStyle(document.documentElement);
      setMapFont(cs.getPropertyValue("--font-sans"), cs.getPropertyValue("--font-display"));
    }

    /* ---------- dimensioni ---------- */
    let vw = 0;
    let vh = 0;
    let mapKey = "";
    const fit = () => {
      mapKey = "";
      vw = stage.clientWidth;
      vh = stage.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = vw * dpr;
      canvas.height = vh * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Sugli schermi stretti la scena si allarga in altezza invece di tagliare
      // i lati: il camion deve restare tutto in vista.
      const a = vw / vh;
      if (a >= 1600 / 900) {
        Object.assign(vb, { x: 0, y: 0, w: 1600, h: 900 });
      } else {
        const w = Math.max(1000, Math.min(1600, 900 * a));
        const h = w / a;
        Object.assign(vb, { x: 837 - w / 2, y: GROUND - h * 0.56, w, h });
      }
      svg.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
      render();
    };

    // eslint-disable-next-line prefer-const
    let tl: gsap.core.Timeline | undefined;

    /* ---------- render ---------- */
    let lastStop = -2;
    const walk = (L: typeof J, phase: number, amp: number, hold: number, holdArm: "F" | "B", holdAngle: number, hipY: number) => {
      const s = Math.sin(phase);
      rot(L.legF, s * 26 * amp, 0, hipY);
      rot(L.legB, -s * 26 * amp, 0, hipY);
      const armF = -s * 20 * amp;
      const armB = s * 20 * amp;
      rot(L.armF, holdArm === "F" ? armF + (holdAngle - armF) * hold : armF, 0, -142);
      rot(L.armB, holdArm === "B" ? armB + (holdAngle - armB) * hold : armB, 0, -142);
      L.bob.setAttribute("transform", `translate(0 ${(-Math.abs(Math.cos(phase)) * 4 * amp).toFixed(2)})`);
    };

    const sketchG = part("sketch") as SVGGElement;
    const sketchMix = part("sketch-mix") as SVGFECompositeElement;
    const paper = q(".paper") as HTMLElement;
    let sketchWas = -1;
    const render = () => {
      // dalla matita al colore
      const sk = Math.round(Math.min(Math.max(P.sketch, 0), 1) * 200) / 200;
      if (sk !== sketchWas) {
        sketchWas = sk;
        if (sk <= 0) sketchG.removeAttribute("filter");
        else {
          sketchG.setAttribute("filter", "url(#sketch)");
          sketchMix.setAttribute("k2", String(sk));
          sketchMix.setAttribute("k3", String(1 - sk));
        }
        paper.style.opacity = String(sk);
      }
      // parallasse
      const wrap = (v: number) => -(((v % 1600) + 1600) % 1600);
      // lo sfondo scorre sempre insieme alla pagina, anche quando i
      // personaggi sono fermi: strada ed erba restano legate al camion
      const drift = (tl?.time() ?? 0) * 120;
      tiles.clouds.setAttribute("transform", `translate(${wrap(P.travel * 0.06 + P.birds * 500 + drift * 0.08)} 0)`);
      tiles.far.setAttribute("transform", `translate(${wrap(P.travel * 0.15 + drift * 0.15)} 0)`);
      tiles.mid.setAttribute("transform", `translate(${wrap(P.travel * 0.4 + drift * 0.35)} 0)`);
      tiles.near.setAttribute("transform", `translate(${wrap(P.travel * 0.7 + drift * 0.6)} 0)`);
      tiles.road.setAttribute("transform", `translate(${wrap(P.travel)} 0)`);
      tiles.grass.setAttribute("transform", `translate(${wrap(P.travel * 1.25)} 0)`);

      // persone
      jPos.setAttribute("transform", `translate(${P.jx} 0)`);
      aPos.setAttribute("transform", `translate(${P.ax} 0)`);
      aFlip.setAttribute("transform", `scale(${P.aliFacing} 1)`);
      walk(J, P.phaseJ, P.ampJ, P.hold, "F", -36, -86);
      walk(A, P.phaseA, P.ampA, P.hold, "B", 36, -90);
      clasp.setAttribute("transform", `translate(${P.jx + 33} 0)`);
      clasp.setAttribute("opacity", String(P.hold > 0.9 ? 1 : 0));
      (peoplePos as SVGGElement).style.opacity = String(P.peopleO);
      const hp = Math.sin(Math.PI * Math.min(Math.max(P.heart, 0), 1));
      heart.setAttribute(
        "transform",
        `translate(${P.jx + 33} ${-118 - P.heart * 40}) scale(${(0.6 + hp * 0.9).toFixed(3)})`,
      );
      heart.setAttribute("opacity", hp.toFixed(3));

      // uccelli
      const bx = -200 + P.birds * 2300;
      birds.setAttribute(
        "transform",
        `translate(${bx} ${240 + Math.sin(P.birds * 18) * 16}) scale(1 ${(0.7 + Math.abs(Math.sin(P.birds * 260)) * 0.5).toFixed(2)})`,
      );

      // il sole fa il suo arco, la luna quello opposto; tramonto e notte
      const th = Math.PI * 0.15 + P.day * Math.PI * 2;
      const acx = vb.x + vb.w / 2;
      const rx = vb.w * 0.44;
      const hy = 640;
      const sunY = Math.sin(th);
      sun.setAttribute("cx", (acx - rx * Math.cos(th)).toFixed(1));
      sun.setAttribute("cy", (hy - 400 * sunY).toFixed(1));
      moon.setAttribute(
        "transform",
        `translate(${(acx + rx * Math.cos(th)).toFixed(1)} ${(hy + 400 * sunY).toFixed(1)})`,
      );
      const vis = P.camO * (1 - P.close);
      const dusk = Math.max(0, 1 - Math.abs(sunY) / 0.35);
      duskEl.style.opacity = (dusk * 0.45 * vis).toFixed(3);
      const night = Math.min(1, Math.max(0, -sunY * 2.2)) * vis;
      nightEl.style.opacity = (night * 0.5).toFixed(3);
      // di notte i testi sul cielo diventano chiari
      stage.style.setProperty("--night", night.toFixed(3));

      // camion
      const bump = Math.sin(P.wheel * 0.09) * P.bounce;
      truckPos.setAttribute("transform", `translate(${P.truckX} ${GROUND + 6})`);
      truckBody.setAttribute("transform", `translate(0 ${(-P.lift + bump).toFixed(2)})`);
      spins.forEach((s, i) => rot(s, P.wheel, i === 0 ? 170 : 590, -52));
      tyres.forEach((t, i) => {
        const cx = i === 0 ? 170 : 590;
        const grow = 52 * (P.tyreS - 1);
        t.setAttribute("transform", `translate(${cx} ${-52 - grow}) scale(${P.tyreS}) translate(${-cx} 52)`);
      });
      // fumo dallo scarico e polvere dalle ruote: legati al giro delle ruote
      const cyc = -P.wheel * 0.012;
      puffs.forEach((c, k) => {
        const t = (((cyc + k / puffs.length) % 1) + 1) % 1;
        c.setAttribute("cx", (10 - t * 130).toFixed(1));
        c.setAttribute("cy", (-100 - t * 50).toFixed(1));
        c.setAttribute("r", (6 + t * 18).toFixed(1));
        c.setAttribute("opacity", (P.drive * (1 - t) * 0.65).toFixed(3));
      });
      motes.forEach((c, k) => {
        const t = (((cyc * 1.3 + k / motes.length) % 1) + 1) % 1;
        c.setAttribute("cx", (120 - t * 190).toFixed(1));
        c.setAttribute("cy", (-8 - t * 36).toFixed(1));
        c.setAttribute("r", (8 + t * 22).toFixed(1));
        c.setAttribute("opacity", (P.drive * (1 - t) * 0.55).toFixed(3));
      });

      // scintille del cantiere
      const now = tl ? tl.time() : 0;
      sparks.setAttribute("transform", `translate(${P.sparkX} ${P.sparkY})`);
      (sparks as SVGGElement).style.opacity = String(P.spark * (0.6 + 0.4 * Math.abs(Math.sin(now * 23))));
      sparkLines.forEach((l, k) => {
        const a = ((k * 45 + now * 160) * Math.PI) / 180;
        const len = 18 + (Math.sin(now * 41 + k * 1.7) + 1) * 20;
        l.setAttribute("x1", (Math.cos(a) * 6).toFixed(1));
        l.setAttribute("y1", (Math.sin(a) * 6).toFixed(1));
        l.setAttribute("x2", (Math.cos(a) * len).toFixed(1));
        l.setAttribute("y2", (Math.sin(a) * len).toFixed(1));
      });

      const op = (e: Element, v: number) => ((e as SVGGElement).style.opacity = String(v));
      T.ladder.setAttribute("transform", `translate(0 ${P.ladderY})`);
      op(T.ladder, P.ladderO);
      T.fire.setAttribute("transform", `translate(0 ${P.fireY})`);
      op(T.fire, P.fireO);
      op(T.blue, P.blueO);
      op(T.decal, P.decalO);
      T.cell.setAttribute("transform", `translate(0 ${P.cellY})`);
      op(T.cell, P.cellO);
      op(T.windows, P.winO);
      op(T.door, P.doorO);
      op(T.roof, P.roofO);
      op(T.solar, P.solarO);
      op(T.logo, P.logoO);
      op(T.snorkel, P.snorkelO);
      op(T.sand, P.sandO);
      op(T.jerry, P.sandO);
      op(T.lightbar, P.lightbarO);

      // punti da toccare: seguono il camion sullo schermo
      const hsPhase = P.hotA > 0.05 ? "base" : P.hotB > 0.05 ? "expedition" : null;
      hsLayer.style.opacity = (hsPhase === "base" ? P.hotA : P.hotB).toFixed(3);
      hsLayer.style.visibility = hsPhase ? "visible" : "hidden";
      if (hsPhase) {
        const m = (truckBody as SVGGraphicsElement).getScreenCTM();
        const box = stage.getBoundingClientRect();
        hsNodes.forEach((n, i) => {
          const h = HOTSPOTS[i];
          const on = h.phase === hsPhase;
          n.style.display = on ? "" : "none";
          if (!on || !m) return;
          const x = m.a * h.x + m.c * h.y + m.e - box.left;
          const y = m.b * h.x + m.d * h.y + m.f - box.top;
          n.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
          n.dataset.side = x > box.width * 0.55 ? "left" : "right";
        });
      }
      if (hsShown !== hsPhase) setSpot(null);
      hsShown = hsPhase;

      // inquadratura: zoom indietro centrato sul camion
      const fx = P.truckX + 358;
      const fy = GROUND - 200;
      // ...e prima ancora, l'avvicinamento a chi racconta
      const f = F.amt * P.pz;
      const px = P.jx + (P.ax - P.jx) * F.side;
      const py = GROUND - 90;
      const z = 1 + f;
      const tx = px + (820 - px) * f * 0.9;
      // primo piano: J e Ali vengono verso lo schermo
      const c = P.close;
      const mx = (P.jx + P.ax) / 2;
      const my = GROUND - 88;
      const wideScr = vb.w / vb.h > 1.3;
      const cz = 1 + c * (wideScr ? 1.7 : 1.5);
      const cx = mx + (vb.x + vb.w / 2 - mx) * c;
      const cy = my + (vb.y + vb.h * (wideScr ? 0.52 : 0.42) - my) * c;
      camera.setAttribute(
        "transform",
        `translate(${fx} ${fy}) scale(${P.cam}) translate(${-fx} ${-fy}) ` +
          `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${cz.toFixed(4)}) translate(${-mx.toFixed(1)} ${-my}) ` +
          `translate(${tx.toFixed(1)} ${py}) scale(${z.toFixed(4)}) translate(${-px.toFixed(1)} ${-py})`,
      );
      chooseEl.style.opacity = P.chooseO.toFixed(3);
      chooseEl.style.visibility = P.chooseO > 0.02 ? "visible" : "hidden";

      // il conto dei giorni, mentre il sole gira sul camion in viaggio
      const dOn = P.day > 0.03 && P.day < 1.97 ? Math.min(1, P.day / 0.15, (2 - P.day) / 0.15) : 0;
      const dVis = dOn * P.camO * (1 - P.veil);
      dayEl.style.opacity = dVis.toFixed(3);
      dayEl.style.visibility = dVis > 0.01 ? "visible" : "hidden";
      const dn = String(Math.min(2, Math.floor(P.day) + 1));
      if (dayNum.textContent !== dn) dayNum.textContent = dn;
      chooseEl.style.pointerEvents = P.chooseO > 0.5 ? "auto" : "none";
      const blur = Math.max(f * 9, c * 4);
      if (blur > 0.05) {
        blurDev.setAttribute("stdDeviation", blur.toFixed(2));
        worldG.setAttribute("filter", "url(#bgblur)");
      } else worldG.removeAttribute("filter");
      spot.setAttribute("transform", `translate(${px.toFixed(1)} 0)`);
      spot.setAttribute("opacity", Math.min(1, f * 3).toFixed(3));
      const dimJ = F.amt * F.side;
      const dimA = F.amt * (1 - F.side);
      (jPos as SVGGElement).style.opacity = String(1 - dimJ * 0.4);
      (aPos as SVGGElement).style.opacity = String(1 - dimA * 0.4);
      for (const [g, d] of [[jPos, dimJ], [aPos, dimA]] as const) {
        if (d > 0.5) g.setAttribute("filter", "url(#dimmed)");
        else g.removeAttribute("filter");
      }
      focusVeil.style.opacity = Math.min(1, Math.max(f * 2.2, c * 0.8)).toFixed(3);
      (svg as SVGSVGElement).style.opacity = String(P.camO);

      // nuvole davanti all'obiettivo mentre l'inquadratura sale
      // nuvole davanti all'obiettivo mentre l'inquadratura sale
      const vv = Math.min(Math.max(P.veil, 0), 1);
      veil.style.opacity = Math.sin(Math.PI * vv).toFixed(3);
      veil.style.transform = `translateY(${(-70 + 140 * vv).toFixed(1)}vh)`;

      // mappa
      canvas.style.opacity = String(P.mapO);
      canvas.style.transform = `translate(${P.mapX}vw, ${P.mapY}vh)`;
      // ridisegna il mondo solo quando cambia qualcosa: meno lavoro per il telefono
      if (P.mapO > 0.001 && vw > 0) {
        const key = `${vw}x${vh}|${WORLD.morph.toFixed(4)}|${WORLD.lon.toFixed(3)}|${WORLD.lat.toFixed(3)}|${WORLD.zoom.toFixed(4)}|${WORLD.route.toFixed(5)}|${WORLD.labels.toFixed(3)}`;
        if (key !== mapKey) {
          mapKey = key;
          drawWorld(ctx, vw, vh, WORLD);
        }
      }
      (q(".stars") as HTMLElement).style.opacity = String(P.starsO);

      const s = P.mapO > 0.5 && P.cards > 0.5 ? reachedStop(WORLD.route) : -1;
      if (s !== lastStop) {
        lastStop = s;
        setStop(s);
      }
    };

    /* ---------- timeline ---------- */
    // `tl` è la regia completa: apertura + film. Il film ha i suoi tempi
    // interni e viene inserito dopo l'apertura.
    tl = gsap.timeline({ defaults: { ease: "none" }, onUpdate: render });
    const film = gsap.timeline({ defaults: { ease: "none" } });
    const capOn = (t: gsap.core.Timeline) => (sel: string, at: number, hold: number) => {
      const node = q(sel);
      t.fromTo(node, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1.2, ease: "power2.out" }, at);
      if (hold > 0) t.to(node, { autoAlpha: 0, y: -40, duration: 1, ease: "power2.in" }, at + 1.2 + hold);
    };
    const cap = capOn(film);
    const sky = (at: number, dur: number, top: string, bottom: string) =>
      film.to(stage, { "--sky-top": top, "--sky-bottom": bottom, duration: dur }, at);

    /* --- apertura: schermo nero, tre righe, poi l'alba --- */
    tl.addLabel("intro", 0);
    tl.to(".scroll-cue", { autoAlpha: 0, duration: 0.6 }, 0.3);
    tl.fromTo(".op-2", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 0.5);
    tl.fromTo(".op-3", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 1.3);
    tl.to(".opening", { autoAlpha: 0, duration: 1.6, ease: "power1.inOut" }, 2.6);
    tl.fromTo(".hero", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1.4, ease: "power2.out" }, 3.2);
    tl.to(".hero", { autoAlpha: 0, y: -60, duration: 1.4, ease: "power1.in" }, 6.2);
    // la promessa: tre numeri
    tl.fromTo(".promise", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1.2, ease: "power2.out" }, 7.4);
    tl.to(".promise", { autoAlpha: 0, y: -40, duration: 1, ease: "power2.in" }, 12.2);

    /* --- il film --- */
    sky(0, 8, "#f6c99a", "#fbe7c9");
    // i giorni passano mentre si scorre, fino a quando il camion parte
    film.to(P, { birds: 1, duration: 40 }, 0);

    // 5 — J e Ali si vengono incontro
    film.addLabel("noi", 5);
    cap(".cap-intro", 5, 10);
    // entrano in scena nello stesso istante, uno per lato, e si fermano al centro
    film.to(P, { jx: MEET_MID - 75, phaseJ: 34, duration: 10 }, 4);
    film.to(P, { ax: MEET_MID + 75, phaseA: 34, duration: 10 }, 4);
    film.to(P, { ampJ: 0, ampA: 0, duration: 0.8 }, 13.4);
    // si girano, si avvicinano, si prendono per mano
    film.to(P, { aliFacing: 1, duration: 1, ease: "power2.inOut" }, 14.4);
    film.to(P, { jx: MEET_MID - PAIR_GAP / 2, duration: 1.4, ease: "power2.inOut" }, 14.6);
    film.to(P, { ax: MEET_MID + PAIR_GAP / 2, duration: 1.4, ease: "power2.inOut" }, 14.6);
    film.to(P, { hold: 1, duration: 1.2, ease: "power2.inOut" }, 15.4);
    film.to(P, { heart: 1, duration: 2.4, ease: "power1.out" }, 16.4);
    sky(14, 10, "#9fd0ea", "#e7f3f6");

    // 18 — camminano insieme, il mondo scorre
    film.to(P, { ampJ: 1, ampA: 1, duration: 1 }, 18);
    film.to(P, { travel: 2600, phaseJ: 34 + 40, phaseA: 34 + 40, duration: 12 }, 18);
    // camminando tornano verso sinistra, per lasciare la scena al camion
    film.to(P, { jx: J_MEET, ax: J_MEET + PAIR_GAP, duration: 9, ease: "power1.inOut" }, 19);
    film.to(P, { ampJ: 0, ampA: 0, duration: 1 }, 29.5);
    cap(".cap-before", 21, 2.5);
    cap(".cap-idea", 25.4, 5.4);

    // 30 — arriva il camion, con la sua scheda
    film.addLabel("camion", 30);
    film.to(P, { pz: 0.12, duration: 3, ease: "power1.inOut" }, 29);
    film.to(P, { pz: 0, duration: 2, ease: "power1.inOut" }, 62);
    film.to(P, { truckX: TRUCK_X, wheel: -900, duration: 5, ease: "power2.out" }, 30);
    film.fromTo(P, { drive: 0 }, { drive: 1, duration: 0.5, immediateRender: false }, 30);
    film.to(P, { drive: 0, duration: 1.5 }, 33.5);
    cap(".cap-truck", 33, 0);

    // 40 — la trasformazione
    film.to(P, { ladderY: -260, ladderO: 0, duration: 2, ease: "power2.in" }, 40.5);
    film.to(P, { blueO: 0, decalO: 0, duration: 1 }, 41);
    film.to(P, { fireY: 260, fireO: 0, duration: 2.2, ease: "power2.in" }, 42);
    cap(".cap-build-0", 40, 3.5);
    const weld = (at: number, x: number, y: number, dur: number) => {
      film.set(P, { sparkX: x, sparkY: y }, at);
      film.to(P, { spark: 1, duration: 0.3 }, at);
      film.to(P, { spark: 0, duration: 0.3 }, at + dur);
    };
    weld(40.2, 470, -330, 1.4);
    weld(42.4, 250, -100, 1.6);
    weld(48, 120, -104, 1.6);
    weld(51.4, 380, -280, 1.2);
    weld(53.2, 200, -392, 1.2);
    weld(56.6, 590, -52, 1.4);
    film.to(P, { cellO: 1, duration: 0.4 }, 45.6);
    film.to(P, { cellY: 0, duration: 2.4, ease: "bounce.out" }, 45.6);
    film.to(P, { doorO: 1, duration: 0.8 }, 48.2);
    cap(".cap-build-1", 45.2, 3.6);
    film.to(P, { winO: 1, duration: 1 }, 51);
    film.to(P, { roofO: 1, duration: 1 }, 52);
    film.to(P, { solarO: 1, duration: 1 }, 53);
    cap(".cap-build-2", 50.6, 3.6);
    film.to(P, { tyreS: 1.2, lift: 16, duration: 2, ease: "back.out(2)" }, 56.4);
    film.to(P, { snorkelO: 1, sandO: 1, duration: 1 }, 57.4);
    film.to(P, { lightbarO: 1, logoO: 1, duration: 1 }, 58.4);
    cap(".cap-build-3", 56, 3.8);
    sky(52, 10, "#86c4e6", "#f4ecd9");

    // 62 — il contatore del cantiere, mentre salgono a bordo
    film.to(P, { ampJ: 1, ampA: 1, duration: 0.6 }, 62);
    film.to(P, { jx: DOOR_X - PAIR_GAP, ax: DOOR_X, phaseJ: 74 + 30, phaseA: 74 + 30, duration: 5 }, 62);
    film.to(P, { peopleO: 0, duration: 0.8 }, 66.6);
    cap(".cap-counter", 61.6, 4.6);

    // 68 — si parte: la missione
    film.addLabel("missione", 68);
    film.to(P, { bounce: 2.5, drive: 1, duration: 1 }, 68);
    film.to(P, { travel: 2600 + 20000, wheel: -900 - 10000, duration: 28, ease: "power1.in" }, 68);
    // si viaggia: da qui il sole gira, i giorni passano (2 giorni sulla strada)
    film.to(P, { day: 2, duration: 22 }, 68.5);
    cap(".cap-go", 68.2, 2.6);
    cap(".cap-mission", 72.6, 8);
    sky(68, 8, "#f2a36b", "#fbe0b8");

    // 82 — l'inquadratura si allontana e diventa mappa
    film.addLabel("percorso", 82.5);
    film.to(P, { cam: 0.12, duration: 5, ease: "power2.in" }, 81);
    film.to(P, { camO: 0, duration: 1.6 }, 84.2);
    film.to(P, { mapO: 1, duration: 1.6 }, 84);
    film.to(P, { veil: 1, duration: 4, ease: "power1.inOut" }, 82.8);
    film.to(WORLD, { zoom: 9, duration: 3, ease: "power2.out" }, 84);
    film.to(WORLD, { labels: 1, duration: 1 }, 87);
    film.to(P, { cards: 1, duration: 0.5 }, 87);
    sky(85, 3, "#cfe0e6", "#cfe0e6");

    // 87 — verso est, fino alla sosta in Australia, sulla mappa piatta
    film.to(WORLD, { route: STOP_AT[FLAT_UNTIL], duration: 12, ease: "power1.inOut" }, 87);
    film.to(WORLD, { zoom: 2.3, lon: 82, lat: 6, duration: 11, ease: "power1.inOut" }, 87);

    // 100 — la mappa si arrotola nel globo, la rotta attraversa il Pacifico
    film.to(WORLD, { morph: 1, zoom: 1, lat: -5, lon: 140, duration: 5, ease: "power2.inOut" }, 100);
    film.to(WORLD, { labels: 0, duration: 1 }, 100);
    sky(100, 5, "#0e1a2b", "#1d2c44");
    film.to(P, { starsO: 1, duration: 3 }, 102);
    film.to(WORLD, { route: 1, duration: 11, ease: "power1.inOut" }, 105);
    film.to(WORLD, { lon: 255, lat: 12, duration: 11, ease: "power1.inOut" }, 105);
    film.to(P, { cards: 0, duration: 0.5 }, 116.5);

    // 117 — la rotta intera, il globo gira
    const wide = () => (window.innerWidth / window.innerHeight > 1.2 ? 18 : 0);
    const narrow = () => (window.innerWidth / window.innerHeight < 0.8 ? -14 : 0);
    film.to(P, { mapX: wide, mapY: narrow, duration: 3, ease: "power2.inOut" }, 116.5);
    film.to(WORLD, { lon: 255 + 220, duration: 14 }, 117);
    cap(".cap-world", 117.5, 6.8);

    // 124 — il mondo si allontana: si chiude il film
    film.to(P, { mapX: 0, duration: 4, ease: "power2.inOut" }, 124);
    film.to(WORLD, { zoom: 0.6, duration: 5, ease: "power2.inOut" }, 124);
    film.to(P, { mapY: -20, duration: 5, ease: "power2.inOut" }, 124);
    film.fromTo(".film-end", { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 3, ease: "power2.out" }, 126);
    film.to({}, { duration: 3 }, 129);

    // dalla matita al colore: il disegno prende colore mentre il camion prende forma
    film.to(P, { sketch: 0.75, duration: 3 }, 30);
    film.to(P, { sketch: 0.55, duration: 2 }, 40.5);
    film.to(P, { sketch: 0.4, duration: 2 }, 45.6);
    film.to(P, { sketch: 0.25, duration: 2 }, 51);
    film.to(P, { sketch: 0.1, duration: 2 }, 56.4);
    film.to(P, { sketch: 0, duration: 3, ease: "power1.inOut" }, 62);

    // regia: bande da cinema per tutto il film, un sottotitolo a ogni scena
    tl.fromTo(stage, { "--bars": 0 }, { "--bars": 1, duration: 2.4, ease: "power2.inOut" }, 2.6);
    const slate = (id: string, at: number) => {
      const node = q(`.slate-${id}`);
      film.fromTo(node, { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: 1, ease: "power2.out" }, at);
      film.to(node, { autoAlpha: 0, duration: 0.8 }, at + 4.2);
    };
    slate("noi", 5);
    slate("camion", 30);
    slate("missione", 68);
    slate("percorso", 82.8);
    // sulla mappa le bande si stringono, per lasciare spazio alla rotta
    film.to(stage, { "--bars": 0.4, duration: 2, ease: "power2.inOut" }, 84);
    // sul finale le bande si allargano, come prima dei titoli di coda
    film.to(stage, { "--bars": 1.3, duration: 4, ease: "power2.inOut" }, 124);

    // più tempo per esplorare il camion: tutto ciò che viene dopo slitta
    // più strada prima di salire tra le nuvole, per vedere passare i giorni
    film.shiftChildren(10, true, 80);
    film.shiftChildren(4, true, 39.5);
    // ...e di nuovo a trasformazione finita, per l'expedition truck
    film.shiftChildren(5, true, 63.4);
    film.to(P, { hotA: 1, duration: 0.8 }, 34.4);
    film.to(P, { hotA: 0, duration: 0.6 }, 42.8);
    film.to(P, { hotB: 1, duration: 0.8 }, 63.2);
    film.to(P, { hotB: 0, duration: 0.6 }, 69.6);
    film.to(".cap-truck", { autoAlpha: 0, y: -40, duration: 1, ease: "power2.in" }, 42.6);

    // J e Ali si avvicinano allo schermo: si sceglie con chi viaggiare
    film.shiftChildren(8, true, 17.9);
    film.to(P, { close: 1, duration: 2.2, ease: "power2.inOut" }, 17.2);
    film.to(P, { chooseO: 1, duration: 0.8 }, 19.2);
    film.to(P, { chooseO: 0, duration: 0.6 }, 24.6);
    film.to(P, { close: 0, duration: 2.2, ease: "power2.inOut" }, 24.8);

    tl.add(film, OPEN);
    for (const [name, at] of Object.entries(film.labels)) tl.addLabel(name, OPEN + at);

    const total = tl.duration();
    const tlx = tl;
    (q(".track") as HTMLElement).style.height = `${total * VH_PER_UNIT + 100}vh`;

    /* ---------- scroll ---------- */
    // Scroll morbido, tranne per chi ha chiesto al sistema di ridurre il movimento.
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // il freno automatico (più sotto) guarda ogni gesto prima di Lenis
    let brakeHook: (d: { deltaY: number; event: WheelEvent | TouchEvent }) => boolean = () => true;
    const lenis = reduce
      ? null
      : new Lenis({
          lerp: 0.075,
          // anche il touch passa da Lenis, così il freno vale pure sul telefono
          syncTouch: true,
          virtualScroll: (d) => brakeHook(d),
        });
    const raf = (t: number) => {
      lenis?.raf(t * 1000);
      // il focus segue la scelta con dolcezza, anche senza scorrere
      const target = voiceRef.current === "noi" ? 0 : 1;
      const side = voiceRef.current === "ali" ? 1 : voiceRef.current === "j" ? 0 : F.side;
      const da = (target - F.amt) * 0.05;
      const ds = (side - F.side) * 0.06;
      if (Math.abs(da) > 1e-4 || Math.abs(ds) > 1e-4) {
        F.amt += da;
        F.side += ds;
        render();
      }
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const st = ScrollTrigger.create({
      trigger: q(".track"),
      start: "top top",
      end: "bottom bottom",
      animation: tlx,
      // la scena insegue lo scroll con un piccolo ritardo: quando ti fermi, "scivola" ancora un attimo
      scrub: reduce ? true : 1.1,
      onUpdate: (self) => {
        (q(".progress span") as HTMLElement).style.transform = `scaleX(${self.progress})`;
        const t = self.progress * total;
        let current: ChapterId | "intro" = "intro";
        for (const id of FILM_CHAPTERS) if (t >= tlx.labels[id] - 0.5) current = id;
        if (self.progress < 0.995) setChapter(current);
      },
    });
    lenis?.on("scroll", ScrollTrigger.update);

    // dopo il film: sezioni normali, ognuna accende il suo capitolo
    const after = CHAPTERS.filter((c) => !FILM_CHAPTERS.includes(c.id)).map((c) =>
      ScrollTrigger.create({
        trigger: `#${c.id}`,
        start: "top 55%",
        end: "bottom 55%",
        onToggle: (self) => self.isActive && setChapter(c.id),
        onLeaveBack: () => c.id === "racconto" && setChapter("percorso"),
      }),
    );

    jump.current = (id) => {
      if (!FILM_CHAPTERS.includes(id)) {
        const node = document.getElementById(id)!;
        if (lenis) lenis.scrollTo(node, { duration: 2.2, offset: -60 });
        else node.scrollIntoView();
        return;
      }
      const target = st.start + ((tlx.labels[id] + 0.6) / total) * (st.end - st.start);
      if (lenis) lenis.scrollTo(target, { duration: 2.2 });
      else window.scrollTo({ top: target });
    };

    /* ---------- scorrimento automatico ---------- */
    // Le soste: ogni didascalia quando è tutta visibile, la scelta tra J e
    // Ali, i punti sul camion, ogni tappa del percorso. Si calcolano dalla
    // timeline già montata, così restano giuste anche se i tempi cambiano.
    const readMs = (el: Element | null) => {
      const n = (el as HTMLElement | null)?.innerText?.length ?? 0;
      return Math.min(9000, Math.max(3200, 1800 + n * 42));
    };
    const pauses: { t: number; ms: number }[] = [
      { t: 2.2, ms: 3200 },
      { t: 4.8, ms: readMs(q(".hero")) },
      { t: 8.8, ms: readMs(q(".promise")) },
    ];
    for (const tw of film.getChildren(false, true, false) as gsap.core.Tween[]) {
      const v = tw.vars as Record<string, unknown>;
      const at = OPEN + tw.startTime();
      const el = (tw.targets() as unknown[])[0];
      if (v.autoAlpha === 1 && el instanceof Element && el.classList.contains("cap"))
        pauses.push({ t: at + 1.3, ms: readMs(el) });
      else if (v.autoAlpha === 1 && el instanceof Element && el.classList.contains("film-end"))
        pauses.push({ t: at + 3, ms: 4000 });
      else if (el === P && v.chooseO === 1) pauses.push({ t: at + 0.9, ms: 5000 });
      else if (el === P && (v.hotA === 1 || v.hotB === 1)) pauses.push({ t: at + 0.9, ms: 6500 });
      else if (el === WORLD && typeof v.route === "number") {
        // in quale istante la linea raggiunge ogni tappa?
        const ease = gsap.parseEase((v.ease as string) || "none");
        const from = v.route === 1 ? STOP_AT[FLAT_UNTIL] : 0;
        const to = v.route as number;
        STOP_AT.forEach((r, i) => {
          if (i === 0 || r <= from + 1e-6 || r > to + 1e-6) return;
          const goal = (r - from) / (to - from);
          let lo = 0;
          let hi = 1;
          for (let k = 0; k < 30; k++) {
            const mid = (lo + hi) / 2;
            if (ease(mid) < goal) lo = mid;
            else hi = mid;
          }
          pauses.push({ t: at + hi * tw.duration() + 0.2, ms: 3400 });
        });
      }
    }
    pauses.sort((a, b) => a.t - b.t);
    const timeToY = (t: number) => st.start + (t / total) * (st.end - st.start);
    const yToTime = (y: number) => ((y - st.start) / (st.end - st.start)) * total;

    let autoRun = 0;
    let autoTimer = 0;
    const glide = (y: number, seconds: number, done: () => void) => {
      if (lenis) {
        lenis.scrollTo(y, {
          duration: seconds,
          // partenza e arrivo morbidi: niente scatti
          easing: (x: number) => -(Math.cos(Math.PI * x) - 1) / 2,
          force: true,
          onComplete: done,
        });
      } else {
        window.scrollTo({ top: y });
        autoTimer = window.setTimeout(done, 200);
      }
    };
    const stopAuto = () => {
      if (!autoRun) return;
      autoRun = 0;
      clearTimeout(autoTimer);
      if (lenis) lenis.scrollTo(lenis.animatedScroll, { immediate: true, force: true });
      setAutoOn(false);
    };
    const afterIds = CHAPTERS.filter((c) => !FILM_CHAPTERS.includes(c.id)).map((c) => c.id);
    const startAuto = () => {
      const run = ++autoRun;
      setAutoOn(true);
      const step = () => {
        if (run !== autoRun) return;
        const y = lenis ? lenis.animatedScroll : window.scrollY;
        const now = yToTime(y);
        const next = pauses.find((p) => p.t > now + 0.25);
        if (next) {
          // circa due unità di racconto al secondo, mai troppo di corsa
          const secs = Math.min(9, Math.max(1.4, (next.t - now) / 2.1));
          glide(timeToY(next.t), secs, () => {
            if (run !== autoRun) return;
            autoTimer = window.setTimeout(step, next.ms + 900);
          });
          return;
        }
        // finito il film: le sezioni sotto, una alla volta
        const id = afterIds.find((a) => {
          const el = document.getElementById(a);
          return el && el.getBoundingClientRect().top > 80;
        });
        if (!id) return stopAuto();
        const el = document.getElementById(id)!;
        const target = y + el.getBoundingClientRect().top - 60;
        glide(target, 2.4, () => {
          if (run !== autoRun) return;
          autoTimer = window.setTimeout(step, id === afterIds[afterIds.length - 1] ? 0 : 7000);
        });
      };
      step();
    };
    auto.current = { start: startAuto, stop: stopAuto };
    // Basta un gesto per riprendere il controllo.
    const takeOver = (e: Event) => {
      if (!autoRun) return;
      const t = e.target as Element | null;
      if (t?.closest?.(".autoplay, .auto-start, .choose, .hotspots, .who, .buzz")) return;
      if (e instanceof KeyboardEvent && !["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "Home", "End"].includes(e.key))
        return;
      stopAuto();
    };
    const opts = { passive: true, capture: true } as const;
    window.addEventListener("wheel", takeOver, opts);
    window.addEventListener("touchstart", takeOver, opts);
    window.addEventListener("keydown", takeOver, opts);

    /* ---------- freno automatico ---------- */
    // Si scorre liberamente come sempre. Solo se qualcuno scorre di fretta
    // (rotella lanciata, trackpad, swipe veloce) entra il freno: la corsa
    // rallenta dolcemente e si ferma al prossimo passo del racconto, invece
    // di arrivare in fondo in un attimo. Le sezioni dopo il film sono libere.
    const steps = [0, ...pauses.map((p) => p.t)];
    let braking = false;
    let holdQuiet = false;
    let brakeRun = 0;
    let lastEvt = 0;
    const recent: { t: number; d: number }[] = [];
    const nowY = () => (lenis ? lenis.animatedScroll : window.scrollY);
    const inFilm = (dir: number) => {
      const y = nowY();
      return dir > 0 ? y < st.end - 4 : y <= st.end + 4;
    };
    const brake = (dir: number) => {
      const now = yToTime(nowY());
      let y: number;
      if (dir > 0) {
        const next = steps.find((t) => t > now + 0.6);
        if (next === undefined) return false;
        y = timeToY(next);
      } else {
        const prev = [...steps].reverse().find((t) => t < now - 0.6);
        if (prev === undefined) return false;
        y = timeToY(prev);
      }
      braking = true;
      holdQuiet = true;
      const run = ++brakeRun;
      const dist = Math.abs(y - nowY()) / window.innerHeight;
      const secs = Math.min(2.4, Math.max(1, dist * 0.9));
      const done = () => {
        if (run === brakeRun) braking = false;
      };
      window.setTimeout(done, secs * 1000 + 300);
      if (lenis) {
        // parte alla velocità che aveva e frena fino a fermarsi: niente scatti
        lenis.scrollTo(y, {
          duration: secs,
          easing: (x: number) => 1 - (1 - x) ** 3,
          force: true,
          onComplete: done,
        });
      }
      return true;
    };
    brakeHook = (d) => {
      const e = d.event;
      if (autoRun || reduce) return true;
      const dy = d.deltaY;
      const dir = Math.sign(dy);
      const t = performance.now();
      const gap = t - lastEvt;
      lastEvt = t;
      const swallow = () => {
        if (e.cancelable) e.preventDefault();
        return false;
      };
      // durante la frenata, e finché lo stesso gesto continua, si ignora il resto
      if (braking) return swallow();
      if (holdQuiet) {
        if (gap < 220 && e.type !== "touchstart") return swallow();
        holdQuiet = false;
        recent.length = 0;
      }
      if (!dir || e.type === "touchstart") return true;
      if (!inFilm(dir) && !(dir < 0 && lenis && lenis.targetScroll + dy < st.end)) return true;
      // quanta strada vuole fare il gesto in un quarto di secondo?
      recent.push({ t, d: dy });
      while (recent.length && t - recent[0].t > 250) recent.shift();
      const sum = Math.abs(recent.reduce((a, r) => a + r.d, 0));
      const isWheel = e.type === "wheel";
      // al distacco del dito Lenis lancerebbe una corsa di velocità^1.7 pixel
      const fling =
        e.type === "touchend" && !!lenis && Math.abs(lenis.velocity) ** 1.7 > window.innerHeight * 0.9;
      const fast = fling || sum > window.innerHeight * (isWheel ? 0.9 : 1.1);
      if (fast && brake(dir)) return swallow();
      return true;
    };

    /* ---------- invito a proseguire ---------- */
    // Se chi guarda resta fermo nel film, dopo qualche secondo compare un
    // invito con il nome del capitolo che lo aspetta. Toccandolo si va avanti.
    let idleTimer = 0;
    const nextLabel = () => {
      const now = yToTime(nowY());
      for (const c of CHAPTERS) {
        const at = FILM_CHAPTERS.includes(c.id) ? tlx.labels[c.id] : undefined;
        if (at !== undefined && at > now + 0.5) return c.label;
      }
      return CHAPTERS.find((c) => !FILM_CHAPTERS.includes(c.id))?.label ?? "";
    };
    const armIdle = () => {
      setNudge(null);
      clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        if (autoRun || braking || P.chooseO > 0.1 || P.hotA > 0.1 || P.hotB > 0.1) return armIdle();
        if (nowY() >= st.end - 4) return;
        setNudge(nextLabel());
      }, 5000);
    };
    goNext.current = () => {
      setNudge(null);
      const now = yToTime(nowY());
      const next = steps.find((t) => t > now + 0.6);
      if (next === undefined) return;
      const secs = Math.min(3, Math.max(1.4, (next - now) / 2.4));
      glide(timeToY(next), secs, armIdle);
    };
    lenis?.on("scroll", armIdle);
    if (!lenis) window.addEventListener("scroll", armIdle, { passive: true });
    armIdle();

    /* ---------- percorso laterale ---------- */
    // Una strada verticale che rappresenta tutto il sito: il camioncino
    // segna dove sei, le tappe sono i capitoli. Si trascina per muoversi.
    const railTruck = q(".rail-truck") as HTMLElement;
    const railDone = q(".rail-done") as HTMLElement;
    const maxY = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const measureMarks = () => {
      const m = maxY();
      setMarks(
        CHAPTERS.map((c) => {
          let y: number;
          if (FILM_CHAPTERS.includes(c.id)) y = timeToY(tlx.labels[c.id] + 0.6);
          else {
            const el = document.getElementById(c.id);
            y = el ? el.getBoundingClientRect().top + window.scrollY - 60 : m;
          }
          return { id: c.id, label: c.label, at: Math.min(1, Math.max(0, y / m)) };
        }),
      );
    };
    const paintRail = () => {
      const f = Math.min(1, Math.max(0, window.scrollY / maxY()));
      railTruck.style.top = `${(f * 100).toFixed(2)}%`;
      railDone.style.transform = `scaleY(${f.toFixed(4)})`;
    };
    railApi.current = {
      seek: (f) => {
        stopAuto();
        const y = Math.min(1, Math.max(0, f)) * maxY();
        if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
        else window.scrollTo(0, y);
        paintRail();
      },
      end: () => armIdle(),
    };
    lenis?.on("scroll", paintRail);
    window.addEventListener("scroll", paintRail, { passive: true });
    const onResize = () => {
      fit();
      measureMarks();
      paintRail();
    };

    window.addEventListener("resize", onResize);
    fit();
    ScrollTrigger.refresh();
    measureMarks();
    paintRail();

    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", paintRail);
      window.removeEventListener("scroll", armIdle);
      clearTimeout(idleTimer);
      window.removeEventListener("wheel", takeOver, opts);
      window.removeEventListener("touchstart", takeOver, opts);
      window.removeEventListener("keydown", takeOver, opts);
      autoRun = 0;
      clearTimeout(autoTimer);
      gsap.ticker.remove(raf);
      st.kill();
      after.forEach((a) => a.kill());
      tlx.kill();
      lenis?.destroy();
    };
  }, []);

  const current = stop >= 0 ? STOPS[stop] : null;
  const count = useBuildCount();

  return (
    <div ref={root} className="story">
      <header className="topbar">
        <a href="#" className="brand" aria-label="TRIPSTER, torna all'inizio">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/media/wordmark.png")} alt="TRIPSTER" />
        </a>
        <nav aria-label="Capitoli">
          {CHAPTERS.map((c, i) => (
            <button
              key={c.id}
              type="button"
              className={chapter === c.id ? "on" : undefined}
              onClick={() => jump.current(c.id)}
            >
              <span>0{i + 1}</span> {c.label}
            </button>
          ))}
        </nav>
        <div className="topbar-end">
          <div className="who">
            <span className="who-label" id="who-label">
              Racconta
            </span>
            <ToggleGroup
              type="single"
              aria-labelledby="who-label"
              value={voice}
              onValueChange={(v) => v && choose(v as Voice)}
            >
              {(["noi", "j", "ali"] as Voice[]).map((v) => (
                <ToggleGroupItem key={v} value={v}>
                  {v === "noi" ? "Noi" : PEOPLE[v].name}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          {haptics.supported && (
            <button
              type="button"
              className="buzz"
              aria-pressed={haptics.on}
              aria-label={haptics.on ? "Spegni la vibrazione" : "Accendi la vibrazione"}
              onClick={haptics.toggle}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <rect x="7" y="3" width="10" height="18" rx="2" />
                {haptics.on ? <path d="M3 8v8M21 8v8" /> : <path d="M3 3l18 18" />}
              </svg>
            </button>
          )}
          <button type="button" className="cta-partner" onClick={() => jump.current("partner")}>
            <span className="cta-long">Diventa </span>partner
          </button>
        </div>
        <div className="progress" aria-hidden="true">
          <span />
        </div>
        {chapter !== "intro" && (
          <p className="chapter-now" aria-live="polite">
            {CHAPTERS.findIndex((c) => c.id === chapter) + 1}/{CHAPTERS.length}{" "}
            <span>{CHAPTERS.find((c) => c.id === chapter)?.label}</span>
          </p>
        )}
      </header>

      <Rail marks={marks} chapter={chapter} api={railApi} onJump={(id) => jump.current(id)} />

      <button
        type="button"
        className={`nudge${nudge !== null ? " on" : ""}`}
        tabIndex={nudge !== null ? 0 : -1}
        aria-hidden={nudge === null}
        onClick={() => goNext.current()}
      >
        <span>Continua{nudge ? <>: <b>{nudge}</b></> : null}</span>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 5v14M6 13l6 6 6-6" />
        </svg>
      </button>

      <button
        type="button"
        className="autoplay"
        aria-pressed={autoOn}
        onClick={() => (autoOn ? auto.current.stop() : auto.current.start())}
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
          {autoOn ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5.5v13l10.5-6.5z" />}
        </svg>
        <span>{autoOn ? "Pausa" : "Guarda in automatico"}</span>
      </button>

      <div className="track">
        <div className="stage">
          <div className="stars" aria-hidden="true" />
          <div className="paper" aria-hidden="true" />
          <canvas className="map" aria-hidden="true" />
          <Scene />
          <p className="daycount" aria-hidden="true">
            <span>Giorno</span> <b>1</b>
          </p>
          <div className="dusk" aria-hidden="true" />
          <div className="night" aria-hidden="true" />
          <div className="focus-vignette" aria-hidden="true" />
          <div className="veil" aria-hidden="true" />
          <div className="grain" aria-hidden="true" />
          <div className="bars" aria-hidden="true">
            <i />
            <i />
          </div>
          {FILM_CHAPTERS.map((id, i) => (
            <p key={id} className={`slate slate-${id}`} aria-hidden="true">
              <span>Scena {i + 1}</span> {CHAPTERS.find((c) => c.id === id)?.label}
              <small>{SLATES[id]}</small>
            </p>
          ))}

          <div className="hero">
            <p className="kicker">{HERO.kicker}</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="hero-mark" src={asset("/media/wordmark.png")} alt="TRIPSTER" />
            <p className="hero-line">{HERO.line}</p>
          </div>

          <section className="promise" aria-label={PROMISE.kicker}>
            <p className="kicker">{PROMISE.kicker}</p>
            <h2>{PROMISE.title}</h2>
            <p>{PROMISE.body}</p>
            <dl className="stats">
              {PROMISE.stats.map((s) => (
                <div key={s.label}>
                  <dt>{s.value === "counter" ? (count ? fmt(count.hours) : "—") : s.value}</dt>
                  <dd>{s.label}</dd>
                </div>
              ))}
            </dl>
          </section>

          <div className="caps" aria-live="polite">
            <section className="cap cap-intro">
              {voice !== "noi" && <p className="kicker">{PEOPLE[voice].name} racconta</p>}
              <h2 className={voice === "noi" ? "big" : undefined}>{LINES.intro.title![voice]}</h2>
            </section>
            <section className="cap cap-before">
              <p className="mid">{LINES.before.title![voice]}</p>
            </section>
            <section className="cap cap-idea">
              <p className="mid">{LINES.idea.title![voice]}</p>
            </section>
            <section className="cap cap-truck">
              <p className="kicker">{LINES.truck.kicker}</p>
              <h2 className="big">{LINES.truck.title![voice]}</h2>
              <p>{LINES.truck.body![voice]}</p>
              <p className="hint">
                <span aria-hidden="true" /> Tocca i punti sul camion per scoprirlo
              </p>
            </section>
            {BUILD.map((b, i) => (
              <section key={b.code} className={`cap cap-build cap-build-${i}`}>
                <p className="kicker">
                  La trasformazione · {b.code}/0{BUILD.length}
                </p>
                <h2>{b.title}</h2>
                <p>{b.body[voice]}</p>
                {i === BUILD.length - 1 && (
                  <p className="hint">
                    <span aria-hidden="true" /> Tocca i punti per scoprire a cosa stiamo lavorando
                  </p>
                )}
              </section>
            ))}
            <section className="cap cap-build cap-counter">
              <p className="kicker">{LINES.counter.kicker}</p>
              <p className="count">
                <strong>{count ? fmt(count.days) : "—"}</strong> giorni
                <br />
                <strong>{count ? fmt(count.hours) : "—"}+</strong> ore di lavoro
              </p>
              <p>{LINES.counter.body![voice]}</p>
            </section>
            <section className="cap cap-go">
              <h2 className="big">{LINES.go.title![voice]}</h2>
            </section>
            <section className="cap cap-mission">
              <p className="kicker">{MISSION.kicker}</p>
              <h2>{MISSION.title}</h2>
              <ul className="pillars">
                {MISSION.pillars.map((m) => (
                  <li key={m.k}>
                    <h3>{m.k}</h3>
                    <p>{m.v}</p>
                  </li>
                ))}
              </ul>
            </section>
            <section className="cap cap-world cap-night">
              <p className="kicker">{LINES.world.kicker}</p>
              <h2>{LINES.world.title![voice]}</h2>
              <p>{LINES.world.body![voice]}</p>
            </section>
          </div>

          {/* Punti da toccare sul camion */}
          <div className="hotspots">
            {HOTSPOTS.map((h) => (
              <div key={h.id} className={`hs${spot === h.id ? " open" : ""}`}>
                <button
                  type="button"
                  className="hs-dot"
                  aria-expanded={spot === h.id}
                  aria-label={`Scopri: ${h.k}`}
                  onClick={() => {
                    haptics.tap();
                    setSpot(spot === h.id ? null : h.id);
                  }}
                >
                  <span aria-hidden="true">{spot === h.id ? "×" : "+"}</span>
                </button>
                {spot === h.id && (
                  <div className="hs-card" role="dialog" aria-label={h.k}>
                    <p className="kicker">{h.k}</p>
                    <h3>{h.title}</h3>
                    <p>{h.v}</p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Primo piano: J e Ali, e la scelta di chi seguire */}
          <div className="choose" aria-label="Con chi vuoi vivere il viaggio">
            <p className="choose-q">Con chi vuoi vivere il viaggio?</p>
            {(["j", "ali"] as Who[]).map((w) => (
              <article key={w} className={`choose-card choose-${w}${voice === w ? " me" : ""}`}>
                <h3>{PEOPLE[w].name}</h3>
                <p className="kicker">{PEOPLE[w].role}</p>
                <p>{PEOPLE[w].line}</p>
                <button
                  type="button"
                  aria-pressed={voice === w}
                  onClick={() => {
                    haptics.tap();
                    choose(voice === w ? "noi" : w);
                  }}
                >
                  {voice === w ? `Stai viaggiando con ${PEOPLE[w].name}` : PEOPLE[w].choose}
                </button>
              </article>
            ))}
            <p className="choose-skip">Oppure continua a scorrere e ve lo raccontiamo insieme.</p>
          </div>

          <aside className={`stopcard${current ? " show" : ""}`} aria-live="polite">
            {current && (
              <>
                <p className="kicker">
                  {ROUTE_NOTE} · Tappa {current.code}
                </p>
                <h3>
                  {current.name} <span>{current.country}</span>
                </h3>
                <p>{current.note}</p>
              </>
            )}
          </aside>

          <section className="film-end">
            <p className="kicker">{FILM_END.kicker}</p>
            <h2>{FILM_END.title}</h2>
            <p>{FILM_END.body}</p>
            <div className="film-end-actions">
              <button type="button" className="button" onClick={() => jump.current("partner")}>
                Diventa partner
              </button>
              {CHANNELS.filter((c) => c.icon === "instagram").map((c) => (
                <a key={c.href} className="button ghost" href={c.href} target="_blank" rel="noopener noreferrer">
                  <SocialIcon name="instagram" /> Seguici
                </a>
              ))}
              <a className="button ghost" href={`mailto:${EMAIL}`}>
                <SocialIcon name="mail" /> Scrivici
              </a>
            </div>
          </section>

          <div className="opening" aria-label="Introduzione">
            {OPENING.map((line, i) => (
              <p key={line} className={`op-${i + 1}`}>
                {line}
              </p>
            ))}
            {haptics.supported && haptics.on && !haptics.armed && (
              <button type="button" className="tap-start">
                Tocca per iniziare
                <small>così il telefono vibra mentre scorri</small>
              </button>
            )}
            <button type="button" className="auto-start" onClick={() => auto.current.start()}>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
                <path d="M8 5.5v13l10.5-6.5z" />
              </svg>
              Guardalo in automatico
            </button>
          </div>
          <p className="scroll-cue">
            {HERO.cue}
            <span aria-hidden="true" />
          </p>
        </div>
      </div>

      {/* interruttore nascosto: dà il "tocco" su iPhone */}
      <label id="ios-tap-label" htmlFor="ios-tap" className="ios-tap" aria-hidden="true">
        <input id="ios-tap" type="checkbox" tabIndex={-1} {...{ switch: "" }} />
      </label>

      <main className="after">
        <section id="racconto" className="block">
          <p className="kicker">{STORY_SECTION.kicker}</p>
          <h2>{STORY_SECTION.title}</h2>
          <p className="lead">{STORY_SECTION.body}</p>
          <ul className="icons" aria-label="I nostri canali">
            {CHANNELS.map((c) => (
              <li key={c.label}>
                <a href={c.href} target="_blank" rel="noreferrer" aria-label={`${c.label}: ${c.handle}`} title={c.label}>
                  <SocialIcon name={c.icon} />
                  {c.audience && <span className="aud">{c.audience}</span>}
                </a>
              </li>
            ))}
          </ul>
          <div className="press">
            <h3>{PRESS.title}</h3>
            <ul>
              {PRESS.list.map((a) => (
                <li key={a.href}>
                  <a href={a.href} target="_blank" rel="noopener noreferrer">
                    <span className="outlet">{a.outlet}</span>
                    <span className="headline">{a.title}</span>
                    <span className="read" aria-hidden="true">
                      Leggi →
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <a className="press-all" href={PRESS.all.href} target="_blank" rel="noopener noreferrer">
              {PRESS.all.label} →
            </a>
          </div>
        </section>

        <section id="partner" className="block">
          <p className="kicker">{PARTNER_SECTION.kicker}</p>
          <h2>{PARTNER_SECTION.title}</h2>
          <p className="lead">{PARTNER_SECTION.body}</p>
          <div className="sponsors">
            <h3>{SPONSORS.title}</h3>
            <ul>
              {SPONSORS.list.map((sp) => (
                <li key={sp.name}>
                  <a href={sp.href} target="_blank" rel="noopener noreferrer">
                    <span className="logo-plate">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={asset(sp.logo)} alt={`Logo ${sp.name}`} width={sp.w} height={sp.h} />
                    </span>
                    <strong>{sp.name}</strong>
                    <span>{sp.what}</span>
                    <small>{sp.where} · visita il sito →</small>
                  </a>
                </li>
              ))}
            </ul>
            <DiscountCode code={SPONSORS.code} note={SPONSORS.codeNote} />
          </div>
          <ol className="steps">
            {PARTNER_SECTION.steps.map((st) => (
              <li key={st.k}>
                <h3>{st.k}</h3>
                <p>{st.v}</p>
              </li>
            ))}
          </ol>
          <div className="partner-grid">
            <ul className="tiers">
              {PARTNER_SECTION.tiers.map((t) => (
                <li key={t.name}>
                  <h3>{t.name}</h3>
                  <p>
                    {t.text}
                    {t.href && (
                      <>
                        {" "}
                        <a href={t.href} target="_blank" rel="noreferrer">
                          {t.cta} →
                        </a>
                      </>
                    )}
                  </p>
                </li>
              ))}
            </ul>
            <div className="offer">
              <h3>Cosa offriamo</h3>
              <ul>
                {PARTNER_SECTION.offer.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
              <a className="button" href={`mailto:${EMAIL}?subject=${encodeURIComponent("Media kit TRIPSTER")}`}>
                {PARTNER_SECTION.cta}
              </a>
              <p className="note">{PARTNER_SECTION.note}</p>
            </div>
          </div>
        </section>

        <section id="contatti" className="block outro">
          <p className="kicker">{OUTRO.kicker}</p>
          <h2>{OUTRO.title}</h2>
          <p className="lead">{OUTRO.body}</p>
          <a className="mail" href={`mailto:${EMAIL}`}>
            <SocialIcon name="mail" /> {EMAIL}
          </a>
          <ul className="icons center" aria-label="Seguici">
            {CHANNELS.filter((c) => c.icon !== "article").map((c) => (
              <li key={c.label}>
                <a href={c.href} target="_blank" rel="noreferrer" aria-label={`${c.label}: ${c.handle}`} title={c.label}>
                  <SocialIcon name={c.icon} />
                </a>
              </li>
            ))}
          </ul>
          <p className="fine">© {new Date().getFullYear()} TRIPSTER · J &amp; Ali</p>
        </section>
      </main>
    </div>
  );
}

/** Il codice sconto, copiabile con un tocco. */
function DiscountCode({ code, note }: { code: string; note: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* se il browser non lo permette, il codice resta comunque leggibile */
    }
  };
  return (
    <p className="discount">
      <span>{note}</span>
      <button type="button" onClick={copy} aria-label={`Copia il codice sconto ${code}`}>
        <code>{code}</code>
        <em aria-live="polite">{copied ? "Copiato" : "Copia"}</em>
      </button>
    </p>
  );
}

/** Il percorso laterale: tutto il sito come una strada, con il camion che segna dove sei. */
function Rail({
  marks,
  chapter,
  api,
  onJump,
}: {
  marks: { id: ChapterId; label: string; at: number }[];
  chapter: ChapterId | "intro";
  api: React.RefObject<{ seek: (f: number) => void; end: () => void }>;
  onJump: (id: ChapterId) => void;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState(false);
  const frac = (clientY: number) => {
    const r = track.current!.getBoundingClientRect();
    return (clientY - r.top) / r.height;
  };
  const onDown = (e: React.PointerEvent) => {
    if ((e.target as Element).closest(".rail-stop")) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDrag(true);
    api.current.seek(frac(e.clientY));
  };
  const onMove = (e: React.PointerEvent) => {
    if (drag) api.current.seek(frac(e.clientY));
  };
  const onUp = () => {
    if (!drag) return;
    setDrag(false);
    api.current.end();
  };
  const current = marks.find((m) => m.id === chapter);
  return (
    <nav className={`rail${drag ? " dragging" : ""}`} aria-label="Percorso del sito" data-lenis-prevent>
      <div
        className="rail-track"
        ref={track}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <span className="rail-road" aria-hidden="true" />
        <span className="rail-done" aria-hidden="true" />
        {marks.map((m) => (
          <button
            key={m.id}
            type="button"
            className={`rail-stop${m.id === chapter ? " on" : ""}`}
            style={{ top: `${(m.at * 100).toFixed(2)}%` }}
            onClick={() => onJump(m.id)}
          >
            <i aria-hidden="true" />
            <span>{m.label}</span>
          </button>
        ))}
        <span className="rail-truck" aria-hidden="true">
          <b>T</b>
          {drag && current && <em>{current.label}</em>}
        </span>
      </div>
    </nav>
  );
}
