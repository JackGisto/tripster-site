"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";

/**
 * Ambient road noise.
 *
 * Not a music file: a few filtered noise sources synthesised in the browser.
 * It costs nothing to download, it never loops audibly, and it can be muted
 * before it makes a sound — because it starts muted. Off by default, always
 * visible, keyboard reachable, and it stops itself when the tab is hidden.
 */
export function Ambience() {
  const [on, setOn] = useState(false);
  const [level, setLevel] = useState(0.4);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const teardown = useCallback(() => {
    gainRef.current?.gain.setTargetAtTime(0, ctxRef.current?.currentTime ?? 0, 0.2);
    const ctx = ctxRef.current;
    if (!ctx) return;
    window.setTimeout(() => {
      void ctx.close();
      ctxRef.current = null;
      gainRef.current = null;
    }, 400);
  }, []);

  const build = useCallback((volume: number) => {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();

    // Two seconds of brown noise, looped through a slowly moving filter.
    const frames = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < frames; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.4;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    // Low-pass: the hum of a diesel through a cab wall.
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 320;
    lp.Q.value = 0.6;

    // A slow sweep keeps the loop from ever sounding like a loop.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.045;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 130;
    lfo.connect(lfoGain).connect(lp.frequency);

    const master = ctx.createGain();
    master.gain.value = 0;

    source.connect(lp).connect(master).connect(ctx.destination);
    source.start();
    lfo.start();

    master.gain.setTargetAtTime(volume * 0.16, ctx.currentTime, 1.2);

    ctxRef.current = ctx;
    gainRef.current = master;
  }, []);

  const toggle = () => {
    if (on) {
      teardown();
      setOn(false);
      return;
    }
    build(level);
    setOn(true);
    track({ name: "easter_egg", egg: "ambience" });
  };

  useEffect(() => {
    if (!on || !gainRef.current || !ctxRef.current) return;
    gainRef.current.gain.setTargetAtTime(level * 0.16, ctxRef.current.currentTime, 0.25);
  }, [level, on]);

  // Never keep making noise for a tab nobody is looking at.
  useEffect(() => {
    const onVisibility = () => {
      const ctx = ctxRef.current;
      if (!ctx) return;
      if (document.hidden) void ctx.suspend();
      else void ctx.resume();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      ctxRef.current?.close();
    };
  }, []);

  return (
    <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-[var(--gutter)] z-[92] flex items-center gap-3">
      <button
        type="button"
        onClick={toggle}
        aria-pressed={on}
        className="group flex items-center gap-2.5 rounded-full border border-[var(--rule)] bg-[color-mix(in_srgb,var(--surface)_75%,transparent)] px-3 py-2 backdrop-blur-sm transition-colors hover:border-[var(--accent)]"
      >
        <span aria-hidden="true" className="flex h-3 items-end gap-[2px]">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              style={{ animationDelay: `${i * 130}ms` }}
              className={`w-[2px] bg-current transition-[height,background-color] duration-300 ${
                on ? "h-3 animate-[eq_900ms_ease-in-out_infinite_alternate] text-[var(--accent)]" : "h-[3px] text-[var(--fg-dim)]"
              }`}
            />
          ))}
        </span>
        <span className="t-mono-sm text-[var(--fg-dim)] transition-colors group-hover:text-[var(--fg)]">
          {on ? "Audio on" : "Audio off"}
        </span>
      </button>

      {on && (
        <label className="flex items-center gap-2 rounded-full border border-[var(--rule)] bg-[color-mix(in_srgb,var(--surface)_75%,transparent)] px-3 py-2 backdrop-blur-sm">
          <span className="sr-only">Volume dell&apos;audio ambientale</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={level}
            onChange={(e) => setLevel(Number(e.target.value))}
            className="h-1 w-20 accent-[var(--accent)]"
          />
        </label>
      )}
    </div>
  );
}
