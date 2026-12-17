import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { CATEGORY_LABEL, STORIES } from "@/content/stories";
import { PageHero } from "@/components/ui/PageHero";
import { Still } from "@/components/ui/Still";

export const metadata = pageMeta({
  title: "Storie dalla strada",
  description:
    "Documentari brevi e diari lunghi di TRIPSTER: la costruzione del camion, le persone incontrate, gli errori raccontati per intero.",
  path: "/stories/",
});

export default function StoriesPage() {
  return (
    <>
      <PageHero
        eyebrow="03 — Storie"
        title="Quello che succede quando ti fermi."
        intro="Il viaggio non è il paesaggio. Sono le persone, i guasti, le cene con sconosciuti e le cose che nessuno mette in un time-lapse."
        readout={[
          { label: "Storie", value: String(STORIES.length) },
          { label: "Formato", value: "Testo e video" },
          { label: "Aggiornamento", value: "Continuo" },
        ]}
      />

      {/* An editorial index: the first story runs full width, the rest pair up.
          Nothing here is a grid of equal cards. */}
      <section className="on-light py-16 md:py-24">
        <ul className="shell block">
          {STORIES.map((story, i) => {
            const wide = i === 0 || i === 3;
            return (
              <li
                key={story.slug}
                className={`border-t border-[var(--rule)] ${wide ? "" : "md:inline-block md:w-1/2 md:align-top"}`}
                data-reveal="auto"
                style={{ ["--reveal-delay" as string]: `${(i % 3) * 80}ms` }}
              >
                <Link
                  href={`/stories/${story.slug}/`}
                  data-cue="Leggi"
                  className={`group grid gap-6 py-8 md:py-10 ${wide ? "md:grid-cols-12 md:items-center" : ""} ${
                    wide ? "" : "md:pr-10"
                  }`}
                >
                  <div className={wide ? "md:col-span-5" : ""}>
                    <div className={`relative overflow-hidden bg-[var(--card)] ${wide ? "aspect-[16/9]" : "aspect-[3/2]"}`}>
                      <Still
                        seed={story.seed}
                        mood={story.mood}
                        alt={`Immagine di copertina: ${story.title}`}
                        marks
                        code={story.code}
                        className="h-full w-full transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                      />
                    </div>
                  </div>

                  <div className={wide ? "md:col-span-6 md:col-start-7" : ""}>
                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <span className="t-mono text-[var(--accent)]">{CATEGORY_LABEL[story.category]}</span>
                      <span className="t-mono-sm text-[var(--fg-dim)]">
                        {story.place} · {story.date}
                        {story.duration ? ` · ${story.duration}` : ""}
                      </span>
                    </div>
                    <h2
                      className={`t-display mt-4 text-[var(--fg)] transition-colors duration-300 group-hover:text-[var(--accent)] ${
                        wide ? "t-large" : "t-medium"
                      }`}
                    >
                      {story.title}
                    </h2>
                    <p className="t-body t-dim mt-4 text-sm">{story.standfirst}</p>
                    <span className="link t-mono mt-5 inline-block text-[var(--fg-dim)] transition-colors group-hover:text-[var(--accent)]">
                      Leggi →
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
