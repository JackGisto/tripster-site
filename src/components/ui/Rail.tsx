"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useDragScroll } from "@/lib/motion";

/**
 * A horizontal rail.
 *
 * One scroll container underneath, so it works with a thumb, a trackpad, a
 * mouse drag, the arrow keys and a screen reader without any of those being
 * a special case. The buttons and the progress bar are the visible promise
 * that it moves sideways — the site says "drag" before anyone has to guess.
 */
export function Rail({
  children,
  label,
  className,
  itemClassName,
  showProgress = true,
}: {
  children: ReactNode[];
  /** Names the rail for assistive technology. */
  label: string;
  className?: string;
  /** Applied to each item wrapper — set the width of a card here. */
  itemClassName?: string;
  showProgress?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const moved = useDragScroll(ref);
  const [progress, setProgress] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });

  const sync = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? el.scrollLeft / max : 0);
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft > max - 8 });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", sync);
      ro.disconnect();
    };
  }, [sync]);

  const step = (direction: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const first = el.firstElementChild as HTMLElement | null;
    const amount = first ? first.offsetWidth + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: amount * direction, behavior: "smooth" });
  };

  return (
    <div className={className}>
      <div
        ref={ref}
        role="group"
        aria-label={label}
        tabIndex={0}
        data-cue="Trascina"
        // A drag that ends on a card must not also open it.
        onClickCapture={(e) => {
          if (moved.current > 8) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        className="rail -mx-[var(--gutter)] flex snap-x snap-mandatory gap-4 px-[var(--gutter)] pb-4 [scroll-padding-inline:var(--gutter)] data-[dragging=true]:cursor-grabbing md:gap-6"
      >
        {children.map((child, i) => (
          <div key={i} className={`shrink-0 snap-start ${itemClassName ?? ""}`}>
            {child}
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-5">
        {showProgress && (
          <div aria-hidden="true" className="relative h-px flex-1 bg-[var(--rule)]">
            <span
              className="absolute inset-y-0 left-0 bg-[var(--accent)] transition-[width] duration-200"
              style={{ width: `${Math.max(6, progress * 100)}%` }}
            />
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => step(-1)}
            disabled={edges.start}
            aria-label="Elemento precedente"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--rule-strong)] transition-colors duration-300 hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-25 disabled:hover:border-[var(--rule-strong)] disabled:hover:text-[var(--fg)]"
          >
            <span aria-hidden="true">←</span>
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            disabled={edges.end}
            aria-label="Elemento successivo"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--rule-strong)] transition-colors duration-300 hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-25 disabled:hover:border-[var(--rule-strong)] disabled:hover:text-[var(--fg)]"
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}
