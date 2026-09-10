"use client";

import { useEffect, useRef } from "react";

/**
 * The cursor tells you what a thing will do before you do it.
 *
 * Any element carrying `data-cue="WATCH"` swaps the cursor for a labelled
 * ring. It exists only where a real pointer exists: on touch, the component
 * mounts nothing at all and the native cursor is never hidden.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!fine.matches) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.body.dataset.cursor = "on";

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let rx = x;
    let ry = y;
    let raf = 0;
    let visible = false;

    const tick = () => {
      // The ring trails; the dot is exact. Under reduced motion both are exact.
      const k = reduced ? 1 : 0.19;
      rx += (x - rx) * k;
      ry += (y - ry) * k;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const show = () => {
      if (visible) return;
      visible = true;
      dot.current?.style.setProperty("opacity", "1");
      ring.current?.style.setProperty("opacity", "1");
    };

    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      show();

      const cue = (e.target as Element | null)?.closest?.("[data-cue]");
      const text = cue?.getAttribute("data-cue") ?? "";
      const interactive = !!(e.target as Element | null)?.closest?.(
        "a, button, [role='button'], input, select, textarea",
      );

      if (ring.current) {
        ring.current.dataset.mode = text ? "label" : interactive ? "active" : "idle";
      }
      if (label.current && label.current.textContent !== text) {
        label.current.textContent = text;
      }
    };

    const onLeave = () => {
      visible = false;
      dot.current?.style.setProperty("opacity", "0");
      ring.current?.style.setProperty("opacity", "0");
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      delete document.body.dataset.cursor;
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[120] hidden [@media(hover:hover)_and_(pointer:fine)]:block">
      <div
        ref={dot}
        className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-[var(--accent)] opacity-0 transition-opacity duration-300"
      />
      <div
        ref={ring}
        data-mode="idle"
        className="group fixed left-0 top-0 flex items-center justify-center rounded-full border border-[var(--rule-strong)] opacity-0 transition-[width,height,background-color,border-color,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] data-[mode=idle]:h-9 data-[mode=idle]:w-9 data-[mode=active]:h-14 data-[mode=active]:w-14 data-[mode=active]:border-[var(--accent)] data-[mode=label]:h-20 data-[mode=label]:w-20 data-[mode=label]:border-transparent data-[mode=label]:bg-[var(--accent)]"
      >
        <span
          ref={label}
          className="t-mono-sm text-ink opacity-0 transition-opacity duration-200 group-data-[mode=label]:opacity-100"
        />
      </div>
    </div>
  );
}
