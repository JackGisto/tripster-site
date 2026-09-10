/**
 * Generated stills.
 *
 * The brief rules out stock photography, and the real photographs from the
 * road do not exist yet. Rather than leave grey boxes, every cover, card and
 * portrait frame is a composition generated from a seed: same seed, same
 * image, forever. It ships as a few hundred bytes of geometry instead of a
 * few hundred kilobytes of JPEG, scales to any size, and stays inside the
 * TRIPSTER palette by construction.
 *
 * Swap a `<Still>` for an `<Image>` the day a real frame exists.
 */

export type Mood = "dusk" | "dust" | "steel" | "night";

/** Deterministic PRNG — small, fast, good enough for landscape noise. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Palette = {
  /** Sky gradient, top to horizon. */
  sky: [string, string, string];
  /** Ridge fills, far to near. */
  ridges: string[];
  /** The light source. */
  disc: string;
  discGlow: string;
  /** Airborne particles. */
  motes: string;
};

const PALETTES: Record<Mood, Palette> = {
  dusk: {
    sky: ["#1d2226", "#4a3018", "#a05c10"],
    ridges: ["#6b5330", "#4e3d25", "#372c1d", "#231d15", "#12100d"],
    disc: "#da6e00",
    discGlow: "#a8451a",
    motes: "#da6e00",
  },
  dust: {
    sky: ["#3a3630", "#7a6d59", "#c4b295"],
    ridges: ["#9c9080", "#776d5e", "#544c41", "#35302a", "#1c1a17"],
    disc: "#f2ead9",
    discGlow: "#da6e00",
    motes: "#c8c8c7",
  },
  steel: {
    sky: ["#1b2226", "#3b4950", "#71858e"],
    ridges: ["#68787f", "#4c5a60", "#374146", "#232a2d", "#12171a"],
    disc: "#c8c8c7",
    discGlow: "#8a8a88",
    motes: "#8a8a88",
  },
  night: {
    sky: ["#0d1319", "#1a2530", "#33465a"],
    ridges: ["#38495a", "#27333f", "#1a222a", "#10161b", "#090c0f"],
    disc: "#c8c8c7",
    discGlow: "#da6e00",
    motes: "#c8c8c7",
  },
};

export const STILL_WIDTH = 1000;
export const STILL_HEIGHT = 700;

export type Ridge = { d: string; fill: string; opacity: number };
export type Mote = { x: number; y: number; r: number; o: number };
export type Ray = { x2: number; y2: number; w: number; o: number };

export type Still = {
  palette: Palette;
  ridges: Ridge[];
  disc: { x: number; y: number; r: number };
  motes: Mote[];
  rays: Ray[];
  /** Horizon line height, used to place the light and the haze band. */
  horizon: number;
  /** Analogue frame markers — the sprocket ticks down the left edge. */
  ticks: number[];
};

/**
 * Builds one still. Pure and deterministic, so it can run during the server
 * render and never differ on hydration.
 */
export function makeStill(seed: number, mood: Mood): Still {
  const rnd = mulberry32(seed);
  const palette = PALETTES[mood];

  const horizon = STILL_HEIGHT * (0.44 + rnd() * 0.12);

  // Ridges, far to near. Each is a sum of three sines, which reads as
  // terrain rather than as a wave. Five layers is where the depth starts to
  // feel like distance instead of like stacked shapes.
  const ridges: Ridge[] = [];
  const layers = 5;
  for (let i = 0; i < layers; i++) {
    const depth = i / (layers - 1);
    const base = horizon + 30 + depth * (STILL_HEIGHT - horizon) * 0.92;
    const amp = 26 + depth * 122 + rnd() * 34;
    const f1 = 0.6 + rnd() * 1.4;
    const f2 = 1.9 + rnd() * 2.6;
    const f3 = 4.2 + rnd() * 4;
    const p1 = rnd() * Math.PI * 2;
    const p2 = rnd() * Math.PI * 2;
    const p3 = rnd() * Math.PI * 2;

    const steps = 30;
    const pts: string[] = [];
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const x = t * STILL_WIDTH;
      const k = t * Math.PI * 2;
      const y =
        base -
        (Math.sin(k * f1 + p1) * amp +
          Math.sin(k * f2 + p2) * amp * 0.34 +
          Math.sin(k * f3 + p3) * amp * 0.13);
      pts.push(`${Math.round(x)} ${Math.round(y)}`);
    }

    ridges.push({
      d: `M-4 ${STILL_HEIGHT + 4}L-4 ${pts[0].split(" ")[1]}L${pts.join("L")}L${STILL_WIDTH + 4} ${STILL_HEIGHT + 4}Z`,
      fill: palette.ridges[Math.min(i, palette.ridges.length - 1)],
      opacity: 1,
    });
  }

  const disc = {
    x: Math.round(STILL_WIDTH * (0.16 + rnd() * 0.68)),
    y: Math.round(horizon - 30 - rnd() * 150),
    r: Math.round(30 + rnd() * 46),
  };

  // Light rays: a handful of shallow beams fanning off the disc. They are what
  // makes a flat gradient read as air with something in it.
  const rays: Ray[] = [];
  const rayCount = 5 + Math.floor(rnd() * 4);
  for (let i = 0; i < rayCount; i++) {
    const spread = (rnd() - 0.5) * 1.5;
    rays.push({
      x2: Math.round(disc.x + spread * STILL_WIDTH),
      y2: STILL_HEIGHT,
      w: Math.round(12 + rnd() * 54),
      o: Math.round((0.05 + rnd() * 0.09) * 1000) / 1000,
    });
  }

  // Airborne dust. Denser near the horizon, where the light catches it.
  const motes: Mote[] = [];
  const count = 18 + Math.floor(rnd() * 12);
  for (let i = 0; i < count; i++) {
    const y = horizon - 190 * rnd() * rnd() + rnd() * 60;
    motes.push({
      x: Math.round(rnd() * STILL_WIDTH),
      y: Math.round(y),
      r: Math.round((0.7 + rnd() * 1.9) * 10) / 10,
      o: Math.round((0.18 + rnd() * 0.45) * 100) / 100,
    });
  }

  const ticks: number[] = [];
  for (let y = 24; y < STILL_HEIGHT; y += 46) ticks.push(y);

  return { palette, ridges, disc, motes, rays, horizon, ticks };
}
