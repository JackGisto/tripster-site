"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV } from "@/content/site";

type Phase = "idle" | "in" | "out";
type Direction = "fwd" | "back";

/** Where a path sits in the story. Home is the beginning, so it is index -1. */
function order(pathname: string): number {
  if (pathname === "/") return -1;
  const i = NAV.findIndex((item) => pathname.startsWith(item.href));
  return i === -1 ? NAV.length : i;
}

/**
 * Page transitions.
 *
 * Pages do not load, they cut — and they cut in a direction. Moving deeper
 * into the site, the carbon panel sweeps in from the right and carries on
 * out to the left, so the whole navigation feels like one continuous travel
 * shot. Going back reverses it. The direction is read from the order of the
 * menu, which is also the order of the journey.
 *
 * The `in` half fires on the click, before the router has done anything, so
 * the response is immediate. A watchdog clears the panel if a navigation is
 * cancelled, so it can never strand the page behind a wipe.
 */
export function Curtain() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const [dir, setDir] = useState<Direction>("fwd");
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

      setDir(order(url.pathname) >= order(window.location.pathname) ? "fwd" : "back");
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
    const t = window.setTimeout(() => setPhase("idle"), 780);
    return () => window.clearTimeout(t);
  }, [pathname]);

  return (
    <div
      aria-hidden="true"
      data-phase={phase}
      data-dir={dir}
      className="curtain pointer-events-none fixed inset-0 z-[110] motion-reduce:hidden"
    >
      <div className="curtain__panel absolute inset-0 bg-ink" />
      {/* A single orange rule rides the leading edge of the wipe. */}
      <div className="curtain__edge absolute inset-y-0 w-px bg-signal" />
    </div>
  );
}
