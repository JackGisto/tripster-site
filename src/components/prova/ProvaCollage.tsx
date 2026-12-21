"use client";

/**
 * Prova C: il diario di viaggio. Sul tavolo scorre un grande foglio dove,
 * scena dopo scena, si appoggiano le vostre foto, biglietti, nastro adesivo,
 * una mappa di carta, timbri e appunti a mano. Il foglio non si ferma mai;
 * il biglietto con il testo della scena resta fermo in basso finché dura.
 */
import { useCallback, useEffect, useRef } from "react";
import { asset } from "@/lib/asset";
import { LINES, FILM_END } from "@/content/story";
import { drawWorld, setMapFont, STOP_AT } from "@/components/story/world";
import { useProgress, span, clamp } from "./useProgress";
import { hand } from "./fonts";

type Piece = {
  /** quando si appoggia sul foglio (avanzamento 0..1) */
  at: number;
  /** posizione sul foglio, in vw e vh; rotazione finale */
  x: number;
  y: number;
  r: number;
  w: string;
  kind: "photo" | "ticket" | "note" | "sticky" | "label" | "map" | "stamp" | "tape";
  img?: string;
  text?: string;
  sub?: string;
  z?: number;
};

const PIECES: Piece[] = [
  // scena 1: noi
  { at: 0.0, x: 44, y: 14, r: -4, w: "min(38vmin, 340px)", kind: "photo", img: "/media/crew.webp", text: "J & Ali" },
  { at: 0.05, x: 78, y: 16, r: 7, w: "min(30vmin, 260px)", kind: "ticket", text: "Bellinzona", sub: "Ali: ogni mattina, prima del turno" },
  { at: 0.11, x: 74, y: 52, r: -3, w: "min(36vmin, 320px)", kind: "note", text: "«E se lo facessimo anche noi?»" },
  // scena 2: il camion
  { at: 0.3, x: 116, y: 10, r: 3, w: "min(34vmin, 300px)", kind: "photo", img: "/media/truck-side.webp", text: "trovato!" },
  { at: 0.36, x: 140, y: 34, r: -5, w: "min(32vmin, 280px)", kind: "photo", img: "/media/truck-front.webp", text: "MAN 12.232", z: 2 },
  { at: 0.42, x: 166, y: 8, r: 6, w: "min(28vmin, 250px)", kind: "photo", img: "/media/truck-rear.webp", text: "sud della Germania" },
  { at: 0.47, x: 168, y: 54, r: 4, w: "min(28vmin, 240px)", kind: "sticky", text: "7,5 × 3,9 × 2,3 m", sub: "12 t · 4x4 · 6 marce + ridotte" },
  { at: 0.33, x: 136, y: 76, r: -2, w: "auto", kind: "label", text: "MAN 12.232 · 1995 · ex vigili del fuoco", z: 3 },
  // scena 3: si parte
  { at: 0.64, x: 196, y: 12, r: -2, w: "min(56vmin, 520px)", kind: "map" },
  { at: 0.74, x: 232, y: 50, r: -12, w: "min(26vmin, 210px)", kind: "stamp", text: "KM 0", sub: "metà 2027", z: 3 },
  { at: 0.8, x: 238, y: 16, r: 5, w: "min(30vmin, 260px)", kind: "note", text: "si parte!" },
];

/** Posizione sul foglio in verticale (in vw), dove passa l'inquadratura a metà scena. */
function portraitX(pc: Piece) {
  const scene = pc.at < 0.3 ? 0 : pc.at < 0.62 ? 1 : 2;
  const mid = [0.15, 0.46, 0.8][scene];
  const f = mid < 0.66 ? (mid / 0.66) * 0.92 : 0.92 + ((mid - 0.66) / 0.34) * 0.08;
  const viewLeft = f * 200;
  const rel = Math.min(Math.max((pc.x - mid * 200 - 10) * 0.5, -10), 45);
  return (viewLeft + rel + 4).toFixed(1);
}

const SCENES = [
  { start: 0, end: 0.3, kicker: "Scena 1 · Noi", title: LINES.intro.title!.noi, body: LINES.before.title!.noi },
  { start: 0.3, end: 0.62, kicker: `Scena 2 · ${LINES.truck.kicker}`, title: LINES.truck.title!.noi, body: LINES.truck.body!.noi },
  { start: 0.62, end: 1.001, kicker: "Scena 3 · Si parte", title: LINES.go.title!.noi, body: FILM_END.title },
];

const SEPIA = {
  ocean: "#e6d8bb",
  land: "#d6bf92",
  grid: "rgba(90,70,40,.12)",
  route: "#b3261e",
  ink: "#3a2a1c",
};

export function ProvaCollage() {
  const track = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const pieces = useRef<(HTMLDivElement | null)[]>([]);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const map = useRef<HTMLCanvasElement>(null);

  // la mappa di carta, disegnata una volta
  useEffect(() => {
    const c = map.current;
    if (!c) return;
    const paint = () => {
      const w = c.clientWidth;
      const h = c.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = w * dpr;
      c.height = h * dpr;
      const ctx = c.getContext("2d")!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      setMapFont(getComputedStyle(document.documentElement).getPropertyValue("--font-sans"));
      drawWorld(ctx, w, h, { morph: 0, lon: 58, lat: 32, zoom: 3.1, route: STOP_AT[4], labels: 1 }, SEPIA);
    };
    paint();
    window.addEventListener("resize", paint);
    return () => window.removeEventListener("resize", paint);
  }, []);

  const draw = useCallback((p: number) => {
    // il foglio scorre sempre
    const b = board.current;
    if (b) {
      const room = b.offsetWidth - window.innerWidth;
      // in verticale il foglio corre fino all'ultima scena, poi rallenta
      const tall = window.innerHeight > window.innerWidth;
      const f = tall ? (p < 0.66 ? (p / 0.66) * 0.92 : 0.92 + ((p - 0.66) / 0.34) * 0.08) : p;
      b.style.transform = `translate3d(${-f * room}px, 0, 0)`;
    }
    PIECES.forEach((pc, i) => {
      const el = pieces.current[i];
      if (!el) return;
      const k = span(p, pc.at - 0.04, pc.at + 0.02);
      const stamp = pc.kind === "stamp";
      const s = stamp ? 1 + (1 - k) * 1.4 : 1 + (1 - k) * 0.25;
      const r = pc.r + (1 - k) * (stamp ? -20 : 14);
      el.style.opacity = String(clamp(k * 1.6));
      el.style.transform = `translate3d(0, ${(1 - k) * -30}px, 0) rotate(${r}deg) scale(${s})`;
      el.style.setProperty("--lift", String(1 - k));
    });
    SCENES.forEach((s, i) => {
      const el = cards.current[i];
      if (!el) return;
      const o = (i === 0 ? 1 : span(p, s.start + 0.005, s.start + 0.035)) * (1 - span(p, s.end - 0.03, s.end - 0.005));
      el.style.opacity = String(o);
      el.style.transform = `translate3d(0, ${(1 - o) * 30}px, 0) rotate(${-1.5 + i}deg)`;
    });
  }, []);
  useProgress(track, draw);

  return (
    <main className={`pc ${hand.variable}`}>
      <div className="pc-track" ref={track}>
        <div className="pc-stage">
          <div className="pc-board" ref={board}>
            {PIECES.map((pc, i) => (
              <div
                key={i}
                className={`pc-piece pc-${pc.kind}`}
                ref={(el) => {
                  pieces.current[i] = el;
                }}
                style={{
                  // in verticale il foglio è più lungo: ogni pezzo va dove arriva l'inquadratura
                  ["--xl" as string]: `${pc.x}vw`,
                  ["--xp" as string]: `${portraitX(pc)}vw`,
                  left: "var(--x)", top: `${pc.y}vh`, width: pc.w === "auto" ? "auto" : `calc(${pc.w} * var(--k))`,
                  zIndex: pc.z ?? 1,
                }}
              >
                {pc.kind === "photo" && (
                  <>
                    <span className="pc-tape" aria-hidden="true" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={asset(pc.img!)} alt="" />
                    <p>{pc.text}</p>
                  </>
                )}
                {pc.kind === "ticket" && (
                  <>
                    <small>Treno</small>
                    <strong>{pc.text}</strong>
                    <p>{pc.sub}</p>
                  </>
                )}
                {(pc.kind === "note" || pc.kind === "label") && <p>{pc.text}</p>}
                {pc.kind === "sticky" && (
                  <>
                    <strong>{pc.text}</strong>
                    <p>{pc.sub}</p>
                  </>
                )}
                {pc.kind === "map" && (
                  <>
                    <span className="pc-tape" aria-hidden="true" />
                    <canvas ref={map} />
                    <p>la strada, più o meno</p>
                  </>
                )}
                {pc.kind === "stamp" && (
                  <div>
                    <strong>{pc.text}</strong>
                    <small>{pc.sub}</small>
                  </div>
                )}
              </div>
            ))}
          </div>

          {SCENES.map((s, i) => (
            <div
              key={s.kicker}
              className="pc-card"
              ref={(el) => {
                cards.current[i] = el;
              }}
            >
              <p className="pc-kicker">{s.kicker}</p>
              <h2>{s.title}</h2>
              <p>{s.body}</p>
            </div>
          ))}
          <a className="pc-back" href="../">
            Prova C · Diario · torna al sito
          </a>
        </div>
      </div>
    </main>
  );
}
