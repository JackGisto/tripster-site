"use client";

/**
 * La regia. Una timeline GSAP legata allo scroll muove un solo numero, `k`:
 * la posizione lungo la sequenza di forme (logo → J e Ali → camion → mappa →
 * globo). Il motore a particelle mescola la forma `floor(k)` con la successiva.
 * Le didascalie, la scheda delle tappe e i colori seguono la stessa timeline.
 *
 * "Vivi il viaggio come J / come Ali" non cambia pagina: cambia chi è in primo
 * piano tra i punti e chi racconta i testi.
 */
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { Sources } from "./Sources";
import { buildShapes, reachedStop, STOP_AT, type ShapeKey } from "./shapes";
import { createEngine, type Engine } from "./particles";
import {
  BUILD,
  CHAPTERS,
  CONTACTS,
  HERO,
  LINES,
  OUTRO,
  PEOPLE,
  type ChapterId,
  type Who,
} from "@/content/story";
import { STOPS, CURRENT_LEG } from "@/content/stops";
import { asset } from "@/lib/asset";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const VH_PER_UNIT = 12;

const SEQ: ShapeKey[] = [
  "logo", // 0
  "duo", // 1
  "walk1", // 2
  "walk2", // 3
  "walk1", // 4
  "walk2", // 5
  "duo", // 6
  "fire", // 7
  "bare", // 8
  "cell", // 9
  "exp", // 10
  "drive", // 11
  "mapEu", // 12
  "mapRoute", // 13
  "globe", // 14
];

/** Quanto "si sciolgono" i punti andando verso ciascuna forma. */
const SWIRL: Partial<Record<ShapeKey, number>> = {
  walk1: 0.08,
  walk2: 0.08,
  duo: 0.9,
  bare: 0.7,
  cell: 0.7,
  exp: 0.6,
  globe: 0.25,
  mapRoute: 0.5,
};

const P = {
  k: 0,
  route: 0,
  routeOn: 0,
  drive: 0,
  back: 0,
  spin: 0,
  camZ: 10,
  camY: 0,
};

const ease = (t: number) => t * t * (3 - 2 * t);

export function Story() {
  const root = useRef<HTMLDivElement>(null);
  const [who, setWho] = useState<Who>("j");
  const [chosen, setChosen] = useState(false);
  const [stop, setStop] = useState(-1);
  const [chapter, setChapter] = useState<ChapterId | "intro">("intro");
  const [ready, setReady] = useState(false);
  const jump = useRef<(id: ChapterId) => void>(() => {});
  const whoRef = useRef<Who>("j");
  const chosenRef = useRef(false);

  const choose = (w: Who, go = false) => {
    whoRef.current = w;
    chosenRef.current = true;
    setWho(w);
    setChosen(true);
    if (go) jump.current("noi");
  };

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const q = (sel: string) => el.querySelector(sel)!;
    const stage = q(".stage") as HTMLElement;
    const canvas = q("canvas.gl") as HTMLCanvasElement;
    let engine: Engine | null = null;
    let disposed = false;

    /* ---------- timeline ---------- */
    const tl = gsap.timeline({ defaults: { ease: "none" }, paused: true });
    const cap = (sel: string, at: number, hold: number) => {
      const node = q(sel);
      tl.fromTo(node, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1.2, ease: "power2.out" }, at);
      if (hold > 0) tl.to(node, { autoAlpha: 0, y: -40, duration: 1, ease: "power2.in" }, at + 1.2 + hold);
    };
    const bg = (at: number, dur: number, top: string, bottom: string) =>
      tl.to(stage, { "--bg-top": top, "--bg-bottom": bottom, duration: dur }, at);
    const k = (to: number, at: number, dur: number, e = "power1.inOut") =>
      tl.to(P, { k: to, duration: dur, ease: e }, at);

    tl.addLabel("intro", 0);
    tl.to(".hero-copy", { autoAlpha: 0, y: -50, duration: 2.5, ease: "power1.in" }, 2);
    tl.to(".scroll-cue", { autoAlpha: 0, duration: 1 }, 0.5);

    // J e Ali
    tl.addLabel("noi", 4.5);
    k(1, 4, 3.5);
    cap(".cap-intro", 7.5, 3);
    k(6, 12, 8.5, "none");
    cap(".cap-before", 12.4, 2.6);
    cap(".cap-idea", 17.5, 2.8);

    // il camion
    tl.addLabel("camion", 21.5);
    k(7, 21, 3.5);
    cap(".cap-truck", 24, 4.5);

    // la trasformazione
    tl.addLabel("trasformazione", 30.5);
    k(8, 30.6, 2.6);
    cap(".cap-build-0", 30, 3.6);
    k(9, 35.6, 2.6);
    cap(".cap-build-1", 35.3, 3.4);
    k(10, 40.6, 3);
    cap(".cap-build-2", 40.3, 3);
    cap(".cap-build-3", 45.3, 3);

    // si parte
    tl.addLabel("viaggio", 50);
    cap(".cap-board", 49.8, 2.2);
    k(11, 51, 3);
    tl.to(P, { drive: 1, duration: 2 }, 52.5);
    cap(".cap-go", 54.2, 3);
    bg(50, 8, "#f4dcc0", "#efe6d8");

    // la mappa
    k(12, 58.6, 3.4);
    tl.to(P, { drive: 0, duration: 1.5 }, 59);
    tl.to(P, { routeOn: 1, duration: 0.6 }, 61.4);
    tl.to(P, { route: STOP_AT[3], duration: 4 }, 62);
    k(13, 65.5, 3.5);
    tl.to(P, { route: 1, duration: 9 }, 67);
    bg(58, 6, "#eef0ea", "#e6e2d6");

    // il globo
    tl.addLabel("mondo", 77.5);
    k(14, 77, 4.5);
    tl.to(P, { back: 1, duration: 2 }, 79.5);
    bg(77, 4, "#0e1627", "#1c2840");
    tl.to(".stars", { autoAlpha: 1, duration: 3 }, 79);
    tl.to(P, { spin: Math.PI * 2, duration: 18 }, 80);
    cap(".cap-world", 82, 3.5);
    cap(".cap-volunteer", 87.8, 3.5);

    // fine
    tl.addLabel("contatti", 93.5);
    tl.to(P, { camZ: 17, camY: -2.4, duration: 5, ease: "power2.inOut" }, 93);
    tl.fromTo(".outro", { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 3, ease: "power2.out" }, 95);
    tl.to({}, { duration: 2 }, 98);

    const total = tl.duration();
    (q(".track") as HTMLElement).style.height = `${total * VH_PER_UNIT + 100}vh`;

    /* ---------- scroll ---------- */
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = reduce ? null : new Lenis({ lerp: 0.085 });
    const order: ChapterId[] = ["noi", "camion", "trasformazione", "viaggio", "mondo", "contatti"];
    const st = ScrollTrigger.create({
      trigger: q(".track"),
      start: "top top",
      end: "bottom bottom",
      animation: tl,
      scrub: true,
      onUpdate: (self) => {
        (q(".progress span") as HTMLElement).style.transform = `scaleX(${self.progress})`;
        const t = self.progress * total;
        let current: ChapterId | "intro" = "intro";
        for (const id of order) if (t >= tl.labels[id] - 0.5) current = id;
        setChapter(current);
        // chi scorre senza scegliere viaggia con J
        if (!chosenRef.current && t > 3.5) {
          chosenRef.current = true;
          setChosen(true);
        }
      },
    });
    lenis?.on("scroll", ScrollTrigger.update);
    jump.current = (id) => {
      const target = st.start + ((tl.labels[id] + 0.4) / total) * (st.end - st.start);
      if (lenis) lenis.scrollTo(target, { duration: 2.4 });
      else window.scrollTo({ top: target, behavior: "smooth" });
    };

    /* ---------- mouse e trascinamento del globo ---------- */
    const mouse = { x: 0, y: 0, tx: 0, ty: 0, px: -1, py: -1 };
    let drag = 0;
    let dragV = 0;
    let dragging = false;
    let lastX = 0;
    const onMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
      mouse.px = e.clientX;
      mouse.py = e.clientY;
      if (dragging) {
        dragV = (e.clientX - lastX) * 0.006;
        drag += dragV;
        lastX = e.clientX;
      }
    };
    const onDown = (e: PointerEvent) => {
      if (P.k < 13.5) return;
      dragging = true;
      lastX = e.clientX;
    };
    const onUp = () => (dragging = false);
    const onLeave = () => {
      mouse.px = -1;
    };
    window.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.addEventListener("pointerleave", onLeave);

    /* ---------- ciclo di disegno ---------- */
    let lastStop = -2;
    const tick = (time: number) => {
      lenis?.raf(time * 1000);
      if (!engine) return;
      const u = engine.u;
      const i = Math.min(Math.floor(P.k), SEQ.length - 2);
      const f = Math.min(1, P.k - i);
      engine.setShapes(SEQ[i], SEQ[i + 1]);
      u.uMix.value = ease(f);
      u.uSwirl.value = SWIRL[SEQ[i + 1]] ?? 1.2;
      u.uRoute.value = P.route;
      u.uRouteOn.value = P.routeOn;
      u.uDrive.value = 9 * P.drive;
      u.uBack.value = P.back;
      // primo piano: si accende dopo la scelta
      u.uFocus.value = whoRef.current === "j" ? 1 : 2;
      u.uDim.value = (u.uDim.value as number) + ((chosenRef.current ? 1 : 0) - (u.uDim.value as number)) * 0.06;

      // il globo gira con lo scroll e si può trascinare
      if (!dragging) {
        dragV *= 0.94;
        drag += dragV;
      }
      engine.points.rotation.y = P.k > 13 ? (P.spin + drag) * Math.min(1, P.k - 13) : 0;

      // camera: segue un poco il mouse
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      const cam = engine.camera;
      const fit = (cam.userData.fit as number) || 1;
      cam.position.set(mouse.x * 0.6, P.camY - mouse.y * 0.4, P.camZ * fit);
      cam.lookAt(0, P.camY, 0);
      if (mouse.px >= 0) engine.pointer(mouse.px, mouse.py);
      else (u.uMouse.value as { set: (x: number, y: number) => void }).set(99, 99);

      engine.render(time);

      const s = P.k > 11.8 && P.k < 13.6 ? reachedStop(P.route) : -1;
      if (s !== lastStop) {
        lastStop = s;
        setStop(s);
      }
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    /* ---------- costruzione delle forme ---------- */
    const n = window.innerWidth < 800 ? 11000 : 20000;
    buildShapes(q("svg.sources") as SVGSVGElement, n).then((shapes) => {
      if (disposed) return;
      engine = createEngine(canvas, shapes);
      engine.resize();
      setReady(true);
    });

    const onResize = () => engine?.resize();
    window.addEventListener("resize", onResize);
    ScrollTrigger.refresh();

    return () => {
      disposed = true;
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
      gsap.ticker.remove(tick);
      st.kill();
      tl.kill();
      lenis?.destroy();
      engine?.dispose();
    };
  }, []);

  const current = stop >= 0 ? STOPS[stop] : null;
  const other: Who = who === "j" ? "ali" : "j";

  return (
    <div ref={root} className={`story who-${who}${ready ? " ready" : ""}`}>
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
            Con gli occhi di
          </span>
          <ToggleGroup
            type="single"
            aria-labelledby="who-label"
            value={chosen ? who : ""}
            onValueChange={(v) => v && choose(v as Who)}
          >
            {(["j", "ali"] as Who[]).map((w) => (
              <ToggleGroupItem key={w} value={w} aria-label={PEOPLE[w].choose}>
                {PEOPLE[w].name}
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
          <canvas className="gl" aria-hidden="true" />
          <Sources />

          <div className="hero-copy">
            <p className="kicker">{HERO.kicker}</p>
            <p className="hero-line">{HERO.line}</p>
            <div className="choose">
              {(["j", "ali"] as Who[]).map((w) => (
                <button key={w} type="button" onClick={() => choose(w, true)}>
                  <span className="kicker">{PEOPLE[w].role}</span>
                  {PEOPLE[w].choose}
                </button>
              ))}
            </div>
          </div>
          <p className="scroll-cue">
            {HERO.cue}
            <span aria-hidden="true" />
          </p>

          <div className="caps" aria-live="polite">
            {(["intro", "before", "idea"] as const).map((key) => (
              <section key={key} className={`cap cap-${key}`}>
                <p className="kicker">
                  {PEOPLE[who].name} racconta · con {PEOPLE[other].name}
                </p>
                <h2>{LINES[key].title![who]}</h2>
              </section>
            ))}
            <section className="cap cap-truck">
              <p className="kicker">{LINES.truck.kicker}</p>
              <h2 className="big">{LINES.truck.title![who]}</h2>
              <p>{LINES.truck.body![who]}</p>
            </section>
            {BUILD.map((b, i) => (
              <section key={b.code} className={`cap cap-build cap-build-${i}`}>
                <p className="kicker">
                  La trasformazione · {b.code}/0{BUILD.length}
                </p>
                <h2>{b.title}</h2>
                <p>{b.body[who]}</p>
              </section>
            ))}
            <section className="cap cap-board">
              <h2>{LINES.board.title![who]}</h2>
            </section>
            <section className="cap cap-go">
              <h2 className="big">{LINES.go.title![who]}</h2>
            </section>
            {(["world", "volunteer"] as const).map((key) => (
              <section key={key} className={`cap cap-${key} cap-night`}>
                <p className="kicker">{LINES[key].kicker}</p>
                <h2>{LINES[key].title![who]}</h2>
                <p>{LINES[key].body![who]}</p>
              </section>
            ))}
          </div>

          <aside className={`stopcard${current ? " show" : ""}`}>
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
