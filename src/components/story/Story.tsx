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
import { drawWorld, reachedStop, setMapFont, type WorldState } from "./world";
import {
  BUILD,
  CHAPTERS,
  CONTACTS,
  HERO,
  LINES,
  PEOPLE,
  type Voice,
  type Who,
  OUTRO,
  type ChapterId,
} from "@/content/story";
import { STOPS, CURRENT_LEG } from "@/content/stops";
import { asset } from "@/lib/asset";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** Lunghezza totale del racconto in unità di timeline; 1 unità ≈ 11vh di scroll. */
const VH_PER_UNIT = 11;

const TRUCK_X = 580;
const J_MEET = 400;
const PAIR_GAP = 62;
const DOOR_X = TRUCK_X + 545;

const P = {
  // persone
  jx: -260,
  ax: 1900,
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
};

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
  const [asked, setAsked] = useState(false);
  const voiceRef = useRef<Voice>("noi");
  voiceRef.current = voice;
  const choose = (v: Voice) => {
    setVoice(v);
    setAsked(true);
  };
  const jump = useRef<(id: ChapterId) => void>(() => {});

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

    setMapFont(getComputedStyle(document.documentElement).getPropertyValue("--font-mono") || "monospace");

    /* ---------- dimensioni ---------- */
    let vw = 0;
    let vh = 0;
    const fit = () => {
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
        svg.setAttribute("viewBox", "0 0 1600 900");
      } else {
        const w = Math.max(1000, Math.min(1600, 900 * a));
        const h = w / a;
        const x0 = 837 - w / 2;
        const y0 = GROUND - h * 0.56;
        svg.setAttribute("viewBox", `${x0} ${y0} ${w} ${h}`);
      }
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

    const render = () => {
      // parallasse
      const wrap = (v: number) => -(((v % 1600) + 1600) % 1600);
      tiles.clouds.setAttribute("transform", `translate(${wrap(P.travel * 0.06 + P.birds * 500)} 0)`);
      tiles.far.setAttribute("transform", `translate(${wrap(P.travel * 0.15)} 0)`);
      tiles.mid.setAttribute("transform", `translate(${wrap(P.travel * 0.4)} 0)`);
      tiles.near.setAttribute("transform", `translate(${wrap(P.travel * 0.7)} 0)`);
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

      // inquadratura: zoom indietro centrato sul camion
      const fx = P.truckX + 358;
      const fy = GROUND - 200;
      // ...e prima ancora, l'avvicinamento a chi racconta
      const f = F.amt * P.pz;
      const px = P.jx + (P.ax - P.jx) * F.side;
      const py = GROUND - 90;
      const z = 1 + f;
      const tx = px + (820 - px) * f * 0.9;
      camera.setAttribute(
        "transform",
        `translate(${fx} ${fy}) scale(${P.cam}) translate(${-fx} ${-fy}) ` +
          `translate(${tx.toFixed(1)} ${py}) scale(${z.toFixed(4)}) translate(${-px.toFixed(1)} ${-py})`,
      );
      const blur = f * 9;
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
      focusVeil.style.opacity = Math.min(1, f * 2.2).toFixed(3);
      (svg as SVGSVGElement).style.opacity = String(P.camO);

      // nuvole davanti all'obiettivo mentre l'inquadratura sale
      const vv = Math.min(Math.max(P.veil, 0), 1);
      veil.style.opacity = Math.sin(Math.PI * vv).toFixed(3);
      veil.style.transform = `translateY(${(-70 + 140 * vv).toFixed(1)}vh)`;

      // mappa
      canvas.style.opacity = String(P.mapO);
      canvas.style.transform = `translate(${P.mapX}vw, ${P.mapY}vh)`;
      if (P.mapO > 0.001 && vw > 0) drawWorld(ctx, vw, vh, WORLD);
      (q(".stars") as HTMLElement).style.opacity = String(P.starsO);

      const s = P.mapO > 0.5 && WORLD.morph < 0.5 ? reachedStop(WORLD.route) : -1;
      if (s !== lastStop) {
        lastStop = s;
        setStop(s);
      }
    };

    /* ---------- timeline ---------- */
    tl = gsap.timeline({ defaults: { ease: "none" }, onUpdate: render });
    const cap = (sel: string, at: number, hold: number) => {
      const node = q(sel);
      tl.fromTo(node, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1.2, ease: "power2.out" }, at);
      if (hold > 0) tl.to(node, { autoAlpha: 0, y: -40, duration: 1, ease: "power2.in" }, at + 1.2 + hold);
    };
    const sky = (at: number, dur: number, top: string, bottom: string) =>
      tl.to(stage, { "--sky-top": top, "--sky-bottom": bottom, duration: dur }, at);

    // 0 — apertura
    tl.addLabel("intro", 0);
    tl.to(".hero", { autoAlpha: 0, y: -60, duration: 3, ease: "power1.in" }, 1.5);
    tl.to(".scroll-cue", { autoAlpha: 0, duration: 1 }, 0.5);
    sky(0, 8, "#f6c99a", "#fbe7c9");
    tl.to(P, { birds: 1, duration: 40 }, 0);

    // 5 — J e Ali si vengono incontro
    tl.addLabel("noi", 5);
    cap(".cap-intro", 5, 5);
    tl.to(P, { jx: J_MEET, phaseJ: 34, duration: 10 }, 4);
    tl.to(P, { ax: J_MEET + 150, phaseA: 34, duration: 10 }, 4);
    tl.to(P, { ampJ: 0, ampA: 0, duration: 0.8 }, 13.4);
    // lei si gira, si avvicinano, si prendono per mano
    tl.to(P, { aliFacing: 1, duration: 1, ease: "power2.inOut" }, 14.4);
    tl.to(P, { ax: J_MEET + PAIR_GAP, duration: 1.4, ease: "power2.inOut" }, 14.6);
    tl.to(P, { hold: 1, duration: 1.2, ease: "power2.inOut" }, 15.4);
    tl.to(P, { heart: 1, duration: 2.4, ease: "power1.out" }, 16.4);
    cap(".cap-crew", 15, 4.5);
    sky(14, 10, "#9fd0ea", "#e7f3f6");

    // 18 — camminano insieme, il mondo scorre
    tl.to(P, { ampJ: 1, ampA: 1, duration: 1 }, 18);
    tl.to(P, { travel: 2600, phaseJ: 34 + 40, phaseA: 34 + 40, duration: 12 }, 18);
    tl.to(P, { ampJ: 0, ampA: 0, duration: 1 }, 29.5);
    cap(".cap-before", 21, 2.5);
    cap(".cap-idea", 25.4, 2.5);

    // 30 — arriva il camion
    tl.addLabel("camion", 30);
    tl.to(P, { pz: 0.12, duration: 3, ease: "power1.inOut" }, 29);
    tl.to(P, { pz: 0, duration: 2, ease: "power1.inOut" }, 62);
    tl.to(P, { truckX: TRUCK_X, wheel: -900, duration: 5, ease: "power2.out" }, 30);
    tl.fromTo(P, { drive: 0 }, { drive: 1, duration: 0.5, immediateRender: false }, 30);
    tl.to(P, { drive: 0, duration: 1.5 }, 33.5);
    cap(".cap-truck", 33, 5);

    // 40 — la trasformazione
    tl.addLabel("trasformazione", 40);
    // smontaggio
    tl.to(P, { ladderY: -260, ladderO: 0, duration: 2, ease: "power2.in" }, 40.5);
    tl.to(P, { blueO: 0, decalO: 0, duration: 1 }, 41);
    tl.to(P, { fireY: 260, fireO: 0, duration: 2.2, ease: "power2.in" }, 42);
    cap(".cap-build-0", 40, 3.5);
    const weld = (at: number, x: number, y: number, dur: number) => {
      tl!.set(P, { sparkX: x, sparkY: y }, at);
      tl!.to(P, { spark: 1, duration: 0.3 }, at);
      tl!.to(P, { spark: 0, duration: 0.3 }, at + dur);
    };
    weld(40.2, 470, -330, 1.4);
    weld(42.4, 250, -100, 1.6);
    weld(48, 120, -104, 1.6);
    weld(51.4, 380, -280, 1.2);
    weld(53.2, 200, -392, 1.2);
    weld(56.6, 590, -52, 1.4);
    // cellula
    tl.to(P, { cellO: 1, duration: 0.4 }, 45.6);
    tl.to(P, { cellY: 0, duration: 2.4, ease: "bounce.out" }, 45.6);
    tl.to(P, { doorO: 1, duration: 0.8 }, 48.2);
    cap(".cap-build-1", 45.2, 3.6);
    // impianti
    tl.to(P, { winO: 1, duration: 1 }, 51);
    tl.to(P, { roofO: 1, duration: 1 }, 52);
    tl.to(P, { solarO: 1, duration: 1 }, 53);
    cap(".cap-build-2", 50.6, 3.6);
    // 4x4
    tl.to(P, { tyreS: 1.2, lift: 16, duration: 2, ease: "back.out(2)" }, 56.4);
    tl.to(P, { snorkelO: 1, sandO: 1, duration: 1 }, 57.4);
    tl.to(P, { lightbarO: 1, logoO: 1, duration: 1 }, 58.4);
    cap(".cap-build-3", 56, 3.8);
    sky(52, 10, "#86c4e6", "#f4ecd9");

    // 62 — si sale a bordo
    tl.to(P, { ampJ: 1, ampA: 1, duration: 0.6 }, 62);
    tl.to(P, { jx: DOOR_X - PAIR_GAP, ax: DOOR_X, phaseJ: 74 + 30, phaseA: 74 + 30, duration: 5 }, 62);
    tl.to(P, { peopleO: 0, duration: 0.8 }, 66.6);
    cap(".cap-board", 62, 3.5);

    // 68 — si parte
    tl.addLabel("viaggio", 68);
    tl.to(P, { bounce: 2.5, drive: 1, duration: 1 }, 68);
    tl.to(P, { travel: 2600 + 9000, wheel: -900 - 4600, duration: 12, ease: "power1.in" }, 68);
    cap(".cap-go", 68.5, 3.5);
    sky(68, 8, "#f2a36b", "#fbe0b8");

    // 76 — l'inquadratura si allontana e diventa mappa
    tl.to(P, { cam: 0.12, duration: 5, ease: "power2.in" }, 76);
    tl.to(P, { camO: 0, duration: 1.6 }, 79.2);
    tl.to(P, { mapO: 1, duration: 1.6 }, 79);
    tl.to(P, { veil: 1, duration: 4, ease: "power1.inOut" }, 77.8);
    tl.to(WORLD, { zoom: 9, duration: 3, ease: "power2.out" }, 79);
    tl.to(WORLD, { labels: 1, duration: 1 }, 82);

    // 82 — il percorso, tappa per tappa
    tl.to(WORLD, { route: 1, duration: 12, ease: "power1.inOut" }, 82);
    tl.to(WORLD, { zoom: 3.2, lon: 52, lat: 43, duration: 8, ease: "power1.inOut" }, 82);
    sky(80, 3, "#cfe0e6", "#cfe0e6");

    // 95 — la mappa si arrotola nel globo
    tl.addLabel("mondo", 95);
    tl.to(WORLD, { morph: 1, zoom: 1, lat: 30, duration: 5, ease: "power2.inOut" }, 95);
    tl.to(WORLD, { labels: 0, duration: 1 }, 95);
    sky(95, 5, "#0e1a2b", "#1d2c44");
    tl.to(P, { starsO: 1, duration: 3 }, 97);
    // sugli schermi larghi il globo si sposta a destra per lasciare spazio al testo
    const wide = () => (window.innerWidth / window.innerHeight > 1.2 ? 18 : 0);
    tl.to(P, { mapX: wide, duration: 3, ease: "power2.inOut" }, 98);
    tl.to(P, { mapX: 0, duration: 4, ease: "power2.inOut" }, 111);
    // sul telefono il globo sale per lasciare spazio al testo sotto
    const narrow = () => (window.innerWidth / window.innerHeight < 0.8 ? -14 : 0);
    tl.to(P, { mapY: narrow, duration: 3, ease: "power2.inOut" }, 98);
    tl.to(WORLD, { lon: 52 + 360, duration: 16 }, 100);
    cap(".cap-world", 100, 3.5);
    cap(".cap-volunteer", 105.5, 3.5);

    // 111 — il mondo si allontana: fine e contatti
    tl.addLabel("contatti", 111);
    tl.to(WORLD, { zoom: 0.6, duration: 5, ease: "power2.inOut" }, 111);
    tl.to(P, { mapY: -20, duration: 5, ease: "power2.inOut" }, 111);
    tl.fromTo(".outro", { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 3, ease: "power2.out" }, 113);
    tl.to({}, { duration: 2 }, 116);

    const total = tl.duration();
    const tlx = tl;
    (q(".track") as HTMLElement).style.height = `${total * VH_PER_UNIT + 100}vh`;

    /* ---------- scroll ---------- */
    // Scroll morbido, tranne per chi ha chiesto al sistema di ridurre il movimento.
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = reduce ? null : new Lenis({ lerp: 0.09 });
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

    const order: ChapterId[] = ["noi", "camion", "trasformazione", "viaggio", "mondo", "contatti"];
    const st = ScrollTrigger.create({
      trigger: q(".track"),
      start: "top top",
      end: "bottom bottom",
      animation: tlx,
      scrub: true,
      onUpdate: (self) => {
        (q(".progress span") as HTMLElement).style.transform = `scaleX(${self.progress})`;
        const t = self.progress * total;
        let current: ChapterId | "intro" = "intro";
        for (const id of order) if (t >= tlx.labels[id] - 0.5) current = id;
        setChapter(current);
      },
    });
    lenis?.on("scroll", ScrollTrigger.update);

    jump.current = (id) => {
      const target = st.start + ((tlx.labels[id] + 0.6) / total) * (st.end - st.start);
      if (lenis) lenis.scrollTo(target, { duration: 2.2 });
      else window.scrollTo({ top: target });
    };

    window.addEventListener("resize", fit);
    fit();
    ScrollTrigger.refresh();

    return () => {
      window.removeEventListener("resize", fit);
      gsap.ticker.remove(raf);
      st.kill();
      tlx.kill();
      lenis?.destroy();
    };
  }, []);

  const current = stop >= 0 ? STOPS[stop] : null;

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
        <div className="progress" aria-hidden="true">
          <span />
        </div>
      </header>

      <div className="track">
        <div className="stage">
          <div className="stars" aria-hidden="true" />
          <canvas className="map" aria-hidden="true" />
          <Scene />
          <div className="focus-vignette" aria-hidden="true" />
          <div className="veil" aria-hidden="true" />

          <div className="hero">
            <p className="kicker">{HERO.kicker}</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="hero-mark" src={asset("/media/wordmark.png")} alt="TRIPSTER" />
            <p className="hero-line">{HERO.line}</p>
          </div>
          <p className="scroll-cue">
            {HERO.cue}
            <span aria-hidden="true" />
          </p>

          <div className="caps" aria-live="polite">
            <section className="cap cap-intro">
              {voice !== "noi" && <p className="kicker">{PEOPLE[voice].name} racconta</p>}
              <h2 className={voice === "noi" ? "big" : undefined}>{LINES.intro.title![voice]}</h2>
            </section>
            <section className="cap cap-crew">
              <div className="crew">
                {(["j", "ali"] as Who[]).map((w) => (
                  <article key={w} className={voice === w ? "me" : undefined}>
                    <h3>{PEOPLE[w].name}</h3>
                    <p className="kicker">{PEOPLE[w].role}</p>
                    <p>{PEOPLE[w].line}</p>
                  </article>
                ))}
              </div>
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
            </section>
            {BUILD.map((b, i) => (
              <section key={b.code} className={`cap cap-build cap-build-${i}`}>
                <p className="kicker">
                  La trasformazione · {b.code}/0{BUILD.length}
                </p>
                <h2>{b.title}</h2>
                <p>{b.body[voice]}</p>
              </section>
            ))}
            <section className="cap cap-board">
              <p className="mid">{LINES.board.title![voice]}</p>
            </section>
            <section className="cap cap-go">
              <h2 className="big">{LINES.go.title![voice]}</h2>
            </section>
            {(["world", "volunteer"] as const).map((key) => (
              <section key={key} className={`cap cap-${key} cap-night`}>
                <p className="kicker">{LINES[key].kicker}</p>
                <h2>{LINES[key].title![voice]}</h2>
                <p>{LINES[key].body![voice]}</p>
              </section>
            ))}
          </div>

          {/* La scelta: un piccolo invito in un angolo, mai a tutto schermo. */}
          <aside
            className={`pick${!asked && chapter !== "intro" && chapter !== "contatti" ? " show" : ""}`}
            aria-label="Con gli occhi di chi vuoi vivere il viaggio"
          >
            <button type="button" className="pick-close" aria-label="Chiudi, continua senza scegliere" onClick={() => setAsked(true)}>
              ×
            </button>
            <p>Vuoi vivere il viaggio con gli occhi di uno di noi?</p>
            <div className="pick-row">
              {(["j", "ali"] as Who[]).map((w) => (
                <button key={w} type="button" onClick={() => choose(w)}>
                  {PEOPLE[w].name}
                </button>
              ))}
            </div>
          </aside>

          <aside className={`stopcard${current ? " show" : ""}`} aria-live="polite">
            {current && (
              <>
                <p className="kicker">
                  {CURRENT_LEG.code} · Tappa {current.code} · km {current.km.toLocaleString("it-IT")}
                </p>
                <h3>
                  {current.name} <span>{current.country}</span>
                </h3>
                <p>{current.note}</p>
              </>
            )}
          </aside>

          <section className="outro">
            <p className="kicker">{OUTRO.kicker}</p>
            <h2>{OUTRO.title}</h2>
            <p>{OUTRO.body}</p>
            <ul>
              {CONTACTS.map((c) => (
                <li key={c.label}>
                  <a href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                    <span>{c.label}</span>
                    {c.handle}
                  </a>
                </li>
              ))}
            </ul>
            <p className="fine">© {new Date().getFullYear()} TRIPSTER · J &amp; Ali</p>
          </section>
        </div>
      </div>
    </div>
  );
}
