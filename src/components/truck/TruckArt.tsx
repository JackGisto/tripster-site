/**
 * The MAN 12.232, drawn.
 *
 * A technical elevation rather than a photograph: the truck is thirty years
 * old, the drawing is not, and that contrast is the brand. Every part is a
 * named group so the cutaway can isolate one at a time.
 *
 * Coordinate space is 1200 x 520. Hotspot anchors in `content/truck.ts`
 * refer to this same space.
 */

type Props = {
  /** Id of the highlighted part, or null for the whole vehicle. */
  active: string | null;
  className?: string;
  /** Hides the drawing from assistive tech when a text alternative sits nearby. */
  decorative?: boolean;
  /**
   * Which life the truck is in. The homepage chapters walk it forward:
   * `fire` is the vehicle we bought, `stripped` is the teardown, `built` is
   * what it is now.
   */
  stage?: "fire" | "stripped" | "built";
};

const GROUND = 452;
const WHEEL_R = 76;

function Wheel({ cx, id }: { cx: number; id: string }) {
  const treads = Array.from({ length: 22 }, (_, i) => (i / 22) * 360);
  return (
    <g data-part={id}>
      <circle cx={cx} cy={376} r={WHEEL_R} className="fill-[#15191b] stroke-[#454c50]" strokeWidth="2" />
      <g className="stroke-[#454c50]" strokeWidth="3" opacity="0.75">
        {treads.map((a) => (
          <line
            key={a}
            x1={cx + Math.cos((a * Math.PI) / 180) * (WHEEL_R - 2)}
            y1={376 + Math.sin((a * Math.PI) / 180) * (WHEEL_R - 2)}
            x2={cx + Math.cos((a * Math.PI) / 180) * (WHEEL_R - 15)}
            y2={376 + Math.sin((a * Math.PI) / 180) * (WHEEL_R - 15)}
          />
        ))}
      </g>
      <circle cx={cx} cy={376} r={WHEEL_R - 20} className="fill-none stroke-[#2f3538]" strokeWidth="2" />
      <circle cx={cx} cy={376} r={34} className="fill-[#23282b] stroke-[#8d8c8a]" strokeWidth="2" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <circle
          key={a}
          cx={cx + Math.cos((a * Math.PI) / 180) * 20}
          cy={376 + Math.sin((a * Math.PI) / 180) * 20}
          r="3.2"
          className="fill-[#8d8c8a]"
        />
      ))}
      <circle cx={cx} cy={376} r="8" className="fill-[#454c50]" />
    </g>
  );
}

export function TruckArt({ active, className, decorative, stage = "built" }: Props) {
  const dim = (id: string) => (active && active !== id ? "opacity-25" : "opacity-100");
  const lit = (id: string) => (active === id ? "stroke-[#fda320]" : "stroke-[#8d8c8a]");
  const bodied = stage === "built";
  const fire = stage === "fire";

  return (
    <svg
      viewBox="0 0 1200 520"
      className={className}
      role={decorative ? "presentation" : "img"}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : "Elevazione tecnica del MAN 12.232 trasformato in expedition truck"}
    >
      <defs>
        <linearGradient id="tk-box" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2f3538" />
          <stop offset="100%" stopColor="#1b2022" />
        </linearGradient>
        <linearGradient id="tk-cab" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#353d41" />
          <stop offset="100%" stopColor="#1e2426" />
        </linearGradient>
        <linearGradient id="tk-fire" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8f3b18" />
          <stop offset="100%" stopColor="#4a2114" />
        </linearGradient>
        <linearGradient id="tk-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5c6b71" />
          <stop offset="100%" stopColor="#232b2e" />
        </linearGradient>
      </defs>

      {/* Ground: a broken survey line, not a shadow. */}
      <g opacity="0.5">
        <line x1="40" y1={GROUND} x2="1160" y2={GROUND} stroke="#454c50" strokeWidth="1.5" strokeDasharray="2 9" />
      </g>

      {/* ---- Chassis ------------------------------------------------------ */}
      <g className={`transition-opacity duration-500 ${dim("chassis")}`}>
        <rect x="168" y="322" width="956" height="18" fill="#23282b" className={`${lit("chassis")} transition-colors duration-500`} strokeWidth="2" />
        {bodied && <rect x="452" y="304" width="672" height="18" fill="#1b2022" stroke="#454c50" strokeWidth="1.5" />}
        {[300, 470, 640, 810, 1060].map((x) => (
          <rect key={x} x={x} y="340" width="14" height="26" fill="#23282b" stroke="#454c50" strokeWidth="1.5" />
        ))}
        {/* Leaf springs */}
        <path d="M258 352 Q322 336 386 352" fill="none" stroke="#454c50" strokeWidth="4" strokeLinecap="round" />
        <path d="M898 352 Q962 336 1026 352" fill="none" stroke="#454c50" strokeWidth="4" strokeLinecap="round" />
        {/* Rear tow hitch */}
        <rect x="1124" y="318" width="26" height="26" fill="#23282b" stroke="#454c50" strokeWidth="1.5" />
      </g>

      {/* ---- Under-floor lockers: power and water ------------------------- */}
      {bodied && (
      <>
      <g className={`transition-opacity duration-500 ${dim("power")}`}>
        <rect x="500" y="340" width="158" height="58" rx="3" fill="#1b2022" className={`${lit("power")} transition-colors duration-500`} strokeWidth="2" />
        <line x1="516" y1="356" x2="642" y2="356" stroke="#454c50" strokeWidth="1.5" />
        <line x1="516" y1="370" x2="642" y2="370" stroke="#454c50" strokeWidth="1.5" />
        <line x1="516" y1="384" x2="600" y2="384" stroke="#454c50" strokeWidth="1.5" />
      </g>
      <g className={`transition-opacity duration-500 ${dim("water")}`}>
        <rect x="672" y="340" width="180" height="58" rx="3" fill="#1b2022" className={`${lit("water")} transition-colors duration-500`} strokeWidth="2" />
        <path d="M688 386 h148" stroke="#454c50" strokeWidth="1.5" />
        <path d="M688 372 q37 -10 74 0 t74 0" fill="none" stroke="#454c50" strokeWidth="1.5" />
        <path d="M688 358 q37 -10 74 0 t74 0" fill="none" stroke="#454c50" strokeWidth="1.5" />
      </g>
      </>
      )}

      {/* ---- Engine bay --------------------------------------------------- */}
      <g className={`transition-opacity duration-500 ${dim("engine")}`}>
        <rect x="206" y="266" width="150" height="60" rx="3" fill="#1b2022" className={`${lit("engine")} transition-colors duration-500`} strokeWidth="2" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={216 + i * 23} y="252" width="14" height="18" rx="2" fill="#23282b" stroke="#454c50" strokeWidth="1.5" />
        ))}
        <path d="M216 300 h130" stroke="#454c50" strokeWidth="1.5" />
        <path d="M216 312 h96" stroke="#454c50" strokeWidth="1.5" />
        {/* Exhaust stack */}
        <path d="M404 326 v-72 q0 -12 12 -12 h10" fill="none" stroke="#454c50" strokeWidth="5" strokeLinecap="round" />
      </g>

      {/* ---- Cab ---------------------------------------------------------- */}
      <g className={`transition-opacity duration-500 ${dim("cab")}`}>
        {/* Bumper and front face */}
        <path d="M172 348 h34 v-46 h-34 z" fill="#23282b" stroke="#454c50" strokeWidth="1.5" />
        <path
          d="M180 322 V168 q0 -22 22 -22 h226 v176 z"
          fill={fire ? "url(#tk-fire)" : "url(#tk-cab)"}
          className={`${lit("cab")} transition-colors duration-500`}
          strokeWidth="2.5"
        />
        {/* Windscreen */}
        <path d="M198 240 V180 q0 -14 14 -14 h136 v74 z" fill="url(#tk-glass)" stroke="#454c50" strokeWidth="2" />
        {/* Door and handle */}
        <path d="M356 166 v156" stroke="#454c50" strokeWidth="2" />
        <path d="M366 244 h20" stroke="#8d8c8a" strokeWidth="3" strokeLinecap="round" />
        <rect x="366" y="182" width="56" height="52" fill="url(#tk-glass)" stroke="#454c50" strokeWidth="1.5" />
        {/* Grille */}
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x="196" y={258 + i * 13} width="130" height="6" rx="2" fill="#23282b" stroke="#454c50" strokeWidth="1" />
        ))}
        {/* Headlight — the horn easter egg lives on this element. */}
        <rect x="196" y="308" width="34" height="12" rx="2" fill="#8d8c8a" opacity="0.7" />
        {/* Mirror arm */}
        <path d="M182 176 h-22 v40" fill="none" stroke="#454c50" strokeWidth="3" strokeLinecap="round" />
        {/* Roof beacon: still there from the fire brigade years. */}
        <rect x="250" y="136" width="44" height="12" rx="4" fill="#c2571d" opacity="0.85" />
      </g>

      {/* ---- Fire brigade body: only in the life before this one. --------- */}
      {fire && (
        <g>
          <rect x="456" y="176" width="668" height="140" rx="4" fill="url(#tk-fire)" stroke="#8d8c8a" strokeWidth="2" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={484 + i * 166} y="196" width="132" height="100" rx="3" fill="#3a1d13" stroke="#8d8c8a" strokeWidth="1.5" />
              {/* Roller shutters: the detail that says fire brigade at a glance. */}
              {[0, 1, 2, 3, 4, 5].map((j) => (
                <line
                  key={j}
                  x1={488 + i * 166}
                  y1={208 + j * 15}
                  x2={612 + i * 166}
                  y2={208 + j * 15}
                  stroke="#8d8c8a"
                  strokeWidth="1"
                  opacity="0.45"
                />
              ))}
            </g>
          ))}
          <rect x="470" y="158" width="640" height="18" rx="3" fill="#23282b" stroke="#454c50" strokeWidth="1.5" />
          {/* Ladder, stowed on the roof rail, exactly where it always was. */}
          <rect x="520" y="144" width="520" height="12" rx="3" fill="#5a5a58" opacity="0.8" />
        </g>
      )}

      {/* ---- Habitation cell ---------------------------------------------- */}
      {bodied && (
      <g className={`transition-opacity duration-500 ${dim("cell")}`}>
        <path
          d="M456 304 V116 q0 -12 12 -12 h644 q12 0 12 12 v188 z"
          fill="url(#tk-box)"
          className={`${lit("cell")} transition-colors duration-500`}
          strokeWidth="2.5"
        />
        {/* Panel seams — sandwich construction reads as horizontal lines. */}
        <path d="M456 172 h668" stroke="#454c50" strokeWidth="1" opacity="0.55" />
        <path d="M456 254 h668" stroke="#454c50" strokeWidth="1" opacity="0.55" />
        {/* Window */}
        <rect x="596" y="146" width="150" height="72" rx="4" fill="url(#tk-glass)" stroke="#8d8c8a" strokeWidth="2" />
        <path d="M671 146 v72" stroke="#454c50" strokeWidth="1.5" />
        {/* Door */}
        <rect x="1000" y="150" width="86" height="154" rx="3" fill="#1b2022" stroke="#8d8c8a" strokeWidth="2" />
        <rect x="1016" y="168" width="54" height="44" rx="2" fill="url(#tk-glass)" stroke="#454c50" strokeWidth="1.5" />
        <circle cx="1012" cy="242" r="4" fill="#8d8c8a" />
        {/* Awning rail */}
        <rect x="470" y="120" width="520" height="10" rx="4" fill="#23282b" stroke="#454c50" strokeWidth="1.5" />
        {/* External locker */}
        <rect x="790" y="238" width="156" height="60" rx="3" fill="#1b2022" stroke="#454c50" strokeWidth="1.5" />
        <path d="M868 238 v60" stroke="#454c50" strokeWidth="1.5" />
      </g>
      )}

      {/* ---- Roof: solar, hatch, ladder ------------------------------------ */}
      {bodied && (
      <g className={`transition-opacity duration-500 ${dim("roof")}`}>
        <rect
          x="470"
          y="86"
          width="640"
          height="18"
          rx="3"
          fill="#1b2022"
          className={`${lit("roof")} transition-colors duration-500`}
          strokeWidth="2"
        />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={492 + i * 150} y="72" width="132" height="14" rx="2" fill="#232b2e" stroke="#5c6b71" strokeWidth="1.5" />
        ))}
        {/* Roof hatch */}
        <rect x="760" y="66" width="70" height="20" rx="3" fill="#23282b" stroke="#8d8c8a" strokeWidth="2" />
        {/* Rear ladder */}
        <path d="M1128 100 v200" stroke="#454c50" strokeWidth="3" />
        <path d="M1148 100 v200" stroke="#454c50" strokeWidth="3" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M1128 ${120 + i * 32} h20`} stroke="#454c50" strokeWidth="3" />
        ))}
      </g>
      )}

      {/* ---- Wheels -------------------------------------------------------- */}
      <g className={`transition-opacity duration-500 ${dim("tyres")}`}>
        <Wheel cx={322} id="tyres" />
        <Wheel cx={962} id="tyres" />
        {active === "tyres" && (
          <>
            <circle cx="322" cy="376" r={WHEEL_R + 6} fill="none" stroke="#fda320" strokeWidth="2" opacity="0.8" />
            <circle cx="962" cy="376" r={WHEEL_R + 6} fill="none" stroke="#fda320" strokeWidth="2" opacity="0.8" />
          </>
        )}
      </g>

      {/* Wheel arches sit above the tyres so the body reads as one volume. */}
      <path d="M246 322 h152 v-4 a76 76 0 0 0 -152 0 z" fill="#23282b" opacity="0.9" />
      <path d="M886 304 h152 v-4 a76 76 0 0 0 -152 0 z" fill="#23282b" opacity="0.9" />
    </svg>
  );
}
