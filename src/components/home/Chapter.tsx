"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import type { Chapter as ChapterData } from "@/content/chapters";
import { useScrollVar } from "@/lib/motion";
import { SplitText } from "@/components/ui/SplitText";

/**
 * One chapter of the homepage.
 *
 * Each chapter owns a screen and holds it while the reader scrolls through
 * it, so the visual has time to change before the next line arrives. The
 * chapters share no state: the sequence emerges from the document order,
 * which is also what a reader without JavaScript gets.
 */
export function Chapter({
  chapter,
  index,
  visual,
}: {
  chapter: ChapterData;
  index: number;
  visual: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useScrollVar(ref, { mode: "through" });

  // The story is not symmetrical, and neither is its layout.
  const alignRight = index % 2 === 1;

  return (
    <section
      ref={ref}
      id={`chapter-${chapter.id}`}
      aria-label={`Capitolo ${chapter.code}`}
      className="relative h-[175svh] [--p:0]"
    >
      <div className="sticky top-0 flex h-svh items-center overflow-hidden">
        {/* Visual bed: drifts against the type, never with it. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 [transform:translate3d(0,calc((var(--p)-0.5)*-6rem),0)]"
        >
          {visual}
        </div>

        <div className="shell relative w-full">
          <div className={alignRight ? "offset-right" : "offset-left"}>
            <div className="mb-6 flex items-center gap-4">
              <span className="t-mono text-[var(--accent)]">Capitolo {chapter.code}</span>
              <span className="h-px flex-1 origin-left bg-[var(--accent)] [transform:scaleX(calc(var(--p)*1.6))]" />
            </div>

            <h2 className="t-display t-large text-[var(--fg)]">
              <SplitText as="span" stagger={80}>
                {chapter.headline}
              </SplitText>
              {chapter.headlineSecond && (
                <>
                  {" "}
                  <span className="text-[var(--fg-dim)]">
                    <SplitText as="span" stagger={80} delay={260}>
                      {chapter.headlineSecond}
                    </SplitText>
                  </span>
                </>
              )}
            </h2>

            {/* The copy enters from the side the chapter sits on. */}
            <p
              className="t-body t-lead t-dim mt-7"
              data-reveal={alignRight ? "right" : "left"}
              style={{ ["--reveal-delay" as string]: "220ms" }}
            >
              {chapter.body}
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              <p className="t-mono text-[var(--fg-dim)]" data-reveal="wipe">
                {chapter.readout}
              </p>
              {chapter.cta && (
                <Link href={chapter.cta.href} className="link t-mono text-[var(--accent)]" data-cue="Apri">
                  {chapter.cta.label} →
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
