"use client";

import { useEffect, useRef, type RefObject } from "react";

/* ==========================================================================
   Motion engine.

   Two rules hold the whole site together:

   1. One rAF loop, one IntersectionObserver. Not one per component.
   2. Scroll-linked values are written to CSS custom properties, never to
      React state, so scrolling never triggers a render or a layout pass.
   ========================================================================== */

type Frame = (scrollY: number, viewportH: number) => void;

const subscribers = new Set<Frame>();
let running = false;
let rafId = 0;

function loop() {
  const y = window.scrollY;
  const h = window.innerHeight;
  for (const fn of subscribers) fn(y, h);
  rafId = requestAnimationFrame(loop);
}

function start() {
  if (running) return;
  running = true;
  rafId = requestAnimationFrame(loop);
}

function stop() {
  running = false;
  cancelAnimationFrame(rafId);
}

/** Subscribes a callback to the shared frame loop for the component's life. */
export function useFrame(fn: Frame, enabled = true) {
  const ref = useRef(fn);
  ref.current = fn;

  useEffect(() => {
    if (!enabled) return;
    const wrapped: Frame = (y, h) => ref.current(y, h);
    subscribers.add(wrapped);
    start();
    return () => {
      subscribers.delete(wrapped);
      if (subscribers.size === 0) stop();
    };
  }, [enabled]);
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

export type ProgressOptions = {
  /** Custom property written on the element. Defaults to `--p`. */
  varName?: string;
  /**
   * `cover` — 0 when the element's top enters the bottom of the viewport,
   *           1 when its bottom leaves the top. Good for parallax.
   * `through` — 0 when the element's top hits the top of the viewport,
   *             1 when its bottom does. Good for sticky chapters.
   */
  mode?: "cover" | "through";
};

/**
 * Writes the element's scroll progress into a CSS variable on every frame.
 * CSS then does the animating, which keeps the work on the compositor.
 */
export function useScrollVar(
  ref: RefObject<HTMLElement | null>,
  { varName = "--p", mode = "cover" }: ProgressOptions = {},
) {
  const last = useRef(-1);

  useFrame(() => {
    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight;

    let p: number;
    if (mode === "through") {
      const travel = rect.height - vh;
      p = travel <= 0 ? (rect.top <= 0 ? 1 : 0) : clamp01(-rect.top / travel);
    } else {
      const travel = rect.height + vh;
      p = clamp01((vh - rect.top) / travel);
    }

    // Three decimals is past the point where a pixel could notice.
    const rounded = Math.round(p * 1000) / 1000;
    if (rounded === last.current) return;
    last.current = rounded;
    el.style.setProperty(varName, String(rounded));
  });
}

/* --------------------------------------------------------------------------
   Reveal — a single observer for the whole document.

   Elements opt in with `data-reveal`. The observer flips `data-inview`, and
   the stylesheet owns every transition. New elements added by a route change
   are picked up by the MutationObserver.
   -------------------------------------------------------------------------- */

export function useRevealObserver() {
  useEffect(() => {
    const seen = new WeakSet<Element>();

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // Intersection *ratio* is unusable here: several reveals hide the
          // element with `clip-path`, which collapses the intersection rect
          // to zero area, so the element would never qualify to un-hide
          // itself. Compare the untouched bounding boxes instead.
          const root = entry.rootBounds;
          const box = entry.boundingClientRect;
          const visible = root
            ? box.top < root.bottom && box.bottom > root.top
            : entry.isIntersecting;
          if (!visible) continue;
          (entry.target as HTMLElement).dataset.inview = "true";
          io.unobserve(entry.target);
        }
      },
      // Fire a little before the element is fully on screen: the motion
      // should feel like it was already happening, not like it waited.
      { rootMargin: "0px 0px -12% 0px", threshold: 0 },
    );

    const scan = () => {
      for (const el of document.querySelectorAll("[data-reveal]")) {
        if (seen.has(el)) continue;
        seen.add(el);
        io.observe(el);
      }
    };

    scan();

    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
}

/* --------------------------------------------------------------------------
   Magnetic pointer — the button leans toward the cursor.
   Disabled outright on touch and under reduced motion.
   -------------------------------------------------------------------------- */

export function useMagnetic(ref: RefObject<HTMLElement | null>, strength = 0.28) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (prefersReducedMotion()) return;

    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;

    const tick = () => {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      el.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
      if (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = (e.clientX - (r.left + r.width / 2)) * strength;
      ty = (e.clientY - (r.top + r.height / 2)) * strength;
      kick();
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      kick();
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [ref, strength]);
}
