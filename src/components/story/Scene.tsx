/**
 * L'illustrazione della prima metà del racconto: paesaggio, J e Ali, il camion.
 *
 * È un solo SVG da 1600×900. Ogni pezzo che si muove ha un `data-part` che
 * Story.tsx usa per animarlo con lo scroll. Qui c'è solo il disegno.
 */

const W = 1600;
export const GROUND = 760;

/** Crea un profilo collinare che si ripete senza giunture ogni 1600 px. */
function ridge(ys: number[], bottom: number): string {
  const step = W / (ys.length - 1);
  let d = `M0,${bottom} L0,${ys[0]}`;
  for (let i = 1; i < ys.length; i++) {
    const x0 = (i - 1) * step;
    const x1 = i * step;
    const mx = (x0 + x1) / 2;
    d += ` C${mx},${ys[i - 1]} ${mx},${ys[i]} ${x1},${ys[i]}`;
  }
  return `${d} L${W},${bottom} Z`;
}

/** Montagne con le punte: spezzata invece di curve. */
function peaks(ys: number[], bottom: number): string {
  const step = W / (ys.length - 1);
  return `M0,${bottom} ` + ys.map((y, i) => `L${i * step},${y}`).join(" ") + ` L${W},${bottom} Z`;
}

const FAR = peaks([520, 430, 480, 360, 455, 400, 470, 340, 440, 500, 410, 470, 520], 760);
const FAR_SNOW = [
  // piccoli cappucci di neve sulle cime più alte
  "M363,370 L400,360 L440,382 L418,380 L400,372 L380,384 Z",
  "M920,352 L933,340 L960,362 L945,360 L932,352 L922,364 Z",
];
const MID = ridge([610, 585, 600, 570, 595, 620, 590, 575, 605, 610], 760);
const NEAR = ridge([690, 675, 700, 680, 665, 690, 700, 680, 690], 760);

/** Alberi sul crinale medio: [x, y, scala]. */
const TREES: [number, number, number][] = [
  [70, 650, 1], [130, 660, 0.8], [330, 640, 1.2], [380, 650, 0.9], [610, 660, 1],
  [840, 645, 1.1], [890, 655, 0.8], [1120, 650, 1], [1190, 662, 0.7], [1420, 648, 1.15], [1480, 660, 0.85],
];

function Tree({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect x={-3} y={-10} width={6} height={30} fill="#5b4632" />
      <path d="M0,-70 L22,-8 L-22,-8 Z" fill="#3f6248" />
      <path d="M0,-90 L17,-40 L-17,-40 Z" fill="#4d7556" />
    </g>
  );
}

function Cloud({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} fill="#fffaf2">
      <ellipse cx={0} cy={0} rx={70} ry={24} />
      <ellipse cx={-30} cy={-14} rx={34} ry={24} />
      <ellipse cx={18} cy={-22} rx={40} ry={30} />
    </g>
  );
}

function Tile({ children, id }: { children: React.ReactNode; id: string }) {
  // Lo stesso pezzo ripetuto: scorrendo di 1600 px torna identico, e quando
  // l'inquadratura si allontana i bordi restano fuori campo.
  return (
    <g data-part={id}>
      {[-2, -1, 0, 1, 2, 3].map((k) => (
        <g key={k} transform={`translate(${k * (W - 0.75)},0)`}>
          {children}
        </g>
      ))}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  Le persone                                                                 */
/* -------------------------------------------------------------------------- */

const SKIN = "#e7b48f";
const SKIN_SHADE = "#d39c76";

/** J: cappellino, occhiali da sole, barba, maglietta nera, bermuda. */
function PersonJ() {
  const leg = (
    <>
      <rect x={-9} y={-92} width={18} height={42} rx={4} fill="#cdb98f" />
      <rect x={-6} y={-54} width={12} height={36} rx={5} fill={SKIN} />
      <rect x={-6.5} y={-24} width={13} height={14} rx={3} fill="#f4f1ea" />
      <path d="M-8,-11 h20 q7,0 7,6 v5 h-27 z" fill="#232323" />
    </>
  );
  const arm = (
    <>
      <rect x={-8} y={-150} width={16} height={26} rx={6} fill="#1f2022" />
      <rect x={-6} y={-128} width={12} height={44} rx={6} fill={SKIN} />
      <circle cx={0} cy={-84} r={7} fill={SKIN} />
    </>
  );
  return (
    <g data-part="j">
      <ellipse cx={4} cy={1} rx={26} ry={5} fill="rgba(40,30,20,.22)" />
      <g data-bob>
        <g data-limb="leg-back">
          <g filter="url(#shade)">{leg}</g>
        </g>
        <g data-limb="arm-back">
          <g filter="url(#shade)">{arm}</g>
        </g>
        {/* busto */}
        <path d="M-21,-152 Q0,-160 21,-152 L25,-112 Q26,-92 18,-88 L-20,-88 Q-24,-110 -21,-152 Z" fill="#1f2022" />
        {/* testa */}
        <rect x={-6} y={-166} width={12} height={14} fill={SKIN_SHADE} />
        <circle cx={3} cy={-178} r={17} fill={SKIN} />
        <path d="M-12,-176 Q-12,-152 6,-152 Q22,-152 21,-172 L14,-170 Q8,-166 -2,-168 Z" fill="#8f4b2b" />
        <rect x={6} y={-184} width={16} height={7} rx={2} fill="#151515" />
        <path d="M-15,-183 Q-14,-200 4,-200 Q20,-200 20,-186 Z" fill="#191919" />
        <path d="M12,-187 h18 q2,3 -2,4 h-16 z" fill="#191919" />
        <g data-limb="leg-front">{leg}</g>
        <g data-limb="arm-front">{arm}</g>
      </g>
    </g>
  );
}

/** Ali: capelli lunghi scuri, top bianco, pantaloni larghi a fantasia. */
function PersonAli() {
  const leg = (
    <>
      <path d="M-11,-96 L11,-96 L17,-14 L-15,-14 Z" fill="url(#ikat)" />
      <path d="M-8,-12 h18 q6,0 6,6 v6 h-24 z" fill="#d9d5cc" />
    </>
  );
  const arm = (
    <>
      <circle cx={0} cy={-142} r={10} fill="#f4efe6" />
      <rect x={-5} y={-140} width={10} height={56} rx={5} fill={SKIN} />
      <circle cx={0} cy={-84} r={6.5} fill={SKIN} />
    </>
  );
  return (
    <g data-part="ali">
      <ellipse cx={3} cy={1} rx={24} ry={5} fill="rgba(40,30,20,.22)" />
      <g data-bob>
        {/* capelli dietro */}
        <path d="M-16,-182 Q-24,-150 -18,-128 Q-6,-124 6,-130 L4,-182 Z" fill="#2b1c15" />
        <g data-limb="leg-back">
          <g filter="url(#shade)">{leg}</g>
        </g>
        <g data-limb="arm-back">
          <g filter="url(#shade)">{arm}</g>
        </g>
        <path d="M-17,-148 Q0,-154 17,-148 L19,-104 L-18,-104 Z" fill="#f4efe6" />
        <path d="M-19,-110 L19,-110 L22,-90 L-21,-90 Z" fill="url(#ikat)" />
        <rect x={-5} y={-162} width={10} height={14} fill={SKIN_SHADE} />
        <circle cx={3} cy={-176} r={15.5} fill={SKIN} />
        <path d="M-13,-178 Q-12,-198 6,-196 Q20,-194 19,-180 Q8,-186 -4,-182 Z" fill="#2b1c15" />
        <circle cx={12} cy={-176} r={1.6} fill="#2b1c15" />
        <path d="M10,-166 q4,2 7,0" stroke="#a5523e" strokeWidth={1.6} fill="none" strokeLinecap="round" />
        <g data-limb="leg-front">{leg}</g>
        <g data-limb="arm-front">{arm}</g>
      </g>
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  Il camion                                                                  */
/* -------------------------------------------------------------------------- */

const RED = "#c7271d";
const RED_DARK = "#9e1c15";
const SAND = "#d8c29a";
const SAND_DARK = "#b49c72";
const GLASS = "#2c3d47";

function Wheel({ cx }: { cx: number }) {
  return (
    <g data-part="tyre">
      <g data-part="spin">
        <circle cx={cx} cy={-52} r={52} fill="#1b1b1c" />
        <circle cx={cx} cy={-52} r={49} fill="none" stroke="#2b2b2d" strokeWidth={6} strokeDasharray="7 6" />
        <circle cx={cx} cy={-52} r={28} fill="#3b3d40" />
        <circle cx={cx} cy={-52} r={22} fill="#2a2c2e" />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <circle
            key={a}
            cx={cx + Math.cos((a * Math.PI) / 180) * 14}
            cy={-52 + Math.sin((a * Math.PI) / 180) * 14}
            r={3}
            fill="#8d9195"
          />
        ))}
        <circle cx={cx} cy={-52} r={6} fill="#8d9195" />
      </g>
    </g>
  );
}

function Truck() {
  return (
    <g data-part="truck">
      <ellipse cx={360} cy={4} rx={390} ry={14} fill="rgba(40,30,20,.22)" />
      <g data-part="body">
        {/* telaio */}
        <rect x={24} y={-104} width={670} height={24} rx={4} fill="#262626" />
        <rect x={110} y={-120} width={120} height={20} rx={10} fill="#2f2f2f" />
        <rect x={520} y={-120} width={120} height={20} rx={10} fill="#2f2f2f" />

        {/* ---- versione pompieri ---- */}
        <g data-part="fire-box">
          <rect x={18} y={-330} width={446} height={226} rx={4} fill={RED} />
          <rect x={18} y={-330} width={446} height={38} fill={RED_DARK} />
          {[38, 182, 322].map((x, i) => (
            <g key={x} data-part="shutter">
              <rect x={x} y={-284} width={i === 2 ? 126 : 132} height={160} rx={3} fill="#cfd2d6" />
              {Array.from({ length: 15 }, (_, k) => (
                <line key={k} x1={x} x2={x + (i === 2 ? 126 : 132)} y1={-276 + k * 10} y2={-276 + k * 10} stroke="#b2b6bb" strokeWidth={1.4} />
              ))}
            </g>
          ))}
          <rect x={18} y={-118} width={446} height={8} fill="#f2c200" />
          <text x={36} y={-303} fontSize={25} fontWeight={800} fill="#f2c200" fontFamily="Arial, sans-serif" letterSpacing={1}>
            FEUERWEHR
          </text>
        </g>
        <g data-part="ladder">
          <rect x={0} y={-356} width={476} height={6} rx={2} fill="#d7dadd" />
          <rect x={0} y={-344} width={476} height={6} rx={2} fill="#c3c7cb" />
          {Array.from({ length: 24 }, (_, k) => (
            <rect key={k} x={8 + k * 19.5} y={-352} width={3} height={12} fill="#aeb2b7" />
          ))}
          <rect x={60} y={-338} width={8} height={10} fill="#8f9398" />
          <rect x={400} y={-338} width={8} height={10} fill="#8f9398" />
        </g>

        {/* ---- versione expedition ---- */}
        <g data-part="cell">
          <rect x={8} y={-368} width={462} height={266} rx={16} fill={SAND} />
          <rect x={8} y={-368} width={462} height={266} rx={16} fill="none" stroke={SAND_DARK} strokeWidth={4} />
          <rect x={8} y={-150} width={462} height={10} fill={SAND_DARK} />
          <g data-part="windows">
            <rect x={52} y={-318} width={118} height={74} rx={12} fill={GLASS} stroke="#2a2a2a" strokeWidth={5} />
            <rect x={60} y={-311} width={40} height={60} rx={6} fill="#4c6470" opacity={0.7} />
            <rect x={318} y={-318} width={110} height={74} rx={12} fill={GLASS} stroke="#2a2a2a" strokeWidth={5} />
            <rect x={326} y={-311} width={36} height={60} rx={6} fill="#4c6470" opacity={0.7} />
          </g>
          <g data-part="door">
            <rect x={206} y={-322} width={78} height={204} rx={10} fill="#ccb488" stroke={SAND_DARK} strokeWidth={3} />
            <rect x={222} y={-304} width={46} height={46} rx={8} fill={GLASS} />
            <rect x={268} y={-214} width={6} height={22} rx={3} fill="#3a3a3a" />
          </g>
          <g data-part="logo">
            <text x={60} y={-176} fontSize={40} fontWeight={800} fontStyle="italic" fill="#2b2620" fontFamily="var(--font-display), sans-serif" letterSpacing={2}>
              TRIPSTER
            </text>
          </g>
          <g data-part="sand-tracks">
            <rect x={300} y={-196} width={150} height={20} rx={4} fill="#e07a1f" />
            {Array.from({ length: 9 }, (_, k) => (
              <rect key={k} x={308 + k * 16} y={-192} width={8} height={12} rx={2} fill="#b85d12" />
            ))}
          </g>
          <g data-part="jerrycans">
            <rect x={-14} y={-260} width={22} height={34} rx={3} fill="#3f5c3a" />
            <rect x={-14} y={-220} width={22} height={34} rx={3} fill="#3f5c3a" />
          </g>
        </g>
        <g data-part="roof">
          <rect x={26} y={-392} width={428} height={6} rx={2} fill="#2c2c2c" />
          {[40, 150, 260, 370].map((x) => (
            <rect key={x} x={x} y={-388} width={6} height={22} fill="#2c2c2c" />
          ))}
          <g data-part="solar">
            <path d="M44,-404 L172,-404 L166,-392 L50,-392 Z" fill="#1e3c6e" />
            <path d="M184,-404 L312,-404 L306,-392 L190,-392 Z" fill="#1e3c6e" />
            <path d="M44,-404 L172,-404" stroke="#7fa6d9" strokeWidth={2} />
            <path d="M184,-404 L312,-404" stroke="#7fa6d9" strokeWidth={2} />
          </g>
          <rect x={330} y={-418} width={110} height={26} rx={6} fill="#3a3d40" />
          <rect x={40} y={-364} width={160} height={12} rx={6} fill="#8a8f93" />
        </g>

        {/* ---- cabina (resta rossa: è il pezzo di storia che ci teniamo) ---- */}
        <g data-part="cab">
          <path d="M476,-104 L476,-326 Q476,-334 484,-334 L676,-334 Q694,-334 698,-316 L716,-140 L716,-104 Z" fill={RED} />
          <path d="M600,-318 L682,-318 Q690,-318 692,-308 L700,-232 L600,-232 Z" fill={GLASS} />
          <rect x={500} y={-318} width={84} height={82} rx={6} fill={GLASS} />
          <rect x={506} y={-312} width={30} height={70} rx={4} fill="#4c6470" opacity={0.6} />
          <line x1={594} x2={594} y1={-326} y2={-112} stroke={RED_DARK} strokeWidth={3} />
          <rect x={570} y={-214} width={18} height={5} rx={2} fill="#2a2a2a" />
          <rect x={690} y={-146} width={30} height={42} rx={4} fill="#ecebe7" />
          <rect x={698} y={-140} width={18} height={12} rx={3} fill="#f6c453" />
          <rect x={540} y={-104} width={60} height={10} rx={2} fill="#9ea3a8" />
          <g data-part="fire-decal">
            <rect x={476} y={-150} width={240} height={8} fill="#f2c200" />
            <text x={604} y={-176} fontSize={30} fontWeight={800} fill="#f2c200" fontFamily="Arial, sans-serif">
              112
            </text>
          </g>
          <g data-part="bluelight">
            <rect x={640} y={-352} width={30} height={18} rx={5} fill="#2b6cff" />
            <rect x={646} y={-348} width={10} height={6} rx={3} fill="#a8c4ff" />
          </g>
          <g data-part="lightbar">
            <rect x={540} y={-346} width={120} height={12} rx={4} fill="#2a2a2a" />
            {[0, 1, 2, 3, 4].map((k) => (
              <circle key={k} cx={556 + k * 22} cy={-340} r={4} fill="#fff3c4" />
            ))}
          </g>
          {/* specchietto e griglia */}
          <path d="M714,-292 L736,-292 L736,-250" stroke="#2a2a2a" strokeWidth={4} fill="none" />
          <rect x={730} y={-262} width={14} height={40} rx={4} fill="#2a2a2a" />
          {[0, 1, 2, 3].map((k) => (
            <rect key={k} x={704} y={-200 + k * 12} width={10} height={6} rx={2} fill={RED_DARK} />
          ))}
          <g data-part="snorkel">
            <path d="M708,-150 L708,-300 Q708,-360 690,-366 L676,-366" stroke="#2a2a2a" strokeWidth={12} fill="none" strokeLinecap="round" />
          </g>
        </g>
      </g>

      <g data-part="exhaust">
        {[0, 1, 2, 3].map((k) => (
          <circle key={k} data-puff={k} cx={0} cy={-96} r={10} fill="#e9e4da" />
        ))}
      </g>
      <g data-part="dust">
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <circle key={k} data-mote={k} cx={110} cy={-12} r={14} fill="#d9c49a" />
        ))}
      </g>
      <g data-part="sparks">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
          <line key={k} data-spark={k} x1={0} y1={0} x2={0} y2={0} stroke="#ffd36b" strokeWidth={4} strokeLinecap="round" />
        ))}
        <circle data-part="spark-core" cx={0} cy={0} r={10} fill="#fff6d6" />
      </g>
      <g data-part="tyres">
        <Wheel cx={170} />
        <Wheel cx={590} />
      </g>
    </g>
  );
}

export function Scene() {
  return (
    <svg
      className="scene"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <pattern id="ikat" width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill="#efe4d2" />
          <path d="M6,0 L12,6 L6,12 L0,6 Z" fill="#7a3f24" />
          <path d="M6,3 L9,6 L6,9 L3,6 Z" fill="#efe4d2" />
        </pattern>
        {/* sfocatura dello sfondo quando si guarda con gli occhi di J o di Ali */}
        <filter id="bgblur" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur data-part="bgblur-dev" stdDeviation="0" />
        </filter>
        {/* chi non racconta resta in scena, ma più spento */}
        <filter id="dimmed">
          <feColorMatrix type="saturate" values="0.35" />
        </filter>
        <radialGradient id="spot">
          <stop offset="0%" stopColor="#fff6dd" stopOpacity="0.95" />
          <stop offset="60%" stopColor="#fff1cc" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#fff1cc" stopOpacity="0" />
        </radialGradient>
        {/*
          Schizzo a matita: contorni presi dai salti di luminosità, grigi
          chiari come carta, tratteggio a 45° nelle zone scure. Il risultato
          si mescola con i colori veri: all'inizio del racconto è tutto
          matita, poi il colore arriva mentre il camion prende forma.
        */}
        <filter
          id="sketch"
          filterUnits="userSpaceOnUse"
          x={0}
          y={0}
          width={1600}
          height={900}
          colorInterpolationFilters="sRGB"
        >
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values=".3 .59 .11 0 0  .3 .59 .11 0 0  .3 .59 .11 0 0  0 0 0 1 0"
            result="g"
          />
          <feConvolveMatrix in="g" order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" result="e" />
          <feColorMatrix in="e" type="matrix" values="-4 0 0 0 1  -4 0 0 0 1  -4 0 0 0 1  0 0 0 1 0" result="lines" />
          <feComponentTransfer in="g" result="light">
            <feFuncR type="linear" slope=".38" intercept=".6" />
            <feFuncG type="linear" slope=".38" intercept=".59" />
            <feFuncB type="linear" slope=".38" intercept=".56" />
          </feComponentTransfer>
          <feComponentTransfer in="g" result="dark">
            <feFuncR type="linear" slope="-1.7" intercept="1.12" />
            <feFuncG type="linear" slope="-1.7" intercept="1.12" />
            <feFuncB type="linear" slope="-1.7" intercept="1.12" />
          </feComponentTransfer>
          <feImage
            href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='7' height='7'%3E%3Crect width='7' height='7'/%3E%3Cpath d='M-1 8 L8 -1' stroke='%23fff' stroke-width='1.3'/%3E%3C/svg%3E"
            x={0}
            y={0}
            width={7}
            height={7}
            result="h1"
          />
          <feTile in="h1" result="hatch" />
          <feComposite in="dark" in2="hatch" operator="arithmetic" k1={1} k2={0} k3={0} k4={0} result="dh" />
          <feColorMatrix in="dh" type="matrix" values="-.7 0 0 0 1  0 -.7 0 0 1  0 0 -.7 0 1  0 0 0 1 0" result="shadeT" />
          <feComposite in="light" in2="shadeT" operator="arithmetic" k1={1} k2={0} k3={0} k4={0} result="tone" />
          <feComposite in="tone" in2="lines" operator="arithmetic" k1={1} k2={0} k3={0} k4={0} result="sk" />
          <feComposite
            data-part="sketch-mix"
            in="sk"
            in2="SourceGraphic"
            operator="arithmetic"
            k1={0}
            k2={1}
            k3={0}
            k4={0}
          />
        </filter>
        <filter id="shade">
          <feColorMatrix type="matrix" values="0.78 0 0 0 0  0 0.78 0 0 0  0 0 0.78 0 0  0 0 0 1 0" />
        </filter>
      </defs>

      <g data-part="sketch" filter="url(#sketch)">
      {/* sole e luna: girano mentre si scorre, un giorno ogni tanto */}
      <circle data-part="sun" cx={1180} cy={330} r={70} fill="#fff1c9" />
      <g data-part="moon">
        <circle cx={0} cy={0} r={44} fill="#f3efe2" />
        <circle cx={-12} cy={-8} r={8} fill="#e2dccb" />
        <circle cx={14} cy={10} r={5} fill="#e2dccb" />
      </g>

      <g data-part="camera">
      <g data-part="world">
        <Tile id="clouds">
          <g opacity={0.85}>
            <Cloud x={180} y={170} s={1} />
            <Cloud x={620} y={110} s={0.7} />
            <Cloud x={980} y={200} s={1.2} />
            <Cloud x={1380} y={130} s={0.8} />
          </g>
        </Tile>
        <g data-part="birds">
          {[
            [0, 0, 1],
            [40, 18, 0.8],
            [-34, 24, 0.7],
          ].map(([x, y, k]) => (
            <path
              key={x}
              data-bird
              d={`M${x - 12 * k},${y} q${6 * k},${-8 * k} ${12 * k},0 q${6 * k},${-8 * k} ${12 * k},0`}
              stroke="#4b4038"
              strokeWidth={2.4}
              fill="none"
              strokeLinecap="round"
            />
          ))}
        </g>
        <Tile id="far">
          <path d={FAR} fill="#a9b7c6" />
          {FAR_SNOW.map((d) => (
            <path key={d} d={d} fill="#eef2f5" />
          ))}
        </Tile>
        <Tile id="mid">
          <path d={MID} fill="#8fa77c" />
          {TREES.map(([x, y, s]) => (
            <Tree key={x} x={x} y={y} s={s} />
          ))}
        </Tile>
        <Tile id="near">
          <path d={NEAR} fill="#b5b87f" />
        </Tile>
        {/* strada */}
        <rect x={-4 * W} y={GROUND - 14} width={9 * W} height={2400} fill="#c9b182" />
        <rect x={-4 * W} y={GROUND - 4} width={9 * W} height={70} fill="#5e5c58" />
        <rect x={-4 * W} y={GROUND - 6} width={9 * W} height={4} fill="#4a4844" />
        <Tile id="road">
          {Array.from({ length: 8 }, (_, k) => (
            <rect key={k} x={k * 200} y={GROUND + 28} width={100} height={6} rx={3} fill="#e8e2d2" />
          ))}
        </Tile>
        <Tile id="grass">
          {Array.from({ length: 22 }, (_, k) => (
            <path
              key={k}
              d={`M${k * 73 + 10},880 q6,-40 14,-60 q-2,30 4,60 z`}
              fill="#8c8a55"
              opacity={0.7}
            />
          ))}
        </Tile>
      </g>

      <g data-part="truck-pos" transform={`translate(1700,${GROUND + 6})`}>
        <Truck />
      </g>

      <g data-part="people-pos" transform={`translate(0,${GROUND + 8})`}>
        <ellipse data-part="spot" cx={0} cy={-110} rx={150} ry={210} fill="url(#spot)" opacity={0} />
        <g data-part="j-pos">
          <PersonJ />
        </g>
        <g data-part="ali-pos">
          <g data-part="ali-flip">
            <PersonAli />
          </g>
        </g>
        <circle data-part="clasp" cx={0} cy={-88} r={7} fill={SKIN} opacity={0} />
        <g data-part="heart" opacity={0}>
          <path d="M0,8 C-14,-2 -16,-14 -8,-18 C-3,-20 0,-16 0,-13 C0,-16 3,-20 8,-18 C16,-14 14,-2 0,8 Z" fill="#d2491f" />
        </g>
      </g>
      </g>
      </g>
    </svg>
  );
}
