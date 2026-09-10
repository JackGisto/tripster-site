"use client";

import { useState } from "react";
import { HOTSPOTS } from "@/content/truck";
import { TruckArt } from "@/components/truck/TruckArt";
import { track } from "@/lib/analytics";

/**
 * The cutaway.
 *
 * Every part is a real button positioned over the drawing, and the detail
 * always lands in the same panel rather than in a floating card — so it
 * reads identically with a mouse, a thumb and a screen reader, and nothing
 * ever covers the thing it is describing.
 *
 * Hovering previews a part; clicking pins it. That is the whole interaction.
 */
export function TruckExplorer() {
  const [pinned, setPinned] = useState(HOTSPOTS[0].id);
  const [hovered, setHovered] = useState<string | null>(null);

  const activeId = hovered ?? pinned;
  const active = HOTSPOTS.find((h) => h.id === activeId) ?? HOTSPOTS[0];

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-7">
        <div className="relative" onPointerLeave={() => setHovered(null)}>
          <TruckArt active={activeId} className="w-full" />

          {HOTSPOTS.map((hotspot) => (
            <button
              key={hotspot.id}
              type="button"
              aria-pressed={pinned === hotspot.id}
              onClick={() => {
                setPinned(hotspot.id);
                track({ name: "truck_part_open", part: hotspot.id });
              }}
              onPointerEnter={() => setHovered(hotspot.id)}
              onFocus={() => setHovered(hotspot.id)}
              onBlur={() => setHovered(null)}
              data-cue="Apri"
              // Anchors are expressed in the drawing's own 1200 x 520 space.
              style={{ left: `${(hotspot.x / 1200) * 100}%`, top: `${(hotspot.y / 520) * 100}%` }}
              className="group absolute -translate-x-1/2 -translate-y-1/2"
            >
              <span className="sr-only">
                {hotspot.label} — {hotspot.summary}
              </span>
              <span
                aria-hidden="true"
                className={`flex h-7 w-7 items-center justify-center rounded-full border transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  activeId === hotspot.id
                    ? "scale-110 border-signal bg-signal text-ink"
                    : "border-ash/40 bg-ink/70 text-smoke group-hover:border-signal group-hover:text-signal"
                }`}
              >
                <span className="t-mono-sm">{hotspot.code}</span>
              </span>
            </button>
          ))}
        </div>

        <p className="t-mono-sm mt-4 text-smoke">
          Passa sopra i punti per esplorare. Tocca per fissare.
        </p>
      </div>

      {/* The panel never moves, so the eye never has to hunt for the answer. */}
      <div className="lg:col-span-5">
        <div className="border-t border-ash/15 pt-6">
          <div className="flex items-baseline gap-4">
            <span className="t-mono text-signal">{active.code}</span>
            <h3 className="t-display t-medium text-ash">{active.label}</h3>
          </div>

          <p key={`${active.id}-summary`} className="t-lead mt-5 text-ash">
            {active.summary}
          </p>
          <p key={`${active.id}-detail`} className="t-body t-dim mt-5 text-sm">
            {active.detail}
          </p>

          {active.spec && (
            <p className="t-mono mt-7 border-t border-ash/12 pt-4 text-smoke">{active.spec}</p>
          )}
        </div>

        <ul className="mt-8 flex flex-wrap gap-2">
          {HOTSPOTS.map((hotspot) => (
            <li key={hotspot.id}>
              <button
                type="button"
                onClick={() => setPinned(hotspot.id)}
                onPointerEnter={() => setHovered(hotspot.id)}
                onPointerLeave={() => setHovered(null)}
                aria-pressed={pinned === hotspot.id}
                className={`t-mono-sm rounded-full border px-3 py-1.5 transition-colors duration-300 ${
                  activeId === hotspot.id
                    ? "border-signal text-signal"
                    : "border-ash/15 text-smoke hover:border-ash/40 hover:text-ash"
                }`}
              >
                {hotspot.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
