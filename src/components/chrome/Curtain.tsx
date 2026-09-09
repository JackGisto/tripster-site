"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Phase = "idle" | "in" | "out";

/**
 * Page transitions.
 *
 * Pages do not load, they cut. A carbon curtain rises over the outgoing
 * page, the router swaps, and the curtain clears upward to reveal the new
 * one — the same grammar as a scene change.
 *
 * The `in` half is triggered on the click, before the router has done
 * anything, so the response is immediate. A watchdog clears the curtain if a
 * navigation is cancelled, so it can never strand the page behind a wipe.
 */
export function Curtain() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const first = useRef(true);
  const pending = useRef<number | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as Element | null)?.closest?.("a");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      // Same page, or a jump within it: no curtain, the scroll is the transition.
      if (url.pathname === window.location.pathname) return;

      setPhase("in");
      if (pending.current) window.clearTimeout(pending.current);
      pending.current = window.setTimeout(() => setPhase("idle"), 1400);
    };

    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (pending.current) window.clearTimeout(pending.current);
    setPhase("out");
    const t = window.setTimeout(() => setPhase("idle"), 700);
    return () => window.clearTimeout(t);
  }, [pathname]);

  return (
    <div
      aria-hidden="true"
      data-phase={phase}
      className="pointer-events-none fixed inset-0 z-[110] motion-reduce:hidden"
    >
      <div className="absolute inset-0 origin-bottom bg-ink transition-transform duration-[420ms] ease-[cubic-bezier(0.76,0,0.24,1)] [[data-phase=idle]_&]:translate-y-full [[data-phase=in]_&]:translate-y-0 [[data-phase=out]_&]:-translate-y-full [[data-phase=out]_&]:duration-[620ms]" />
      {/* A single orange rule rides the leading edge of the wipe. */}
      <div className="absolute inset-x-0 top-0 h-px bg-signal transition-transform duration-[420ms] ease-[cubic-bezier(0.76,0,0.24,1)] [[data-phase=idle]_&]:translate-y-[100vh] [[data-phase=in]_&]:translate-y-0 [[data-phase=out]_&]:-translate-y-2 [[data-phase=out]_&]:duration-[620ms]" />
    </div>
  );
}
