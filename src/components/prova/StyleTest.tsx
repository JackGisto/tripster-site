"use client";

/**
 * Prova di stile: una sola scena, J, Ali e il camion, disegnati in SVG e
 * animati in codice. Caricature realistiche: proporzioni vere appena
 * esagerate (teste un po' più grandi), volumi con luce e ombra, niente
 * contorni da cartone. Serve a Jack per giudicare lo stile prima di
 * rifare tutte le scene.
 */
import { useEffect, useRef, useState } from "react";

const clamp = (v: number, a = 0, b = 1) => Math.min(Math.max(v, a), b);
const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const smooth = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};

type Refs = Record<string, SVGGElement | null>;

export function StyleTest() {
  const r = useRef<Refs>({});
  const set = (k: string) => (el: SVGGElement | null) => {
    r.current[k] = el;
  };
  const [run, setRun] = useState(0);
  // in verticale si inquadra solo la parte con i due e il camion
  const [tall, setTall] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-aspect-ratio: 1/1)");
    const on = () => setTall(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now() - (reduce ? 12000 : 0);
    let raf = 0;
    const tr = (k: string, v: string) => r.current[k]?.setAttribute("transform", v);
    const op = (k: string, v: number) => r.current[k]?.setAttribute("opacity", v.toFixed(3));

    const frame = (now: number) => {
      const t = (now - start) / 1000;

      // camminata: entrano da sinistra e si fermano davanti al camion
      const walk = clamp((t - 0.4) / 4.6);
      const x = -260 + 700 * ease(walk);
      const ph = ((x + 260) / 92) * Math.PI;
      const amp = walk < 1 ? clamp((1 - walk) * 5) * clamp(walk * 8) : 0;
      const legA = -Math.sin(ph) * 24 * amp;
      const kneeA = Math.max(0, Math.cos(ph)) * 30 * amp;
      const kneeB = Math.max(0, -Math.cos(ph)) * 30 * amp;
      const bob = -Math.abs(Math.cos(ph)) * 4 * amp;
      const breath = Math.sin(t * 1.7);

      // inquadratura: la camera accompagna i due, lo sfondo scorre più lento
      const cam = 70 * ease(walk);
      tr("far", `translate(${-cam * 0.15},0)`);
      tr("mid", `translate(${-cam * 0.35},0)`);
      tr("near", `translate(${-cam * 0.7},0)`);
      tr("front", `translate(${-cam},0)`);
      tr("clouds", `translate(${-cam * 0.1 + ((t * 6) % 1800)},0)`);

      /* J */
      tr("j", `translate(${x + 70},${812 + bob})`);
      tr("jLegF", `rotate(${legA},10,-192)`);
      tr("jKneeF", `rotate(${kneeA},10,-112)`);
      tr("jLegB", `rotate(${-legA},-8,-192)`);
      tr("jKneeB", `rotate(${kneeB},-8,-112)`);
      tr("jBody", `translate(0,${breath * 0.8}) `);
      // saluta verso di noi quando si ferma
      const wave = smooth((t - 5.6) / 0.6) * (1 - smooth((t - 9) / 0.7));
      const armF = -Math.sin(ph) * -16 * amp * (1 - wave) + wave * -150;
      const elbowF = 8 + wave * (-20 + Math.sin(t * 9) * 16);
      tr("jArmF", `rotate(${armF},30,-292)`);
      tr("jElbowF", `rotate(${elbowF},30,-252)`);
      tr("jArmB", `rotate(${Math.sin(ph) * -16 * amp * -1},-30,-292)`);
      tr("jElbowB", `rotate(${10},-30,-252)`);
      const jLook = smooth((t - 5.2) / 0.5);
      tr("jHead", `translate(0,-312) scale(1.1) translate(0,312) rotate(${-3 * jLook + Math.sin(ph * 2) * 1.2 * amp},0,-312) translate(${-2 * jLook},0)`);

      /* Ali */
      const ax = x - 20;
      tr("ali", `translate(${ax},${816 + bob * 0.8})`);
      tr("aLegF", `rotate(${legA * 0.55},8,-178)`);
      tr("aLegB", `rotate(${-legA * 0.55},-6,-178)`);
      tr("aBody", `translate(0,${breath * 0.7})`);
      tr("aArmF", `rotate(${Math.sin(ph) * 14 * amp},22,-276)`);
      tr("aArmB", `rotate(${-Math.sin(ph) * 14 * amp},-22,-276)`);
      // si gira verso J e sorride
      const turn = smooth((t - 5) / 0.7);
      tr("aHead", `translate(0,-296) scale(1.1) translate(0,296) rotate(${5 * turn + Math.sin(ph * 2) * amp},0,-296) translate(${3 * turn},0)`);
      tr("aHair", `rotate(${Math.sin(t * 1.3) * 1.5 + Math.sin(ph) * 2.5 * amp},0,-330)`);
      // battito di ciglia
      const bl = t % 3.6;
      const blink = bl > 3.45 ? 1 - Math.sin(((bl - 3.45) / 0.15) * Math.PI) * 0.92 : 1;
      tr("aEyes", `translate(0,${-322 * (1 - blink)}) scale(1,${blink})`);

      /* il camion: si accende quando arrivano */
      const on = smooth((t - 6.4) / 0.4);
      tr("truck", `translate(620,708) scale(.74) translate(0,${on ? Math.sin(t * 46) * 0.9 : 0})`);
      op("lights", on);
      for (let i = 0; i < 6; i++) {
        const k = ((t * (0.35 + on * 0.25) + i / 6) % 1) as number;
        const g = r.current[`puff${i}`];
        if (!g) continue;
        g.setAttribute(
          "transform",
          `translate(${636 + k * 60 + Math.sin(k * 6 + i) * 8},${-498 - k * 140}) scale(${0.4 + k * 1.6})`,
        );
        g.setAttribute("opacity", (Math.sin(k * Math.PI) * (0.18 + on * 0.4)).toFixed(3));
      }
      for (let i = 0; i < 14; i++) {
        const g = r.current[`mote${i}`];
        if (!g) continue;
        const k = (t * 0.03 + i * 0.071) % 1;
        g.setAttribute(
          "transform",
          `translate(${(i * 137) % 1600 + Math.sin(t * 0.4 + i) * 20},${700 - k * 260})`,
        );
        g.setAttribute("opacity", (Math.sin(k * Math.PI) * 0.7).toFixed(3));
      }
      tr("dust", `translate(${x - 60},812)`);
      op("dust", amp * 0.8);

      if (!reduce) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [run]);

  return (
    <main className="prova">
      <svg className="prova-svg" viewBox={tall ? "250 250 1140 620" : "0 0 1600 900"}
        preserveAspectRatio={tall ? "xMidYMid meet" : "xMidYMid slice"} role="img" aria-label="J e Ali arrivano davanti al camion al tramonto">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7fa9c9" />
            <stop offset=".45" stopColor="#e9c9a0" />
            <stop offset=".75" stopColor="#f4a96a" />
            <stop offset="1" stopColor="#f08a52" />
          </linearGradient>
          <radialGradient id="sun" cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#fff6dc" />
            <stop offset=".25" stopColor="#ffe2a8" stopOpacity=".9" />
            <stop offset="1" stopColor="#ffb070" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6c08a" stopOpacity="0" />
            <stop offset="1" stopColor="#f6c08a" stopOpacity=".55" />
          </linearGradient>
          <linearGradient id="field" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b59a5e" />
            <stop offset="1" stopColor="#8a7546" />
          </linearGradient>
          <linearGradient id="asphalt" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6d6058" />
            <stop offset="1" stopColor="#3b3532" />
          </linearGradient>
          <linearGradient id="verge" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9c8657" />
            <stop offset="1" stopColor="#5e4f33" />
          </linearGradient>
          {/* luce calda da destra (il sole), ombra a sinistra */}
          <linearGradient id="skinJ" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#b9805c" />
            <stop offset=".55" stopColor="#dca17a" />
            <stop offset="1" stopColor="#f2c196" />
          </linearGradient>
          <linearGradient id="skinA" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#d39a7a" />
            <stop offset=".55" stopColor="#efc2a2" />
            <stop offset="1" stopColor="#fbd9bd" />
          </linearGradient>
          <linearGradient id="tee" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#151517" />
            <stop offset=".6" stopColor="#26262a" />
            <stop offset="1" stopColor="#4a3c33" />
          </linearGradient>
          <linearGradient id="shorts" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#a8936c" />
            <stop offset=".6" stopColor="#cdb994" />
            <stop offset="1" stopColor="#e6d3ad" />
          </linearGradient>
          <linearGradient id="beard" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#5a3520" />
            <stop offset=".6" stopColor="#8a5530" />
            <stop offset="1" stopColor="#b07440" />
          </linearGradient>
          <linearGradient id="hairA" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#1f120c" />
            <stop offset=".7" stopColor="#3d2416" />
            <stop offset="1" stopColor="#6a3e22" />
          </linearGradient>
          <linearGradient id="top" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#cfc6b8" />
            <stop offset=".6" stopColor="#f3eee6" />
            <stop offset="1" stopColor="#fff8ec" />
          </linearGradient>
          <pattern id="ikat" width="22" height="30" patternUnits="userSpaceOnUse" patternTransform="scale(.7)">
            <rect width="22" height="30" fill="#efe2cf" />
            <path d="M11 2 C17 8 17 14 11 20 C5 14 5 8 11 2Z" fill="#8a3f22" />
            <path d="M11 7 C13.5 10 13.5 12 11 15 C8.5 12 8.5 10 11 7Z" fill="#efe2cf" />
            <path d="M0 22 C3 25 3 28 0 31 M22 22 C19 25 19 28 22 31" stroke="#b8693a" strokeWidth="2.4" fill="none" />
          </pattern>
          <linearGradient id="pantShade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#3a2010" stopOpacity=".35" />
            <stop offset=".5" stopColor="#3a2010" stopOpacity="0" />
            <stop offset="1" stopColor="#ffd9a8" stopOpacity=".18" />
          </linearGradient>
          <linearGradient id="cab" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e0533d" />
            <stop offset=".55" stopColor="#c23a2a" />
            <stop offset="1" stopColor="#8e2a1f" />
          </linearGradient>
          <linearGradient id="box" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#efe1c2" />
            <stop offset=".7" stopColor="#d9c49a" />
            <stop offset="1" stopColor="#b7a07a" />
          </linearGradient>
          <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3c4a55" />
            <stop offset=".5" stopColor="#1d262e" />
            <stop offset=".52" stopColor="#56677a" />
            <stop offset="1" stopColor="#24303a" />
          </linearGradient>
          <linearGradient id="solar" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#24395e" />
            <stop offset="1" stopColor="#4d6fa3" />
          </linearGradient>
          <radialGradient id="tyre" cx=".5" cy=".5" r=".5">
            <stop offset=".6" stopColor="#2a2725" />
            <stop offset=".9" stopColor="#1a1816" />
            <stop offset="1" stopColor="#0e0d0c" />
          </radialGradient>
          <radialGradient id="glow" cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#fff4d0" />
            <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="vignette" cx=".5" cy=".5" r=".75">
            <stop offset=".6" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#1a0c04" stopOpacity=".45" />
          </radialGradient>
          <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
          <filter id="blur2">
            <feGaussianBlur stdDeviation="1.4" />
          </filter>
        </defs>

        {/* cielo e sole */}
        <rect width="1600" height="900" fill="url(#sky)" />
        <circle cx="1230" cy="470" r="260" fill="url(#sun)" />
        <circle cx="1230" cy="470" r="46" fill="#fff3d6" />
        <g ref={set("clouds")} opacity=".8">
          {[
            [-200, 150, 1.2],
            [260, 90, 0.8],
            [700, 170, 1],
            [1100, 110, 0.7],
            [-900, 120, 1],
            [-1400, 180, 0.9],
          ].map(([cx, cy, s], i) => (
            <g key={i} transform={`translate(${cx},${cy}) scale(${s})`} filter="url(#blur2)">
              <ellipse cx="0" cy="0" rx="120" ry="18" fill="#fbe3c8" />
              <ellipse cx="-30" cy="-12" rx="60" ry="20" fill="#fde9d2" />
              <ellipse cx="40" cy="-8" rx="50" ry="14" fill="#f8d6b5" />
            </g>
          ))}
        </g>

        {/* montagne, dalla più lontana */}
        <g ref={set("far")}>
          <path
            d="M-100 560 L80 470 L190 500 L330 400 L420 440 L560 360 L700 450 L820 410 L980 480 L1120 390 L1260 460 L1400 420 L1560 480 L1760 440 L1760 620 L-100 620Z"
            fill="#a99fae"
          />
          <path d="M330 400 L360 420 L345 422 L372 440 L300 430Z M560 360 L590 382 L572 384 L600 400 L530 392Z M1120 390 L1150 410 L1132 413 L1160 430 L1090 420Z" fill="#e9e2e6" opacity=".7" />
          <rect x="-100" y="420" width="1860" height="200" fill="url(#haze)" />
        </g>
        <g ref={set("mid")}>
          <path
            d="M-100 600 C60 540 160 560 300 520 C430 486 520 540 660 520 C800 500 900 548 1040 530 C1180 512 1300 560 1460 530 C1560 512 1660 540 1760 530 L1760 660 L-100 660Z"
            fill="#8b8a72"
          />
          {Array.from({ length: 26 }, (_, i) => {
            const tx = -80 + i * 72 + ((i * 37) % 30);
            const h = 40 + ((i * 53) % 34);
            return <path key={i} d={`M${tx} 620 L${tx + 12} ${620 - h} L${tx + 24} 620Z`} fill="#5f6a4e" opacity=".9" />;
          })}
          <rect x="-100" y="540" width="1860" height="120" fill="url(#haze)" opacity=".6" />
        </g>
        <g ref={set("near")}>
          <path d="M-100 650 C200 630 500 640 800 636 C1100 632 1400 640 1760 634 L1760 700 L-100 700Z" fill="url(#field)" />
          {/* strada */}
          <rect x="-100" y="690" width="1860" height="160" fill="url(#asphalt)" />
          <rect x="-100" y="688" width="1860" height="4" fill="#cdbb92" opacity=".6" />
          {Array.from({ length: 16 }, (_, i) => (
            <rect key={i} x={-80 + i * 130} y="752" width="70" height="5" rx="2" fill="#e8dcc0" opacity=".75" />
          ))}
        </g>

        {/* il camion */}
        <g ref={set("truck")} transform="translate(560,708) scale(.74)">
          <ellipse cx="500" cy="6" rx="520" ry="22" fill="#1a1410" opacity=".45" filter="url(#soft)" />
          {/* fumo dallo scarico */}
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i} ref={set(`puff${i}`)} opacity="0">
              <circle r="22" fill="#d9d2c8" />
            </g>
          ))}
          {/* telaio */}
          <rect x="50" y="-168" width="920" height="34" rx="6" fill="#1b1a19" />
          <rect x="420" y="-140" width="200" height="40" rx="6" fill="#2b2a28" />
          <rect x="470" y="-132" width="100" height="26" rx="4" fill="#5b5752" />
          {/* cellula abitativa */}
          <rect x="30" y="-500" width="600" height="336" rx="18" fill="url(#box)" />
          <rect x="30" y="-500" width="600" height="336" rx="18" fill="none" stroke="#9c8762" strokeWidth="3" />
          <path d="M30 -260 H630" stroke="#a48d66" strokeWidth="3" />
          <path d="M30 -244 H630" stroke="#c2463a" strokeWidth="9" />
          <rect x="70" y="-440" width="140" height="92" rx="14" fill="#2b2622" />
          <rect x="78" y="-432" width="124" height="76" rx="10" fill="url(#glass)" />
          <rect x="440" y="-440" width="150" height="92" rx="14" fill="#2b2622" />
          <rect x="448" y="-432" width="134" height="76" rx="10" fill="url(#glass)" />
          {/* porta */}
          <rect x="268" y="-452" width="104" height="270" rx="10" fill="#e3d3b0" stroke="#9c8762" strokeWidth="3" />
          <rect x="290" y="-430" width="60" height="70" rx="8" fill="url(#glass)" />
          <rect x="352" y="-320" width="8" height="28" rx="3" fill="#6b5f50" />
          <text x="80" y="-292" fontSize="52" fontWeight={800} fontStyle="italic" fill="#2b2620" fontFamily="var(--font-display), sans-serif" letterSpacing="2">
            TRIPSTER
          </text>
          {/* scaletta posteriore */}
          <g stroke="#3a3632" strokeWidth="6" strokeLinecap="round">
            <path d="M14 -480 V-150 M-14 -480 V-150" />
            {Array.from({ length: 9 }, (_, i) => (
              <path key={i} d={`M-14 ${-460 + i * 36} H14`} />
            ))}
          </g>
          {/* tetto: pannelli e portapacchi */}
          <rect x="60" y="-520" width="500" height="12" rx="3" fill="#3a3632" />
          <path d="M80 -546 L300 -546 L290 -522 L70 -522Z M320 -546 L540 -546 L530 -522 L310 -522Z" fill="url(#solar)" />
          <path d="M80 -546 L300 -546 M320 -546 L540 -546" stroke="#9db6dd" strokeWidth="2" />
          {/* cabina */}
          <path d="M650 -150 V-470 Q650 -486 668 -486 H900 Q930 -486 942 -456 L962 -380 Q968 -360 968 -340 V-150Z" fill="url(#cab)" />
          <path d="M650 -150 V-470 Q650 -486 668 -486 H900 Q930 -486 942 -456 L962 -380 Q968 -360 968 -340 V-150Z" fill="none" stroke="#6f1f17" strokeWidth="3" />
          <rect x="680" y="-462" width="118" height="112" rx="8" fill="url(#glass)" />
          <path d="M818 -462 H908 Q922 -462 928 -446 L944 -380 Q946 -350 930 -350 H818Z" fill="url(#glass)" />
          <path d="M808 -470 V-180 M672 -180 H960" stroke="#7a2219" strokeWidth="3" />
          <rect x="760" y="-320" width="34" height="8" rx="3" fill="#2a1a16" />
          <rect x="890" y="-320" width="34" height="8" rx="3" fill="#2a1a16" />
          {/* gradino */}
          <rect x="820" y="-168" width="70" height="14" rx="3" fill="#8f8a84" />
          {/* paraurti e fari */}
          <rect x="930" y="-196" width="58" height="56" rx="8" fill="#222" />
          <rect x="950" y="-300" width="26" height="40" rx="6" fill="#efe9d8" />
          <g ref={set("lights")} opacity="0">
            <circle cx="990" cy="-280" r="90" fill="url(#glow)" />
            <circle cx="770" cy="-504" r="70" fill="url(#glow)" />
          </g>
          {/* barra luci, snorkel, specchio */}
          <rect x="700" y="-504" width="170" height="16" rx="5" fill="#26231f" />
          {Array.from({ length: 6 }, (_, i) => (
            <rect key={i} x={708 + i * 27} y="-500" width="18" height="8" rx="2" fill="#f4ead0" />
          ))}
          <path d="M934 -470 V-500 Q934 -512 922 -512 H900" stroke="#1d1b19" strokeWidth="14" fill="none" strokeLinecap="round" />
          <path d="M940 -470 L952 -200" stroke="#1d1b19" strokeWidth="14" strokeLinecap="round" />
          <path d="M966 -430 L996 -420 V-360" stroke="#1d1b19" strokeWidth="5" fill="none" />
          <rect x="986" y="-400" width="20" height="50" rx="5" fill="#1d1b19" />
          {/* scarico verticale */}
          <rect x="628" y="-500" width="14" height="330" rx="6" fill="#3d3935" />
          {/* passaruota e ruote */}
          {[230, 800].map((cx) => (
            <g key={cx}>
              <path d={`M${cx - 110} -150 Q${cx} -260 ${cx + 110} -150Z`} fill="#141312" />
              <circle cx={cx} cy={-74} r="78" fill="url(#tyre)" />
              {Array.from({ length: 20 }, (_, i) => {
                const a = (i / 20) * Math.PI * 2;
                return (
                  <rect
                    key={i}
                    x={cx - 6}
                    y={-74 - 80}
                    width="12"
                    height="12"
                    rx="2"
                    fill="#1c1a18"
                    transform={`rotate(${(a * 180) / Math.PI},${cx},-74)`}
                  />
                );
              })}
              <circle cx={cx} cy={-74} r="40" fill="#4a4642" />
              <circle cx={cx} cy={-74} r="34" fill="#2c2a28" />
              <circle cx={cx} cy={-74} r="14" fill="#7c766f" />
              {Array.from({ length: 8 }, (_, i) => {
                const a = (i / 8) * Math.PI * 2;
                return <circle key={i} cx={cx + Math.cos(a) * 24} cy={-74 + Math.sin(a) * 24} r="3.4" fill="#8a847c" />;
              })}
            </g>
          ))}
          {/* luce del tramonto sulla fiancata */}
        </g>

        {/* pulviscolo nella luce */}
        {Array.from({ length: 14 }, (_, i) => (
          <g key={i} ref={set(`mote${i}`)} opacity="0">
            <circle r={1.4 + (i % 3)} fill="#fff1cf" />
          </g>
        ))}

        <g ref={set("front")}>
          {/* polvere sollevata dai passi */}
          <g ref={set("dust")} opacity="0">
            <ellipse cx="0" cy="0" rx="90" ry="10" fill="#c8ad80" filter="url(#soft)" />
          </g>

          {/* ---------------- ALI ---------------- */}
          <g ref={set("ali")} transform="translate(-300,816)">
            <ellipse cx="6" cy="2" rx="58" ry="9" fill="#1a1008" opacity=".35" filter="url(#blur2)" />
            {/* capelli dietro */}
            <g ref={set("aHair")}>
              <path
                d="M-30 -346 C-44 -304 -48 -258 -40 -214 C-30 -204 -12 -202 0 -208 C8 -226 6 -256 4 -290 L30 -300 C36 -330 30 -372 -30 -346Z"
                fill="url(#hairA)"
              />
              <path d="M-34 -300 C-38 -270 -38 -246 -32 -222 M-22 -310 C-28 -280 -26 -250 -18 -216 M-10 -300 C-12 -270 -10 -240 -6 -214" stroke="#5a3520" strokeWidth="1.4" fill="none" opacity=".7" />
            </g>
            {/* braccio dietro */}
            <g ref={set("aArmB")}>
              <path d="M-30 -280 C-36 -250 -36 -224 -34 -200 C-33 -186 -30 -176 -28 -168 L-20 -168 C-20 -190 -18 -230 -16 -278Z" fill="#c48a6a" />
              <ellipse cx="-25" cy="-160" rx="7" ry="10" fill="#c48a6a" />
            </g>
            {/* gamba dietro */}
            <g ref={set("aLegB")}>
              <path d="M-20 -182 L8 -182 L22 -8 L-28 -8Z" fill="url(#ikat)" />
              <path d="M-20 -182 L8 -182 L22 -8 L-28 -8Z" fill="#2a1408" opacity=".3" />
              <path d="M-16 -10 L-16 0 L16 0 C20 0 20 -8 12 -10Z" fill="#dcdad4" />
            </g>
            <g ref={set("aBody")}>
              {/* gamba davanti */}
              <g ref={set("aLegF")}>
                <path d="M-8 -184 L22 -184 L38 -6 L-16 -6Z" fill="url(#ikat)" />
                <path d="M-8 -184 L22 -184 L38 -6 L-16 -6Z" fill="url(#pantShade)" />
                <path d="M-16 -6 Q11 -2 38 -6" stroke="#8a3f22" strokeWidth="3" fill="none" />
                <path d="M2 -8 L2 2 L36 2 C41 2 40 -7 30 -8Z" fill="#f4f3ef" stroke="#c9c5bc" strokeWidth="1.2" />
              </g>
              {/* vita e top */}
              <path d="M-26 -196 C-28 -188 -28 -182 -26 -176 L28 -176 C30 -182 30 -188 28 -196Z" fill="url(#ikat)" />
              <path d="M-26 -196 H28" stroke="#8a3f22" strokeWidth="2" />
              <path
                d="M-24 -284 C-28 -266 -26 -250 -20 -236 C-16 -224 -20 -206 -24 -192 L26 -192 C22 -206 18 -224 22 -236 C28 -250 30 -266 26 -284 C14 -292 -12 -292 -24 -284Z"
                fill="url(#top)"
              />
              {/* scollatura, collana */}
              <path d="M-8 -288 L4 -266 L14 -288Z" fill="url(#skinA)" />
              <rect x="-6" y="-304" width="16" height="20" rx="6" fill="url(#skinA)" />
              <path d="M-8 -288 Q3 -268 14 -288" stroke="#c9a24a" strokeWidth="1.6" fill="none" />
              <circle cx="3" cy="-273" r="2.6" fill="#d9b45c" />
              {/* volant sulle spalle */}
              <path d="M-30 -284 q5 -8 10 0 q5 -8 10 0 q3 -6 6 -2 L-6 -276 L-28 -274Z" fill="#fffaf2" />
              <path d="M32 -284 q-5 -8 -10 0 q-5 -8 -10 0 q-3 -6 -6 -2 L12 -276 L30 -274Z" fill="#fffaf2" />
              <path d="M-22 -230 C-6 -226 10 -226 24 -230" stroke="#d8cfc1" strokeWidth="1.5" fill="none" />
              {/* testa */}
              <g ref={set("aHead")}>
                <path d="M-21 -322 C-22 -348 -10 -356 2 -356 C16 -356 24 -346 23 -322 C22 -302 14 -294 2 -293 C-10 -294 -20 -302 -21 -322Z" fill="url(#skinA)" />
                <ellipse cx="-20" cy="-320" rx="4" ry="7" fill="#d39a7a" />
                <path d="M-21 -322 C-20 -304 -12 -296 0 -293 C-10 -300 -15 -310 -15 -324Z" fill="#b7785a" opacity=".25" />
                {/* occhi */}
                <g ref={set("aEyes")}>
                  <path d="M-12 -323 q5 -4 10 0 q-5 3 -10 0Z" fill="#fff" />
                  <path d="M7 -323 q5 -4 10 0 q-5 3 -10 0Z" fill="#fff" />
                  <circle cx="-6" cy="-323" r="2.4" fill="#3a2414" />
                  <circle cx="12.5" cy="-323" r="2.4" fill="#3a2414" />
                  <path d="M-13 -324 q6 -5 12 0 M6 -324 q6 -5 12 0" stroke="#2a1a10" strokeWidth="1.4" fill="none" />
                </g>
                <path d="M-13 -330 q6 -4 12 -1 M6 -331 q6 -3 12 1" stroke="#3a2416" strokeWidth="2" fill="none" strokeLinecap="round" />
                <path d="M4 -320 q3 7 0 11 q-2 1 -4 0" stroke="#b77f60" strokeWidth="1.6" fill="none" />
                <ellipse cx="-9" cy="-310" rx="5" ry="3" fill="#e88f7a" opacity=".35" />
                <ellipse cx="15" cy="-310" rx="5" ry="3" fill="#e88f7a" opacity=".35" />
                <path d="M-5 -303 Q3 -296 11 -303 Q3 -300 -5 -303Z" fill="#b2493f" />
                <path d="M-4 -302.6 Q3 -299 10 -302.6" stroke="#fff" strokeWidth="1.2" fill="none" />
                {/* capelli davanti, riga in mezzo */}
                <path
                  d="M-24 -318 C-28 -350 -10 -364 4 -362 C20 -362 30 -350 26 -318 C22 -336 16 -346 4 -350 C-6 -346 -16 -338 -24 -318Z"
                  fill="url(#hairA)"
                />
                <path d="M26 -318 C30 -300 30 -284 24 -268 C22 -290 22 -304 20 -320Z" fill="#3d2416" />
              </g>
              {/* braccio davanti */}
              <g ref={set("aArmF")}>
                <path d="M18 -280 C26 -250 28 -224 26 -200 C25 -186 22 -176 20 -168 L28 -168 C32 -190 34 -230 32 -278Z" fill="url(#skinA)" />
                <ellipse cx="25" cy="-160" rx="7" ry="10" fill="#e6b393" />
                <path d="M21 -196 h10" stroke="#c9a24a" strokeWidth="2.4" />
              </g>
            </g>
          </g>

          {/* ---------------- J ---------------- */}
          <g ref={set("j")} transform="translate(-200,812)">
            <ellipse cx="8" cy="2" rx="66" ry="10" fill="#1a1008" opacity=".38" filter="url(#blur2)" />
            {/* braccio dietro */}
            <g ref={set("jArmB")}>
              <path d="M-42 -296 C-46 -280 -46 -264 -44 -250 L-20 -250 C-18 -266 -18 -284 -20 -298Z" fill="#141416" />
              <g ref={set("jElbowB")}>
                <path d="M-42 -252 C-44 -230 -42 -210 -38 -196 L-26 -196 C-24 -212 -22 -232 -22 -252Z" fill="#a87050" />
                <ellipse cx="-32" cy="-188" rx="9" ry="11" fill="#a87050" />
              </g>
            </g>
            {/* gamba dietro */}
            <g ref={set("jLegB")}>
              <path d="M-24 -196 L10 -196 L12 -110 L-22 -108Z" fill="#a8936c" />
              <g ref={set("jKneeB")}>
                <path d="M-19 -112 C-21 -84 -18 -56 -15 -40 L1 -40 C4 -58 7 -84 5 -112Z" fill="#a87050" />
                <rect x="-17" y="-52" width="20" height="30" rx="4" fill="#d8d6d0" />
                <path d="M-20 -24 L-20 -4 L22 -4 C28 -4 28 -14 18 -18 L2 -24Z" fill="#111" />
                <rect x="-20" y="-6" width="44" height="6" rx="2" fill="#bdbab4" />
              </g>
            </g>
            <g ref={set("jBody")}>
              {/* gamba davanti */}
              <g ref={set("jLegF")}>
                <path d="M-6 -196 L28 -196 L30 -108 L-4 -110Z" fill="url(#shorts)" />
                <path d="M-4 -112 L30 -110" stroke="#9b8660" strokeWidth="3" />
                <path d="M6 -176 l2 30" stroke="#9b8660" strokeWidth="2" />
                <g ref={set("jKneeF")}>
                  <path d="M-1 -112 C-3 -84 0 -56 3 -40 L19 -40 C22 -58 25 -84 23 -112Z" fill="url(#skinJ)" />
                  <path d="M6 -92 c3 6 8 8 12 6" stroke="#9a6446" strokeWidth="1.4" fill="none" opacity=".6" />
                  <rect x="1" y="-54" width="21" height="32" rx="4" fill="#f4f2ee" />
                  <path d="M1 -48 h21" stroke="#2a2a2a" strokeWidth="2" />
                  <path d="M-2 -24 L-2 -4 L40 -4 C47 -4 46 -15 36 -18 L20 -24Z" fill="#1a1a1a" />
                  <path d="M10 -20 l14 4" stroke="#555" strokeWidth="1.5" />
                  <rect x="-2" y="-6" width="46" height="6" rx="2" fill="#efede8" />
                </g>
              </g>
              {/* busto: t-shirt nera */}
              <path
                d="M-40 -300 C-46 -280 -42 -236 -36 -186 L36 -186 C40 -236 44 -280 38 -300 C22 -310 -22 -310 -40 -300Z"
                fill="url(#tee)"
              />
              <path d="M-36 -190 C-10 -184 14 -184 36 -190 L36 -182 L-36 -182Z" fill="#0d0d0e" />
              <path d="M12 -274 l8 -8 l8 8" stroke="#e9e4da" strokeWidth="2.4" fill="none" strokeLinecap="round" />
              {/* collo */}
              <path d="M-12 -318 L-12 -298 C-4 -292 8 -292 14 -298 L14 -318Z" fill="url(#skinJ)" />
              {/* testa */}
              <g ref={set("jHead")}>
                <path d="M-25 -344 C-26 -372 -12 -380 2 -380 C18 -380 28 -370 27 -344 C26 -322 18 -310 2 -308 C-12 -310 -24 -322 -25 -344Z" fill="url(#skinJ)" />
                <ellipse cx="-24" cy="-342" rx="5" ry="9" fill="#b9805c" />
                {/* barba piena */}
                <path
                  d="M-25 -350 C-27 -326 -22 -304 -10 -294 C-2 -286 10 -284 18 -292 C28 -302 31 -322 28 -350 C24 -336 20 -330 14 -330 C8 -326 -2 -326 -8 -330 C-14 -330 -20 -336 -25 -350Z"
                  fill="url(#beard)"
                />
                <path d="M-6 -330 C-2 -334 10 -334 14 -330 C10 -326 -2 -326 -6 -330Z" fill="#6b3f22" />
                <path d="M-1 -324 Q4 -321 9 -324" stroke="#c8706a" strokeWidth="2" fill="none" />
                <path d="M-14 -312 q4 4 2 10 M14 -304 q4 -2 4 -8" stroke="#4a2a16" strokeWidth="1.4" fill="none" opacity=".6" />
                {/* naso */}
                <path d="M6 -350 C9 -342 11 -338 8 -335 C6 -334 3 -334 2 -336" stroke="#9a6446" strokeWidth="1.6" fill="none" />
                {/* occhiali da sole */}
                <path d="M-18 -356 H-1 Q0 -346 -4 -344 H-14 Q-19 -346 -18 -356Z" fill="#121315" />
                <path d="M5 -356 H22 Q23 -346 18 -344 H9 Q4 -346 5 -356Z" fill="#121315" />
                <path d="M-1 -354 H5 M-18 -355 L-25 -352" stroke="#121315" strokeWidth="2" />
                <path d="M-14 -353 l5 -1 M9 -353 l5 -1" stroke="#6d7a88" strokeWidth="1.6" />
                {/* cappellino nero */}
                <path d="M-27 -360 C-28 -388 -8 -396 4 -396 C22 -396 30 -384 28 -360 C12 -366 -10 -366 -27 -360Z" fill="#141416" />
                <path d="M16 -364 C30 -368 44 -366 50 -360 C46 -356 30 -356 16 -358Z" fill="#0b0b0c" />
                <rect x="-4" y="-384" width="12" height="9" rx="2" fill="#efe9dc" />
              </g>
              {/* braccio davanti */}
              <g ref={set("jArmF")}>
                <path d="M22 -298 C38 -292 44 -276 44 -250 L20 -250 C18 -266 18 -284 22 -298Z" fill="url(#tee)" />
                <g ref={set("jElbowF")}>
                  <path d="M22 -252 C20 -230 22 -210 26 -196 L40 -196 C42 -212 44 -232 44 -252Z" fill="url(#skinJ)" />
                  <path d="M26 -236 c6 -2 10 2 12 8 M28 -222 c4 0 8 2 8 6" stroke="#3b4856" strokeWidth="1.6" fill="none" opacity=".55" />
                  <ellipse cx="33" cy="-187" rx="10" ry="12" fill="#e0a77e" />
                </g>
              </g>
            </g>
          </g>

          {/* bordo strada in primo piano */}
          <path d="M-100 838 C300 830 700 836 1100 832 C1400 829 1600 834 1860 832 L1860 960 L-100 960Z" fill="url(#verge)" />
          {Array.from({ length: 60 }, (_, i) => {
            const gx = -90 + i * 32 + ((i * 17) % 13);
            const gh = 10 + ((i * 29) % 16);
            return <path key={i} d={`M${gx} 840 q3 -${gh} 6 -${gh + 4} q-1 ${gh / 2} 2 ${gh + 4}Z`} fill="#6e5c36" />;
          })}
        </g>

        {/* luce: calore da destra, vignettatura da obiettivo */}
        <rect width="1600" height="900" fill="url(#vignette)" pointerEvents="none" />
      </svg>

      <div className="prova-ui">
        <p className="prova-kicker">Prova di stile · Scena: si parte</p>
        <h1>J, Ali e il camion, come caricature realistiche</h1>
        <p>
          Disegnati e animati in codice, senza immagini esterne. Se lo stile ti convince, rifacciamo così tutte le
          scene del sito.
        </p>
        <div className="prova-actions">
          <button type="button" className="button" onClick={() => setRun((n) => n + 1)}>
            Rivedi la scena
          </button>
          <a className="button prova-back" href="../">
            Torna al sito
          </a>
        </div>
      </div>
    </main>
  );
}
