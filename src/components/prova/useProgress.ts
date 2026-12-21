"use client";

import { useEffect, type RefObject } from "react";

/**
 * Avanzamento (0..1) dentro un contenitore alto che scorre. Ogni frame chiama
 * `draw` con un valore ammorbidito, così il movimento resta fluido anche con
 * la rotellina a scatti.
 */
export function useProgress(track: RefObject<HTMLElement | null>, draw: (p: number) => void) {
  useEffect(() => {
    let raf = 0;
    let shown = -1;
    const target = () => {
      const el = track.current;
      if (!el) return 0;
      const r = el.getBoundingClientRect();
      const span = el.offsetHeight - window.innerHeight;
      return span > 0 ? Math.min(Math.max(-r.top / span, 0), 1) : 0;
    };
    const frame = () => {
      const t = target();
      shown = shown < 0 ? t : shown + (t - shown) * 0.12;
      if (Math.abs(t - shown) < 0.00005) shown = t;
      draw(shown);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [track, draw]);
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(Math.max(v, a), b);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 prima di `a`, 1 dopo `b`, in mezzo una curva morbida. */
export const span = (p: number, a: number, b: number) => {
  const x = clamp((p - a) / (b - a));
  return x * x * (3 - 2 * x);
};
