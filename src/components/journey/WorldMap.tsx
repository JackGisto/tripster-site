"use client";

import { useMemo } from "react";
import { LAND_PATH, MAP_HEIGHT, MAP_WIDTH, projectX, projectY } from "@/content/geo/land";
import type { Stop } from "@/content/stops";

/**
 * The route map.
 *
 * Not an embedded provider map: no tiles, no API key, no third-party script,
 * and no cookie banner. The land outline is Natural Earth data projected at
 * build time, drawn as a single path filled with a survey dot-grid. A stop
 * is one object with a latitude and a longitude — the projection, the route
 * leg and the marker all follow from that.
 */

type Props = {
  stops: Stop[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  /** Target aspect ratio of the framed view, width / height. */
  aspect?: number;
  className?: string;
  /** Static decoration: no markers to press, no labels, no focus stops. */
  still?: boolean;
};

export function WorldMap({
  stops,
  selectedId = null,
  onSelect,
  aspect = 16 / 9,
  className,
  still = false,
}: Props) {
  const { view, points, legs } = useMemo(() => {
    const pts = stops.map((s) => ({
      stop: s,
      x: projectX(s.lon),
      y: projectY(s.lat),
    }));

    // Frame the route, then grow the short axis until the view matches the
    // requested aspect. The route is always centred in whatever box results.
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    const padX = (Math.max(...xs) - Math.min(...xs)) * 0.12 + 40;
    let minX = Math.min(...xs) - padX;
    let maxX = Math.max(...xs) + padX;
    let minY = Math.min(...ys) - 40;
    let maxY = Math.max(...ys) + 40;

    let w = maxX - minX;
    let h = maxY - minY;
    if (w / h > aspect) {
      const target = w / aspect;
      const grow = (target - h) / 2;
      minY -= grow;
      maxY += grow;
    } else {
      const target = h * aspect;
      const grow = (target - w) / 2;
      minX -= grow;
      maxX += grow;
    }
    w = maxX - minX;
    h = maxY - minY;

    const segments = pts.slice(1).map((p, i) => ({
      id: p.stop.id,
      d: `M${pts[i].x} ${pts[i].y}L${p.x} ${p.y}`,
      sea: !!p.stop.sea,
    }));

    return {
      view: { minX, minY, w, h },
      points: pts,
      legs: segments,
    };
  }, [stops, aspect]);

  // Marker geometry scales with the framed view so it reads the same at any
  // zoom level the content asks for.
  const unit = view.w / 900;

  return (
    <svg
      viewBox={`${view.minX} ${view.minY} ${view.w} ${view.h}`}
      className={className}
      role={still ? "presentation" : "img"}
      aria-hidden={still || undefined}
      aria-label={still ? undefined : "Mappa del percorso, dall'Italia alla Mongolia"}
    >
      <defs>
        {/* The survey grid: land is rendered as measured points, not as fill. */}
        <pattern id="wm-dots" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="1.4" cy="1.4" r="1.05" fill="#454c50" />
        </pattern>
        <linearGradient id="wm-route" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fda320" />
          <stop offset="100%" stopColor="#c2571d" />
        </linearGradient>
      </defs>

      {/* Graticule — every 15°, the way a paper chart is ruled. */}
      <g stroke="#454c50" strokeWidth={0.6 * unit} opacity="0.16">
        {Array.from({ length: 25 }, (_, i) => i * 15).map((deg) => (
          <line key={`m${deg}`} x1={projectX(deg - 180)} y1={0} x2={projectX(deg - 180)} y2={MAP_HEIGHT} />
        ))}
        {Array.from({ length: 13 }, (_, i) => i * 15).map((deg) => (
          <line key={`p${deg}`} x1={0} y1={projectY(deg - 90)} x2={MAP_WIDTH} y2={projectY(deg - 90)} />
        ))}
      </g>

      <path d={LAND_PATH} fill="url(#wm-dots)" stroke="#454c50" strokeWidth={0.7 * unit} opacity="0.9" />

      {/* Route. Drawn once, on entry, as if plotted by hand. */}
      <g fill="none" strokeLinecap="round">
        {legs.map((leg, i) => (
          <path
            key={leg.id}
            d={leg.d}
            stroke="url(#wm-route)"
            strokeWidth={2.4 * unit}
            strokeDasharray={leg.sea ? `${9 * unit} ${7 * unit}` : undefined}
            // The ferry leg is already dashed, so it fades in rather than
            // drawing: a dash pattern cannot also be a draw-on animation.
            className={still || leg.sea ? undefined : "wm-leg"}
            style={still || leg.sea ? undefined : { animationDelay: `${260 + i * 120}ms` }}
          />
        ))}
      </g>

      {points.map(({ stop, x, y }, i) => {
        const selected = stop.id === selectedId;
        const r = (selected ? 9 : 5.5) * unit;

        const marker = (
          <>
            {stop.status === "now" && (
              <circle cx={x} cy={y} r={13 * unit} fill="none" stroke="#fda320" strokeWidth={unit} className="wm-ping" />
            )}
            <circle
              cx={x}
              cy={y}
              r={r}
              fill={stop.status === "next" ? "#0c0e0f" : "#fda320"}
              stroke={selected ? "#fda320" : stop.status === "next" ? "#8d8c8a" : "#fda320"}
              strokeWidth={2 * unit}
              className="transition-all duration-300"
            />
            {!still && (
              <text
                x={x}
                y={y - 15 * unit}
                textAnchor="middle"
                fontFamily="var(--font-mono), monospace"
                fontSize={9.5 * unit}
                letterSpacing={1.2 * unit}
                fill={selected ? "#fda320" : "#8d8c8a"}
                className="transition-colors duration-300"
              >
                {stop.code}
              </text>
            )}
          </>
        );

        if (still || !onSelect) return <g key={stop.id}>{marker}</g>;

        return (
          <g
            key={stop.id}
            role="button"
            tabIndex={0}
            aria-label={`Tappa ${stop.code}: ${stop.name}, ${stop.country}`}
            aria-pressed={selected}
            data-cue="Apri"
            className="cursor-pointer outline-none focus-visible:[&>circle]:stroke-signal"
            onClick={() => onSelect(stop.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(stop.id);
              }
            }}
            style={{ animationDelay: `${400 + i * 90}ms` }}
          >
            {/* Generous invisible hit area — the visible dot is small on purpose. */}
            <circle cx={x} cy={y} r={22 * unit} fill="transparent" />
            {marker}
          </g>
        );
      })}
    </svg>
  );
}
