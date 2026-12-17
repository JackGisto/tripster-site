"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { STOPS } from "@/content/stops";
import { getStory } from "@/content/stories";
import { WorldMap } from "@/components/journey/WorldMap";
import { useSwipe } from "@/lib/motion";
import { formatNumber } from "@/lib/format";
import { track } from "@/lib/analytics";

const STATUS_LABEL: Record<string, string> = {
  done: "Fatta",
  now: "Adesso",
  next: "Prevista",
};

/**
 * The journey, as a thing you move through.
 *
 * The map, the list and the detail are one selection. Swipe the map, drag
 * the strip, press the arrow keys or click a marker — all of them move the
 * same cursor along the route, and the camera follows it.
 */
export function JourneyExplorer() {
  const [index, setIndex] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);

  const stop = STOPS[index];
  const story = stop.storyId ? getStory(stop.storyId) : undefined;

  const move = useCallback((direction: 1 | -1) => {
    setIndex((current) => {
      const next = Math.min(STOPS.length - 1, Math.max(0, current + direction));
      if (next !== current) track({ name: "stop_open", stop: STOPS[next].id });
      return next;
    });
  }, []);

  useSwipe(stage, move);

  // Arrow keys work whenever the explorer has focus somewhere inside it.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        move(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        move(-1);
      }
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [move]);

  // Keep the selected card in view when the selection changes from the map.
  useEffect(() => {
    const el = strip.current?.children[index] as HTMLElement | undefined;
    el?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [index]);

  return (
    <div ref={stage} tabIndex={-1} className="outline-none">
      <div className="on-dark relative overflow-hidden border-y border-[var(--rule)]">
        <WorldMap
          stops={STOPS}
          selectedId={stop.id}
          focus={stop.id}
          onSelect={(id) => {
            const next = STOPS.findIndex((s) => s.id === id);
            if (next >= 0) {
              setIndex(next);
              track({ name: "stop_open", stop: id });
            }
          }}
          aspect={16 / 9}
          className="w-full"
        />

        {/* Read-out over the map, the way a chart plotter labels a fix. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 p-[var(--gutter)]">
          <p className="t-mono text-[var(--accent)]">
            {stop.code} · {stop.name}
          </p>
          <p className="t-mono text-right text-[var(--fg-dim)]">
            {stop.lat.toFixed(4)}° N
            <br />
            {stop.lon.toFixed(4)}° E
          </p>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-[var(--gutter)]">
          <p className="t-mono-sm text-[var(--fg-dim)]">
            Trascina, scorri o usa ← → per muoverti lungo il percorso
          </p>
          <div className="pointer-events-auto flex gap-2">
            <button
              type="button"
              onClick={() => move(-1)}
              disabled={index === 0}
              aria-label="Tappa precedente"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--rule-strong)] bg-ink/60 backdrop-blur-sm transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-25"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              disabled={index === STOPS.length - 1}
              aria-label="Tappa successiva"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--rule-strong)] bg-ink/60 backdrop-blur-sm transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-25"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>

      {/* ---- Detail --------------------------------------------------------- */}
      <div className="shell grid gap-10 py-14 md:grid-cols-12 md:py-20">
        <div className="md:col-span-6">
          <div key={stop.id} className="animate-[stop-in_600ms_cubic-bezier(0.16,1,0.3,1)_both]">
            <div className="flex flex-wrap items-baseline gap-4">
              <span className="t-mono text-[var(--accent)]">Tappa {stop.code}</span>
              <span className="stamp t-mono-sm">{STATUS_LABEL[stop.status]}</span>
              <span className="t-mono ml-auto text-[var(--fg-dim)]">{stop.iso}</span>
            </div>

            <h2 className="t-display t-large mt-5 text-[var(--fg)]">{stop.name}</h2>
            <p className="t-mono mt-2 text-[var(--fg-dim)]">{stop.country}</p>
            <p className="t-body t-lead t-dim mt-6">{stop.note}</p>

            {story && (
              <Link href={`/stories/${story.slug}/`} className="link t-mono mt-7 inline-block text-[var(--accent)]" data-cue="Leggi">
                Leggi la storia di questa tappa →
              </Link>
            )}
          </div>
        </div>

        <div className="md:col-span-4 md:col-start-9">
          <dl>
            <div className="field">
              <dt className="t-mono-sm text-[var(--fg-dim)]">Dal km 0</dt>
              <dd className="t-mono text-[var(--fg)]">{formatNumber(stop.km)} km</dd>
            </div>
            <div className="field">
              <dt className="t-mono-sm text-[var(--fg-dim)]">Latitudine</dt>
              <dd className="t-mono text-[var(--fg)]">{stop.lat.toFixed(4)}°</dd>
            </div>
            <div className="field">
              <dt className="t-mono-sm text-[var(--fg-dim)]">Longitudine</dt>
              <dd className="t-mono text-[var(--fg)]">{stop.lon.toFixed(4)}°</dd>
            </div>
            <div className="field">
              <dt className="t-mono-sm text-[var(--fg-dim)]">Tappa</dt>
              <dd className="t-mono text-[var(--fg)]">
                {index + 1} di {STOPS.length}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* ---- The strip ------------------------------------------------------ */}
      <div
        ref={strip}
        role="tablist"
        aria-label="Tappe del percorso"
        className="rail flex gap-3 border-t border-[var(--rule)] px-[var(--gutter)] py-5 [scroll-padding-inline:var(--gutter)]"
      >
        {STOPS.map((item, i) => (
          <button
            key={item.id}
            role="tab"
            aria-selected={i === index}
            onClick={() => {
              setIndex(i);
              track({ name: "stop_open", stop: item.id });
            }}
            className={`group shrink-0 border-t-2 pt-3 text-left transition-colors duration-300 ${
              i === index ? "border-[var(--accent)]" : "border-[var(--rule)] hover:border-[var(--rule-strong)]"
            }`}
            style={{ width: "10.5rem" }}
          >
            <span className={`t-mono-sm block ${i === index ? "text-[var(--accent)]" : "text-[var(--fg-dim)]"}`}>
              {item.code}
            </span>
            <span
              className={`t-display mt-1 block text-xl transition-colors duration-300 ${
                i === index ? "text-[var(--fg)]" : "text-[var(--fg-dim)] group-hover:text-[var(--fg)]"
              }`}
            >
              {item.name}
            </span>
            <span className="t-mono-sm mt-1 block text-[var(--fg-dim)]">{formatNumber(item.km)} km</span>
          </button>
        ))}
      </div>
    </div>
  );
}
