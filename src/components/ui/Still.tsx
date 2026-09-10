import { makeStill, STILL_HEIGHT, STILL_WIDTH, type Mood } from "@/lib/art";

type Props = {
  seed: number;
  mood: Mood;
  /** Describes the frame for assistive technology. Required — never decorative-by-accident. */
  alt: string;
  className?: string;
  /** Adds the sprocket ticks and frame code down the left edge. */
  marks?: boolean;
  /** Frame code printed in the corner, e.g. "S01". */
  code?: string;
};

/**
 * A generated cinematic still. Deterministic from `seed`, so the same story
 * always carries the same frame — across renders, deploys and machines.
 */
export function Still({ seed, mood, alt, className, marks = false, code }: Props) {
  const still = makeStill(seed, mood);
  const uid = `st${seed}${mood}`;

  return (
    <svg
      viewBox={`0 0 ${STILL_WIDTH} ${STILL_HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={alt}
      className={className}
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={still.palette.sky[0]} />
          <stop offset="58%" stopColor={still.palette.sky[1]} />
          <stop offset="100%" stopColor={still.palette.sky[2]} />
        </linearGradient>

        <radialGradient id={`${uid}-glow`}>
          <stop offset="0%" stopColor={still.palette.discGlow} stopOpacity="0.55" />
          <stop offset="100%" stopColor={still.palette.discGlow} stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`${uid}-haze`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={still.palette.sky[2]} stopOpacity="0" />
          <stop offset="100%" stopColor={still.palette.sky[2]} stopOpacity="0.5" />
        </linearGradient>

        <radialGradient id={`${uid}-vig`}>
          <stop offset="60%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.38" />
        </radialGradient>
      </defs>

      <rect width={STILL_WIDTH} height={STILL_HEIGHT} fill={`url(#${uid}-sky)`} />

      {/* Light source and its bloom. */}
      <circle cx={still.disc.x} cy={still.disc.y} r={still.disc.r * 5} fill={`url(#${uid}-glow)`} />
      <circle cx={still.disc.x} cy={still.disc.y} r={still.disc.r} fill={still.palette.disc} opacity="0.9" />

      {/* Beams. Drawn before the haze so the air sits on top of them. */}
      <g>
        {still.rays.map((r, i) => (
          <path
            key={i}
            d={`M${still.disc.x} ${still.disc.y}L${r.x2 - r.w} ${r.y2}L${r.x2 + r.w} ${r.y2}Z`}
            fill={still.palette.discGlow}
            opacity={r.o}
          />
        ))}
      </g>

      {/* Atmospheric band sitting on the horizon. */}
      <rect
        x="0"
        y={still.horizon - 120}
        width={STILL_WIDTH}
        height="140"
        fill={`url(#${uid}-haze)`}
      />

      {still.motes.map((m, i) => (
        <circle key={i} cx={m.x} cy={m.y} r={m.r} fill={still.palette.motes} opacity={m.o} />
      ))}

      {still.ridges.map((r, i) => (
        <path key={i} d={r.d} fill={r.fill} />
      ))}

      <rect width={STILL_WIDTH} height={STILL_HEIGHT} fill={`url(#${uid}-vig)`} />

      {marks && (
        <g fill="#c8c8c7" opacity="0.42">
          {still.ticks.map((y) => (
            <rect key={y} x="14" y={y} width="8" height="2" />
          ))}
          {code && (
            <text
              x="34"
              y="34"
              fontFamily="var(--font-mono), monospace"
              fontSize="19"
              letterSpacing="4"
            >
              {code}
            </text>
          )}
        </g>
      )}
    </svg>
  );
}
