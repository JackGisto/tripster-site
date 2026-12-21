"use client";

/**
 * Prova A: un film vero. Foto (e domani video) a tutto schermo, mosse dallo
 * scroll come carrellate e zoom di macchina da presa. Le immagini non stanno
 * mai ferme; i testi restano per tutta la scena.
 */
import { useCallback, useRef } from "react";
import { asset } from "@/lib/asset";
import { LINES, FILM_END } from "@/content/story";
import { useProgress, lerp, span, clamp } from "./useProgress";

type Shot = {
  img: string;
  start: number;
  end: number;
  /** scala e spostamento (in % dell'immagine) all'inizio e alla fine */
  from: [number, number, number];
  to: [number, number, number];
  origin: string;
  kicker: string;
  title: string;
  body?: string;
};

const SHOTS: Shot[] = [
  {
    img: "/media/crew.webp",
    start: 0,
    end: 0.3,
    from: [1.3, 0, 4],
    to: [1.06, 0, -2],
    origin: "50% 40%",
    kicker: "Scena 1 · Noi",
    title: LINES.intro.title!.noi,
    body: LINES.before.title!.noi,
  },
  {
    img: "/media/truck-side.webp",
    start: 0.3,
    end: 0.56,
    from: [1.22, 7, 0],
    to: [1.22, -7, -1],
    origin: "50% 55%",
    kicker: `Scena 2 · ${LINES.truck.kicker}`,
    title: LINES.truck.title!.noi,
    body: LINES.truck.body!.noi,
  },
  {
    img: "/media/truck-front.webp",
    start: 0.56,
    end: 0.78,
    from: [1.05, 0, 0],
    to: [1.45, -6, -2],
    origin: "82% 58%",
    kicker: "Scena 3 · La trasformazione",
    title: "Da camion dei pompieri a casa su ruote.",
  },
  {
    img: "/media/truck-rear.webp",
    start: 0.78,
    end: 1.001,
    from: [1.4, 3, 2],
    to: [1.04, 0, 0],
    origin: "50% 50%",
    kicker: "Scena 4 · Si parte",
    title: LINES.go.title!.noi,
    body: FILM_END.title,
  },
];

const FADE = 0.035;

export function ProvaFilm() {
  const track = useRef<HTMLDivElement>(null);
  const shots = useRef<(HTMLDivElement | null)[]>([]);
  const caps = useRef<(HTMLDivElement | null)[]>([]);
  const bar = useRef<HTMLDivElement>(null);

  const draw = useCallback((p: number) => {
    SHOTS.forEach((s, i) => {
      const el = shots.current[i];
      const cap = caps.current[i];
      if (!el || !cap) return;
      // la macchina da presa si muove per tutta la scena, anche durante le dissolvenze
      const t = clamp((p - (s.start - FADE)) / (s.end - s.start + FADE * 2));
      const sc = lerp(s.from[0], s.to[0], t);
      const x = lerp(s.from[1], s.to[1], t);
      const y = lerp(s.from[2], s.to[2], t);
      el.style.transform = `translate3d(${x}%, ${y}%, 0) scale(${sc})`;
      const o = i === 0 ? 1 - span(p, s.end - FADE, s.end + FADE) : span(p, s.start - FADE, s.start + FADE) * (1 - span(p, s.end - FADE, s.end + FADE));
      el.style.opacity = String(o);
      // i testi restano fermi finché dura la scena
      const co = (i === 0 ? 1 : span(p, s.start + 0.005, s.start + 0.035)) * (1 - span(p, s.end - 0.03, s.end - 0.005));
      cap.style.opacity = String(co);
      cap.style.transform = `translate3d(0, ${(1 - co) * 24}px, 0)`;
    });
    if (bar.current) bar.current.style.transform = `scaleX(${p})`;
  }, []);
  useProgress(track, draw);

  return (
    <main className="pf">
      <div className="pf-track" ref={track}>
        <div className="pf-stage">
          {SHOTS.map((s, i) => (
            <div
              key={s.img}
              className="pf-shot"
              ref={(el) => {
                shots.current[i] = el;
              }}
              style={{ backgroundImage: `url(${asset(s.img)})`, transformOrigin: s.origin }}
            />
          ))}
          <div className="pf-grade" aria-hidden="true" />
          <div className="grain" aria-hidden="true" />
          <div className="pf-bars" aria-hidden="true">
            <i />
            <i />
          </div>
          {SHOTS.map((s, i) => (
            <div
              key={s.title}
              className="pf-cap"
              ref={(el) => {
                caps.current[i] = el;
              }}
            >
              <p className="pf-kicker">{s.kicker}</p>
              <h2>{s.title}</h2>
              {s.body && <p>{s.body}</p>}
            </div>
          ))}
          <div className="pf-progress" aria-hidden="true">
            <div ref={bar} />
          </div>
          <a className="pf-back" href="../">
            Prova A · Film · torna al sito
          </a>
        </div>
      </div>
    </main>
  );
}
