/**
 * I disegni di J, Ali e del camion.
 *
 * Non vengono mostrati così come sono: shapes.ts li disegna fuori schermo e
 * ne ricava le migliaia di punti che compongono le figure in 3D. Ogni pezzo
 * che cambia (scala, cellula, gomme...) ha un `data-part` per accenderlo o
 * spegnerlo prima del campionamento.
 */

export const GROUND = 760;

/* -------------------------------------------------------------------------- */
/*  Le persone                                                                 */
/* -------------------------------------------------------------------------- */

const SKIN = "#e7b48f";
const SKIN_SHADE = "#d39c76";

/** J: cappellino, occhiali da sole, barba, maglietta nera, bermuda. */
export function PersonJ() {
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
export function PersonAli() {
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

export function Truck() {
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

export function Defs() {
  return (
    <defs>
        <pattern id="ikat" width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill="#efe4d2" />
          <path d="M6,0 L12,6 L6,12 L0,6 Z" fill="#7a3f24" />
          <path d="M6,3 L9,6 L6,9 L3,6 Z" fill="#efe4d2" />
        </pattern>
        <filter id="shade">
          <feColorMatrix type="matrix" values="0.78 0 0 0 0  0 0.78 0 0 0  0 0 0.78 0 0  0 0 0 1 0" />
        </filter>
    </defs>
  );
}
