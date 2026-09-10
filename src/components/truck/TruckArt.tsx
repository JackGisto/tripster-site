/**
 * The MAN 12.232, drawn from the vehicle as it was collected.
 *
 * A technical elevation rather than a photograph: the truck is thirty years
 * old, the drawing is not, and that contrast is the brand. It follows the
 * real machine — a 4x4 crew cab, aluminium roller shutters over the rear
 * body, the roof rack with its ladder, and the German brigade's yellow
 * stripe running the length of it.
 *
 * Coordinate space is 1200 x 520; the hotspot anchors in `content/truck.ts`
 * refer to this same space. Every part is a named group so the cutaway can
 * isolate one at a time, and `stage` walks the vehicle through its lives.
 */

type Props = {
  /** Id of the highlighted part, or null for the whole vehicle. */
  active: string | null;
  className?: string;
  /** Hides the drawing from assistive tech when a text alternative sits nearby. */
  decorative?: boolean;
  /**
   * Which life the truck is in. `fire` is the vehicle we collected, brigade
   * body still on; `stripped` is the bare chassis; `built` is what it is
   * becoming.
   */
  stage?: "fire" | "stripped" | "built";
};

const GROUND = 452;
const WHEEL_R = 78;
const AXLE_Y = 374;
const FRONT_X = 320;
const REAR_X = 880;

function Wheel({ cx, fire }: { cx: number; fire: boolean }) {
  const treads = Array.from({ length: 26 }, (_, i) => (i / 26) * 360);
  return (
    <g>
      <circle cx={cx} cy={AXLE_Y} r={WHEEL_R} className="fill-[#15181a] stroke-[#505659]" strokeWidth="2" />
      {/* Mud-terrain blocks, cut square the way a real tread reads in profile. */}
      <g className="stroke-[#505659]" strokeWidth="3.4" opacity="0.7">
        {treads.map((a) => (
          <line
            key={a}
            x1={cx + Math.cos((a * Math.PI) / 180) * (WHEEL_R - 2)}
            y1={AXLE_Y + Math.sin((a * Math.PI) / 180) * (WHEEL_R - 2)}
            x2={cx + Math.cos((a * Math.PI) / 180) * (WHEEL_R - 17)}
            y2={AXLE_Y + Math.sin((a * Math.PI) / 180) * (WHEEL_R - 17)}
          />
        ))}
      </g>
      <circle cx={cx} cy={AXLE_Y} r={WHEEL_R - 22} className="fill-none stroke-[#3d4245]" strokeWidth="2" />
      <circle cx={cx} cy={AXLE_Y} r={36} fill="#1e2426" className="stroke-[#8a8a88]" strokeWidth="2" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <circle
          key={a}
          cx={cx + Math.cos((a * Math.PI) / 180) * 21}
          cy={AXLE_Y + Math.sin((a * Math.PI) / 180) * 21}
          r="3.4"
          className="fill-[#8a8a88]"
        />
      ))}
      <circle cx={cx} cy={AXLE_Y} r="8.5" className="fill-[#505659]" />
    </g>
  );
}

export function TruckArt({ active, className, decorative, stage = "built" }: Props) {
  const dim = (id: string) => (active && active !== id ? "opacity-45" : "opacity-100");
  const lit = (id: string) => (active === id ? "stroke-[#da6e00]" : "stroke-[#8a8a88]");
  const bodied = stage === "built";
  const fire = stage === "fire";

  return (
    <svg
      viewBox="0 0 1200 520"
      className={className}
      role={decorative ? "presentation" : "img"}
      aria-hidden={decorative || undefined}
      aria-label={
        decorative
          ? undefined
          : "Elevazione tecnica del MAN 12.232, cabina doppia 4x4, trasformato in expedition truck"
      }
    >
      <defs>
        <linearGradient id="tk-cab" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3d4245" />
          <stop offset="100%" stopColor="#232a2c" />
        </linearGradient>
        <linearGradient id="tk-box" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3d4245" />
          <stop offset="100%" stopColor="#1e2426" />
        </linearGradient>
        <linearGradient id="tk-fire" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9c3a1c" />
          <stop offset="100%" stopColor="#5c2011" />
        </linearGradient>
        <linearGradient id="tk-alu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8f9396" />
          <stop offset="100%" stopColor="#5a5f62" />
        </linearGradient>
        <linearGradient id="tk-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#66757b" />
          <stop offset="100%" stopColor="#232b2e" />
        </linearGradient>
      </defs>

      {/* Ground: a broken survey line, not a shadow. */}
      <line
        x1="40"
        y1={GROUND}
        x2="1160"
        y2={GROUND}
        stroke="#505659"
        strokeWidth="1.5"
        strokeDasharray="2 9"
        opacity="0.5"
      />

      {/* ---- Chassis -------------------------------------------------------- */}
      <g className={`transition-opacity duration-500 ${dim("chassis")}`}>
        <rect
          x="150"
          y="318"
          width="950"
          height="18"
          fill="#2f3234"
          className={`${lit("chassis")} transition-colors duration-500`}
          strokeWidth="2"
        />
        {bodied && <rect x="560" y="300" width="560" height="18" fill="#1e2426" stroke="#505659" strokeWidth="1.5" />}
        {[430, 560, 690, 1020].map((x) => (
          <rect key={x} x={x} y="336" width="13" height="24" fill="#2f3234" stroke="#505659" strokeWidth="1.4" />
        ))}
        {/* Leaf springs on both live axles — this is a 4x4. */}
        <path d={`M${FRONT_X - 66} 352 Q${FRONT_X} 334 ${FRONT_X + 66} 352`} fill="none" stroke="#505659" strokeWidth="4.5" strokeLinecap="round" />
        <path d={`M${REAR_X - 66} 352 Q${REAR_X} 334 ${REAR_X + 66} 352`} fill="none" stroke="#505659" strokeWidth="4.5" strokeLinecap="round" />
        {/* The propshaft that makes it four-wheel drive. */}
        <line x1={FRONT_X} y1={AXLE_Y} x2={REAR_X} y2={AXLE_Y} stroke="#505659" strokeWidth="3" opacity="0.5" />
        <rect x="1100" y="314" width="28" height="28" fill="#2f3234" stroke="#505659" strokeWidth="1.5" />
      </g>

      {/* ---- Under-floor lockers: power and water --------------------------- */}
      {bodied && (
        <>
          <g className={`transition-opacity duration-500 ${dim("power")}`}>
            <rect x="432" y="336" width="166" height="58" rx="3" fill="#1e2426" className={`${lit("power")} transition-colors duration-500`} strokeWidth="2" />
            {[0, 1, 2].map((i) => (
              <line key={i} x1="448" y1={352 + i * 14} x2={582 - i * 26} y2={352 + i * 14} stroke="#505659" strokeWidth="1.5" />
            ))}
          </g>
          <g className={`transition-opacity duration-500 ${dim("water")}`}>
            <rect x="612" y="336" width="178" height="58" rx="3" fill="#1e2426" className={`${lit("water")} transition-colors duration-500`} strokeWidth="2" />
            <path d="M628 382 h146" stroke="#505659" strokeWidth="1.5" />
            <path d="M628 368 q36 -10 73 0 t73 0" fill="none" stroke="#505659" strokeWidth="1.5" />
            <path d="M628 354 q36 -10 73 0 t73 0" fill="none" stroke="#505659" strokeWidth="1.5" />
          </g>
        </>
      )}

      {/* ---- Engine: under the cab, where a forward-control puts it --------- */}
      <g className={`transition-opacity duration-500 ${dim("engine")}`}>
        <rect x="198" y="262" width="164" height="60" rx="3" fill="#1e2426" className={`${lit("engine")} transition-colors duration-500`} strokeWidth="2" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={210 + i * 25} y="246" width="16" height="18" rx="2" fill="#2f3234" stroke="#505659" strokeWidth="1.4" />
        ))}
        <path d="M212 298 h136" stroke="#505659" strokeWidth="1.5" />
        <path d="M212 310 h100" stroke="#505659" strokeWidth="1.5" />
        <path d="M556 322 v-96 q0 -12 12 -12 h12" fill="none" stroke="#505659" strokeWidth="5" strokeLinecap="round" />
      </g>

      {/* ---- Crew cab -------------------------------------------------------- */}
      <g className={`transition-opacity duration-500 ${dim("cab")}`}>
        {/* Bumper: white on the real vehicle, and it stayed white. */}
        <path d="M142 348 h44 v-52 h-44 z" fill={fire ? "#c8c8c7" : "#2f3234"} stroke="#8a8a88" strokeWidth="1.6" />
        <rect x="146" y="322" width="14" height="10" rx="2" fill="#da6e00" opacity={fire ? "0.9" : "0.35"} />

        {/* Cab shell — four doors, flat screen, forward control. */}
        <path
          d="M162 330 V158 q0 -26 26 -26 h372 v198 z"
          fill={fire ? "url(#tk-fire)" : "url(#tk-cab)"}
          className={`${lit("cab")} transition-colors duration-500`}
          strokeWidth="2.5"
        />

        <path d="M180 244 V172 q0 -14 14 -14 h142 v86 z" fill="url(#tk-glass)" stroke="#505659" strokeWidth="2" />

        {/* Three side windows: driver door, crew door, rear quarter. */}
        <rect x="352" y="164" width="80" height="76" rx="3" fill="url(#tk-glass)" stroke="#505659" strokeWidth="1.6" />
        <rect x="444" y="164" width="72" height="76" rx="3" fill="url(#tk-glass)" stroke="#505659" strokeWidth="1.6" />
        <rect x="526" y="164" width="30" height="76" rx="3" fill="url(#tk-glass)" stroke="#505659" strokeWidth="1.6" />

        <path d="M344 158 v172 M436 158 v172 M520 158 v172" stroke="#505659" strokeWidth="1.8" />
        <path d="M356 262 h26 M448 262 h26" stroke="#8a8a88" strokeWidth="3" strokeLinecap="round" />

        {/* The brigade stripe: a yellow band the length of the cab that kicks
            up over the front wheel, exactly as it does on the vehicle. */}
        <path
          d="M180 292 h72 l34 -26 h274 v20 h-266 l-34 26 h-80 z"
          fill={fire ? "#e3c21a" : "#3d4245"}
          opacity={fire ? "0.95" : "0.45"}
        />

        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x="182" y={252 + i * 12} width="120" height="6" rx="2" fill="#1e2426" stroke="#505659" strokeWidth="1" />
        ))}
        <rect x="308" y="252" width="42" height="30" rx="3" fill="#2f3234" stroke="#8a8a88" strokeWidth="1.6" />
        <text
          x="329"
          y="272"
          textAnchor="middle"
          fontFamily="var(--font-mono), monospace"
          fontSize="12"
          letterSpacing="1"
          fill="#8a8a88"
        >
          MAN
        </text>

        <rect x="190" y="306" width="38" height="14" rx="2" fill="#8a8a88" opacity="0.75" />
        <rect x="236" y="306" width="20" height="14" rx="2" fill="#da6e00" opacity="0.55" />

        <path d="M164 178 h-24 v46" fill="none" stroke="#505659" strokeWidth="3" strokeLinecap="round" />

        {/* Roof: two blue beacons with the siren horn between them. */}
        {fire && (
          <text
            x="374"
            y="290"
            fontFamily="var(--font-mono), monospace"
            fontSize="19"
            letterSpacing="2"
            fill="#e3c21a"
            opacity="0.95"
          >
            112
          </text>
        )}

        <rect x="196" y="120" width="46" height="12" rx="5" fill={fire ? "#3f6cc4" : "#3d4245"} opacity="0.9" />
        <rect x="470" y="120" width="46" height="12" rx="5" fill={fire ? "#3f6cc4" : "#3d4245"} opacity="0.9" />
        <rect x="300" y="118" width="60" height="14" rx="4" fill="#8a8a88" opacity={fire ? "0.85" : "0.4"} />
      </g>

      {/* ---- Brigade body: the life before this one ------------------------- */}
      {fire && (
        <g>
          {/* Red shell, with the white lower panel the vehicle actually wears. */}
          <rect x="560" y="168" width="552" height="118" fill="url(#tk-fire)" stroke="#8a8a88" strokeWidth="2" />
          <rect x="560" y="286" width="552" height="32" fill="#c8c8c7" stroke="#8a8a88" strokeWidth="1.6" />

          {/* The FEUERWEHR panel along the top, yellow-edged on red. */}
          <rect x="566" y="172" width="300" height="26" rx="2" fill="#7d2a12" stroke="#e3c21a" strokeWidth="2" />
          <text
            x="576"
            y="191"
            fontFamily="var(--font-mono), monospace"
            fontSize="15"
            letterSpacing="3.5"
            fill="#e3c21a"
          >
            FEUERWEHR
          </text>

          {/* Three aluminium roller shutters, as on the driver's side. */}
          {[
            { x: 574, w: 172 },
            { x: 754, w: 172 },
            { x: 934, w: 166 },
          ].map((shutter) => (
            <g key={shutter.x}>
              <rect
                x={shutter.x}
                y="206"
                width={shutter.w}
                height="76"
                rx="2"
                fill="url(#tk-alu)"
                stroke="#c8c8c7"
                strokeWidth="1.6"
              />
              {Array.from({ length: 9 }, (_, j) => (
                <line
                  key={j}
                  x1={shutter.x + 4}
                  y1={214 + j * 7.6}
                  x2={shutter.x + shutter.w - 4}
                  y2={214 + j * 7.6}
                  stroke="#3d4245"
                  strokeWidth="1"
                  opacity="0.55"
                />
              ))}
              <rect x={shutter.x + shutter.w / 2 - 15} y="272" width="30" height="5" rx="2.5" fill="#3d4245" />
            </g>
          ))}

          {/* Roof rack with the ladders still stowed on it. */}
          <rect x="566" y="146" width="552" height="20" rx="2" fill="url(#tk-alu)" stroke="#c8c8c7" strokeWidth="1.5" />
          <rect x="540" y="126" width="560" height="9" rx="3" fill="#9aa0a3" />
          <rect x="540" y="138" width="560" height="6" rx="2" fill="#9aa0a3" opacity="0.85" />
          {Array.from({ length: 16 }, (_, i) => (
            <line
              key={i}
              x1={554 + i * 35}
              y1="126"
              x2={554 + i * 35}
              y2="144"
              stroke="#c8c8c7"
              strokeWidth="1.6"
              opacity="0.7"
            />
          ))}

          {/* Rear ladder and step */}
          <path d="M1112 172 v128 M1130 172 v128" stroke="#c8c8c7" strokeWidth="2.4" opacity="0.8" />
          {Array.from({ length: 5 }, (_, i) => (
            <path key={i} d={`M1112 ${190 + i * 27} h18`} stroke="#c8c8c7" strokeWidth="2.2" opacity="0.8" />
          ))}
          <rect x="1058" y="318" width="60" height="12" rx="2" fill="url(#tk-alu)" stroke="#c8c8c7" strokeWidth="1.2" />

          {/* Running board under the crew doors. */}
          <rect x="360" y="330" width="196" height="11" rx="2" fill="url(#tk-alu)" stroke="#c8c8c7" strokeWidth="1.2" />
        </g>
      )}

      {/* ---- Habitation cell ------------------------------------------------ */}
      {bodied && (
        <g className={`transition-opacity duration-500 ${dim("cell")}`}>
          <path
            d="M562 300 V122 q0 -12 12 -12 h544 q12 0 12 12 v178 z"
            fill="url(#tk-box)"
            className={`${lit("cell")} transition-colors duration-500`}
            strokeWidth="2.5"
          />
          <path d="M562 178 h568 M562 252 h568" stroke="#505659" strokeWidth="1" opacity="0.5" />
          <rect x="644" y="150" width="152" height="74" rx="4" fill="url(#tk-glass)" stroke="#8a8a88" strokeWidth="2" />
          <path d="M720 150 v74" stroke="#505659" strokeWidth="1.5" />
          <rect x="1016" y="152" width="92" height="148" rx="3" fill="#1e2426" stroke="#8a8a88" strokeWidth="2" />
          <rect x="1032" y="170" width="58" height="44" rx="2" fill="url(#tk-glass)" stroke="#505659" strokeWidth="1.5" />
          <circle cx="1028" cy="242" r="4" fill="#8a8a88" />
          <rect x="576" y="126" width="424" height="10" rx="4" fill="#2f3234" stroke="#505659" strokeWidth="1.5" />
          <rect x="820" y="238" width="164" height="58" rx="3" fill="#1e2426" stroke="#505659" strokeWidth="1.5" />
          <path d="M902 238 v58" stroke="#505659" strokeWidth="1.5" />
        </g>
      )}

      {/* ---- Roof: solar, hatch, ladder -------------------------------------- */}
      {bodied && (
        <g className={`transition-opacity duration-500 ${dim("roof")}`}>
          <rect
            x="574"
            y="92"
            width="540"
            height="18"
            rx="3"
            fill="#1e2426"
            className={`${lit("roof")} transition-colors duration-500`}
            strokeWidth="2"
          />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={596 + i * 166} y="78" width="148" height="14" rx="2" fill="#232b2e" stroke="#66757b" strokeWidth="1.5" />
          ))}
          <rect x="1000" y="72" width="72" height="20" rx="3" fill="#2f3234" stroke="#8a8a88" strokeWidth="2" />
          <path d="M1130 106 v190 M1150 106 v190" stroke="#505659" strokeWidth="3" />
          {Array.from({ length: 6 }, (_, i) => (
            <path key={i} d={`M1130 ${124 + i * 30} h20`} stroke="#505659" strokeWidth="3" />
          ))}
        </g>
      )}

      {/* ---- Wheels and arches ---------------------------------------------- */}
      <g className={`transition-opacity duration-500 ${dim("tyres")}`}>
        <Wheel cx={FRONT_X} fire={fire} />
        <Wheel cx={REAR_X} fire={fire} />
        {active === "tyres" && (
          <>
            <circle cx={FRONT_X} cy={AXLE_Y} r={WHEEL_R + 7} fill="none" stroke="#da6e00" strokeWidth="2" opacity="0.85" />
            <circle cx={REAR_X} cy={AXLE_Y} r={WHEEL_R + 7} fill="none" stroke="#da6e00" strokeWidth="2" opacity="0.85" />
          </>
        )}
      </g>

      {/* Shallow flares cut into the lower panel, the way the real arches sit:
          the bodywork above them stays uninterrupted. */}
      <path
        d={`M${FRONT_X - 88} 330 h176 v-4 a88 46 0 0 0 -176 0 z`}
        fill={fire ? "#1b1b1b" : "#2f3234"}
        opacity="0.92"
      />
      <path
        d={`M${REAR_X - 88} ${bodied ? 300 : 318} h176 v-4 a88 ${bodied ? 42 : 34} 0 0 0 -176 0 z`}
        fill={fire ? "#1b1b1b" : bodied ? "#1e2426" : "#2f3234"}
        opacity="0.92"
      />
    </svg>
  );
}
