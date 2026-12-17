import Link from "next/link";
import { CATEGORY_LABEL, STORIES } from "@/content/stories";
import { Still } from "@/components/ui/Still";
import { Rail } from "@/components/ui/Rail";

/**
 * The stories, laid out like a contact sheet on a light box: swipe on a
 * phone, drag or throw with a mouse, arrow keys or the buttons otherwise.
 */
export function StoriesRail() {
  return (
    <Rail label="Storie dalla strada" itemClassName="w-[78vw] sm:w-[46vw] lg:w-[26vw]">
      {[
        ...STORIES.map((story) => (
          <article key={story.slug}>
            <Link href={`/stories/${story.slug}/`} data-cue="Leggi" className="group block">
              <div className="relative aspect-[4/5] overflow-hidden bg-[var(--card)]">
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
              <h3 className="t-display mt-4 text-2xl text-[var(--fg)] transition-colors duration-300 group-hover:text-[var(--accent)] md:text-3xl">
                {story.title}
              </h3>
              <p className="t-mono-sm mt-2 text-[var(--fg-dim)]">
                {story.place} · {story.date}
                {story.duration ? ` · ${story.duration}` : ""}
              </p>
            </Link>
          </article>
        )),
        // The rail ends in an invitation, not in empty space.
        <div key="all" className="flex h-full items-center">
          <Link href="/stories/" className="link t-mono text-[var(--accent)]" data-cue="Tutte">
            Tutte le storie →
          </Link>
        </div>,
      ]}
    </Rail>
  );
}
