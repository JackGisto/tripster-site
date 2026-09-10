import { pageMeta } from "@/lib/seo";
import { EPISODES, FEATURED_EPISODE } from "@/content/episodes";
import { SOCIALS } from "@/content/site";
import { PageHero } from "@/components/ui/PageHero";
import { Player } from "@/components/videos/Player";
import { SectionHead } from "@/components/ui/Section";
import { OutboundLink } from "@/components/ui/OutboundLink";

export const metadata = pageMeta({
  title: "Gli episodi",
  description:
    "Tutti gli episodi di TRIPSTER: la trasformazione del MAN 12.232, gli errori di costruzione, il collaudo e la partenza. Il racconto lungo vive su YouTube.",
  path: "/videos/",
});

const YOUTUBE = SOCIALS.find((s) => s.key === "youtube")!;

export default function VideosPage() {
  const published = EPISODES.filter((e) => e.youtubeId);
  const upcoming = EPISODES.filter((e) => !e.youtubeId);

  return (
    <>
      <PageHero
        eyebrow="04 — Episodi"
        title="Il canale è il film. Questo è l'archivio."
        intro="Su YouTube il racconto respira per intero: la costruzione, i guasti, le persone, le strade sbagliate. Qui trovi tutto in ordine, anche quello che non è ancora uscito."
        readout={[
          { label: "Episodi", value: String(EPISODES.length) },
          { label: "Pubblicati", value: String(published.length) },
          { label: "In lavorazione", value: String(upcoming.length) },
          { label: "Canale", value: YOUTUBE.handle },
        ]}
      />

      <section aria-labelledby="latest-title" className="shell py-16 md:py-24">
        <SectionHead
          eyebrow="L'ultimo"
          title="Costruire una casa che si muove."
          id="latest-title"
          motion="zoom"
        />
        <div data-reveal="auto">
          <Player episode={FEATURED_EPISODE} large />
        </div>
        <p className="t-body t-dim mt-6 max-w-[52ch] text-sm">{FEATURED_EPISODE.logline}</p>
      </section>

      <section aria-labelledby="all-title" className="shell border-t border-[var(--rule)] py-16 md:py-24">
        <SectionHead eyebrow="Tutti gli episodi" title="In ordine di viaggio." id="all-title" motion="tilt" />

        <ul className="grid gap-x-6 gap-y-12 md:grid-cols-2">
          {EPISODES.map((episode, i) => (
            <li
              key={episode.id}
              // The run order is not a grid of equals: every other episode
              // drops, the way a contact sheet is laid out by hand.
              className={i % 2 === 1 ? "md:mt-16" : ""}
              data-reveal="auto"
              style={{ ["--reveal-delay" as string]: `${(i % 2) * 90}ms` }}
            >
              <Player episode={episode} />
              <p className="t-body t-dim mt-4 text-sm">{episode.logline}</p>
            </li>
          ))}
        </ul>

        <div className="mt-20 border-t border-[var(--rule)] pt-10">
          <p className="t-display t-medium max-w-[18ch] text-[var(--fg)]">
            Il resto succede sul canale.
          </p>
          <OutboundLink href={YOUTUBE.href} channel="youtube" cue="Canale" className="cta mt-6">
            Iscriviti su YouTube
            <span aria-hidden="true">→</span>
          </OutboundLink>
        </div>
      </section>
    </>
  );
}
