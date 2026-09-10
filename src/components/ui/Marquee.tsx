"use client";

import { useCallback, useRef } from "react";
import { useFrame } from "@/lib/motion";

/**
 * A ticker that reads the road.
 *
 * It drifts on its own, and scrolling pushes it: down the page sends it one
 * way, back up sends it the other. The direction of travel is legible even
 * when nothing else on screen is moving.
 */
export function Marquee({
  items,
  className,
  speed = 0.35,
}: {
  items: string[];
  className?: string;
  speed?: number;
}) {
  const track = useRef<HTMLDivElement>(null);
  const offset = useRef(0);
  const lastY = useRef(0);
  const width = useRef(0);

  useFrame(
    useCallback(
      (y) => {
        const el = track.current;
        if (!el) return;
        if (!width.current) width.current = el.scrollWidth / 2;

        const delta = y - lastY.current;
        lastY.current = y;

        // Constant drift, plus a shove proportional to the scroll.
        offset.current -= speed + delta * 0.42;
        if (width.current > 0) {
          // The list is rendered twice, so wrapping at half the width is seamless.
          offset.current = ((offset.current % width.current) + width.current) % width.current;
        }
        el.style.transform = `translate3d(${-offset.current}px, 0, 0)`;
      },
      [speed],
    ),
  );

  return (
    <div className={`overflow-hidden ${className ?? ""}`} aria-hidden="true">
      <div ref={track} className="flex w-max will-change-transform motion-reduce:!transform-none">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0">
            {items.map((item, i) => (
              <li key={`${copy}-${i}`} className="flex items-center whitespace-nowrap">
                <span className="t-mono px-6 text-[var(--fg-dim)]">{item}</span>
                <span className="h-1 w-1 rounded-full bg-[var(--accent)]" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
