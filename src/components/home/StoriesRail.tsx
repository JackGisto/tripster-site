"use client";

import Link from "next/link";
import { useRef } from "react";
import { CATEGORY_LABEL, STORIES } from "@/content/stories";
import { Still } from "@/components/ui/Still";
import { track } from "@/lib/analytics";

/**
 * A horizontal rail of stories, dragged like a contact sheet on a light box.
 *
 * Pointer drag, wheel and keyboard all move it, and it is a real scroll
 * container underneath — so it works before the JavaScript arrives and it
 * still works for anyone who tabs through it.
 */
export function StoriesRail() {
  const rail = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, startX: 0, startLeft: 0, moved: 0 });

  const onPointerDown = (e: React.PointerEvent) => {
    const el = rail.current;
    if (!el || e.pointerType === "touch") return;
    drag.current = { active: true, startX: e.clientX, startLeft: el.scrollLeft, moved: 0 };
    el.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const el = rail.current;
    if (!el || !drag.current.active) return;
    const dx = e.clientX - drag.current.startX;
    drag.current.moved = Math.abs(dx);
    el.scrollLeft = drag.current.startLeft - dx;
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const el = rail.current;
    if (!el) return;
    drag.current.active = false;
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
  };

  return (
    <div
      ref={rail}
      className="rail -mx-[var(--gutter)] flex snap-x snap-mandatory gap-4 px-[var(--gutter)] pb-4 [scroll-padding-inline:var(--gutter)] md:gap-6"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {STORIES.map((story, i) => (
        <article
          key={story.slug}
          className="w-[78vw] shrink-0 snap-start sm:w-[46vw] lg:w-[27vw]"
          data-reveal="up"
          style={{ ["--reveal-delay" as string]: `${i * 70}ms` }}
        >
          <Link
            href={`/stories/${story.slug}/`}
            data-cue="Leggi"
            // A drag that ended on a card should not also open it.
            onClick={(e) => {
              if (drag.current.moved > 8) e.preventDefault();
              else track({ name: "story_open", slug: story.slug });
            }}
            className="group block"
          >
            <div className="relative aspect-[4/5] overflow-hidden bg-void">
              <Still
                seed={story.seed}
                mood={story.mood}
                alt={`Immagine di copertina: ${story.title}`}
                marks
                code={story.code}
                className="h-full w-full transition-transform duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent" />
              <p className="t-mono absolute bottom-4 left-4 text-signal">
                {CATEGORY_LABEL[story.category]}
              </p>
            </div>
            <h3 className="t-display mt-4 text-2xl text-ash transition-colors duration-300 group-hover:text-signal md:text-3xl">
              {story.title}
            </h3>
            <p className="t-mono-sm mt-2 text-smoke">
              {story.place} · {story.date}
              {story.duration ? ` · ${story.duration}` : ""}
            </p>
          </Link>
        </article>
      ))}

      {/* The rail ends in an invitation, not in empty space. */}
      <div className="flex w-[60vw] shrink-0 snap-start items-center sm:w-[30vw] lg:w-[18vw]">
        <Link href="/stories/" className="link t-mono text-signal" data-cue="Tutte">
          Tutte le storie →
        </Link>
      </div>
    </div>
  );
}
