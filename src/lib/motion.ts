"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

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

/** Which way the page last moved. Read by the reveal system and by CSS. */
export let scrollDirection: "down" | "up" = "down";
let lastY = 0;

function loop() {
  const y = window.scrollY;
  const h = window.innerHeight;

  // A few pixels of slack: a trackpad jitters either side of a stop, and the
  // page should not flip direction because of it.
  if (Math.abs(y - lastY) > 6) {
    const next = y > lastY ? "down" : "up";
    if (next !== scrollDirection) {
      scrollDirection = next;
      document.documentElement.dataset.scroll = next;
    }
    lastY = y;
  }

  for (const fn of subscribers) fn(y, h);
  rafId = requestAnimationFrame(loop);
}

function start() {
  if (running) return;
  running = true;
  lastY = window.scrollY;
  // Write the flag once up front: CSS only keys on "up", but leaving the
  // attribute absent until the first change makes the state hard to inspect.
  document.documentElement.dataset.scroll = scrollDirection;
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

/**
 * Turns `data-reveal="auto"` into a concrete direction from where the element
 * actually sits.
 *
 * Content in the left column enters from the left, content in the right column
 * from the right, and anything spanning the measure rises, zooms or tilts in
 * turn — so a long page never plays the same entrance twice in a row.
 *
 * This runs when the element is first observed, not when it is revealed: the
 * starting offset has to be in place well before the transition begins, or the
 * element animates from nowhere and appears not to move at all.
 */
let autoCount = 0;

function resolveAuto(el: HTMLElement, viewportWidth: number): string {
  const rect = el.getBoundingClientRect();
  const wide = rect.width > viewportWidth * 0.62;

  if (!wide && rect.width > 0) {
    const offset = rect.left + rect.width / 2 - viewportWidth / 2;
    // Anything meaningfully off-centre enters from its own side.
    if (Math.abs(offset) > viewportWidth * 0.08) {
      return offset < 0 ? "left" : "right";
    }
  }

  const cycle = autoCount++ % 3;
  return cycle === 0 ? "up" : cycle === 1 ? "zoom" : "tilt";
}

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
      const width = window.innerWidth;
      for (const el of document.querySelectorAll<HTMLElement>("[data-reveal]")) {
        if (seen.has(el)) continue;
        seen.add(el);
        if (el.dataset.reveal === "auto") el.dataset.reveal = resolveAuto(el, width);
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

/* --------------------------------------------------------------------------
   Horizontal motion.

   The vocabulary the site borrows from expedition film: things travel
   sideways. Vertical scroll drives a horizontal track on desktop; on touch
   the same content is a native swipeable rail, because hijacking a phone's
   scroll to move something sideways is a fight nobody wins.
   -------------------------------------------------------------------------- */

/**
 * Matches a media query, reporting `false` until mounted so the server and
 * the first client render always agree.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);

  return matches;
}

/**
 * Turns a tall section into a pinned horizontal track.
 *
 * The section's height is the horizontal distance to cover plus one screen,
 * so one turn of the wheel moves the track by the same amount it would have
 * moved the page. `--travel` is measured from the real content and refreshed
 * on resize; the transform itself is pure CSS off `--p`.
 */
export function useHorizontalTrack(
  section: RefObject<HTMLElement | null>,
  track: RefObject<HTMLElement | null>,
  enabled: boolean,
) {
  useScrollVar(section, { mode: "through" });

  useEffect(() => {
    const sectionEl = section.current;
    const trackEl = track.current;
    if (!sectionEl || !trackEl) return;

    if (!enabled) {
      sectionEl.style.removeProperty("height");
      sectionEl.style.removeProperty("--travel");
      return;
    }

    const measure = () => {
      const travel = Math.max(0, trackEl.scrollWidth - window.innerWidth);
      sectionEl.style.setProperty("--travel", String(travel));
      // One screen to pin against, plus the distance the track has to cover.
      sectionEl.style.height = `${window.innerHeight + travel}px`;
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(trackEl);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [section, track, enabled]);
}

/**
 * Pointer-drag scrolling for a horizontal rail.
 *
 * Touch is left entirely alone: the browser's own swipe is better than
 * anything reimplemented here, momentum included. This only adds the
 * grab-and-throw that a mouse otherwise cannot do, and reports how far the
 * pointer travelled so a drag never fires the link underneath it.
 */
export function useDragScroll(ref: RefObject<HTMLElement | null>) {
  const moved = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let active = false;
    let startX = 0;
    let startLeft = 0;
    let lastX = 0;
    let velocity = 0;
    let raf = 0;

    const glide = () => {
      velocity *= 0.94;
      el.scrollLeft -= velocity;
      if (Math.abs(velocity) > 0.4) raf = requestAnimationFrame(glide);
    };

    const down = (e: PointerEvent) => {
      if (e.pointerType === "touch" || e.button !== 0) return;
      active = true;
      moved.current = 0;
      startX = lastX = e.clientX;
      startLeft = el.scrollLeft;
      velocity = 0;
      cancelAnimationFrame(raf);
      el.setPointerCapture(e.pointerId);
      el.dataset.dragging = "true";
    };

    const move = (e: PointerEvent) => {
      if (!active) return;
      const dx = e.clientX - startX;
      moved.current = Math.abs(dx);
      velocity = e.clientX - lastX;
      lastX = e.clientX;
      el.scrollLeft = startLeft - dx;
    };

    const up = (e: PointerEvent) => {
      if (!active) return;
      active = false;
      delete el.dataset.dragging;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      if (Math.abs(velocity) > 1) raf = requestAnimationFrame(glide);
    };

    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      cancelAnimationFrame(raf);
    };
  }, [ref]);

  return moved;
}

/**
 * Reports a horizontal swipe on an element that is not itself scrollable —
 * used to page through full-screen content with a thumb.
 */
export function useSwipe(
  ref: RefObject<HTMLElement | null>,
  onSwipe: (direction: 1 | -1) => void,
  threshold = 60,
) {
  const handler = useRef(onSwipe);
  handler.current = onSwipe;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let startX = 0;
    let startY = 0;
    let tracking = false;

    const start = (e: PointerEvent) => {
      tracking = true;
      startX = e.clientX;
      startY = e.clientY;
    };

    const end = (e: PointerEvent) => {
      if (!tracking) return;
      tracking = false;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      // Ignore anything that reads as a vertical gesture: the page owns that.
      if (Math.abs(dx) < threshold || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      handler.current(dx < 0 ? 1 : -1);
    };

    el.addEventListener("pointerdown", start, { passive: true });
    el.addEventListener("pointerup", end, { passive: true });
    el.addEventListener("pointercancel", () => (tracking = false));
    return () => {
      el.removeEventListener("pointerdown", start);
      el.removeEventListener("pointerup", end);
    };
  }, [ref, threshold]);
}
