import Link from "next/link";
import { CHAPTERS } from "@/content/chapters";
import { STOPS, CURRENT_LEG } from "@/content/stops";
import { FEATURED_EPISODE, EPISODES } from "@/content/episodes";
import { Hero } from "@/components/home/Hero";
import { Chapter } from "@/components/home/Chapter";
import { StoriesRail } from "@/components/home/StoriesRail";
import { Doors } from "@/components/home/Doors";
import { Tripsters } from "@/components/home/Tripsters";
import { BuildTrack } from "@/components/home/BuildTrack";
import { Marquee } from "@/components/ui/Marquee";
import { Rail } from "@/components/ui/Rail";
import { TruckArt } from "@/components/truck/TruckArt";
import { WorldMap } from "@/components/journey/WorldMap";
import { Player } from "@/components/videos/Player";
import { SectionHead } from "@/components/ui/Section";
import { Still } from "@/components/ui/Still";
import { Photo } from "@/components/ui/Photo";
import { HUD, SITE } from "@/content/site";

/**
 * The truck moves through its own lives as the chapters advance: the vehicle
 * we bought, the bare chassis, the home, the road, the world. The visual is
 * the argument — the copy only names it.
 */
const VISUALS = [
  // Chapter 01 is the only one that already happened in front of a camera,
  // so it is the only one that gets a photograph.
  <div key="v1" className="absolute inset-0">
    <Photo
      src="/media/truck-front.webp"
      alt="Il MAN 12.232 nella caserma dei vigili del fuoco, il giorno del ritiro"
      code="RITIRO"
      className="h-full w-full"
      imgClassName="opacity-55 object-[70%_center]"
      fade={false}
    />
    <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/35" />
    <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink to-transparent" />
  </div>,
  <div key="v2" className="absolute inset-0 flex items-end justify-start pb-[12%] pl-[4%] opacity-40">
    <TruckArt decorative active={null} stage="stripped" className="w-[130%] max-w-none lg:w-[66%]" />
  </div>,
  <div key="v3" className="absolute inset-0 flex items-end justify-end pb-[12%] pr-[4%] opacity-50">
    <TruckArt decorative active={null} stage="built" className="w-[135%] max-w-none lg:w-[70%]" />
  </div>,
  <div key="v4" className="absolute inset-0">
    <Still seed={5150} mood="dusk" alt="" className="h-full w-full opacity-45" />
    <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/60 to-transparent" />
    <div className="absolute inset-x-0 bottom-[14%] flex justify-center opacity-70">
      <TruckArt decorative active={null} className="w-[92%] max-w-none lg:w-[46%]" />
    </div>
  </div>,
  <div key="v5" className="absolute inset-0 flex items-center justify-center opacity-55">
    <WorldMap still land={false} stops={STOPS} aspect={16 / 9} className="h-full w-full" />
    <div className="absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/40 to-ink/70" />
  </div>,
];

export default function HomePage() {
  return (
    <>
      <Hero />

      {/* ---- The story ---------------------------------------------------- */}
      {/* The chapters are the cinematic run: they keep the dark ground. */}
      <div className="on-dark relative">
        {CHAPTERS.map((chapter, i) => (
          <Chapter key={chapter.id} chapter={chapter} index={i} visual={VISUALS[i]} />
        ))}
      </div>

      {/* ---- Ticker ------------------------------------------------------- */}
      <div className="on-light border-y border-[var(--rule)] py-4">
        <Marquee
          items={[
            HUD.truck,
            HUD.year,
            "Ex vigili del fuoco",
            `${HUD.tonnes} tonnellate`,
            "0 km percorsi",
            `${HUD.plannedCountries} paesi previsti`,
            `${HUD.origin.lat.toFixed(4)}° N · ${HUD.origin.lon.toFixed(4)}° E`,
            "In costruzione",
          ]}
        />
      </div>

      {/* ---- Build -------------------------------------------------------- */}
      <BuildTrack />

      {/* ---- Watch -------------------------------------------------------- */}
      <section aria-labelledby="watch-title" className="shell py-24 md:py-36">
        <SectionHead
          eyebrow="Guarda il viaggio"
          title="Ogni capitolo diventa un episodio."
          intro="YouTube è dove il racconto respira per intero: la costruzione, gli errori, le persone. Questo sito è l'archivio, il canale è il film."
          aside={
            <Link href="/videos/" className="link t-mono text-[var(--fg-dim)] hover:text-[var(--accent)]">
              Tutti gli episodi
            </Link>
          }
          id="watch-title"
          motion="wipe"
        />

        <div data-reveal="zoom">
          <Player episode={FEATURED_EPISODE} large />
        </div>

        <div className="mt-6 md:mt-10">
          <Rail label="Altri episodi" itemClassName="w-[78vw] sm:w-[52vw] lg:w-[30vw]">
            {EPISODES.filter((e) => e.id !== FEATURED_EPISODE.id).map((episode) => (
              <Player key={episode.id} episode={episode} />
            ))}
          </Rail>
        </div>
      </section>

      {/* ---- Stories ------------------------------------------------------ */}
      <section aria-labelledby="stories-title" className="on-light py-24 md:py-36">
        <div className="shell">
          <SectionHead
            eyebrow="Storie dalla strada"
            title="Il viaggio non è il paesaggio. Sono le persone."
            intro="Documentari brevi e diari lunghi. Quello che succede quando ci si ferma abbastanza a lungo da farsi raccontare qualcosa."
            id="stories-title"
            motion="tilt"
          />
          <StoriesRail />
        </div>
      </section>

      {/* ---- Map ---------------------------------------------------------- */}
      <section
        aria-labelledby="map-title"
        className="on-dark relative overflow-hidden border-y border-[var(--rule)] py-24 md:py-36"
      >
        <div className="shell">
          <SectionHead
            eyebrow={`${CURRENT_LEG.code} — ${CURRENT_LEG.title}`}
            title="Dodici paesi, tredicimila chilometri, zero certezze."
            intro={CURRENT_LEG.note}
            id="map-title"
            motion="zoom"
          />
        </div>

        <div className="relative" data-reveal="zoom">
          <WorldMap still stops={STOPS} aspect={21 / 9} className="w-full" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void via-transparent to-void/60" />
        </div>

        <div className="shell mt-10 flex flex-wrap items-center justify-between gap-6">
          <dl className="flex flex-wrap gap-x-10 gap-y-4">
            <div>
              <dt className="t-mono-sm text-[var(--fg-dim)]">Da</dt>
              <dd className="t-mono text-[var(--fg)]">{CURRENT_LEG.from}</dd>
            </div>
            <div>
              <dt className="t-mono-sm text-[var(--fg-dim)]">A</dt>
              <dd className="t-mono text-[var(--fg)]">{CURRENT_LEG.to}</dd>
            </div>
            <div>
              <dt className="t-mono-sm text-[var(--fg-dim)]">Tappe</dt>
              <dd className="t-mono text-[var(--fg)]">{STOPS.length}</dd>
            </div>
            <div>
              <dt className="t-mono-sm text-[var(--fg-dim)]">Stato</dt>
              <dd className="t-mono text-[var(--accent)]">Non ancora partiti</dd>
            </div>
          </dl>
          <Link href="/journey/" className="cta cta--ghost" data-cue="Esplora">
            Apri la mappa
          </Link>
        </div>
      </section>

      {/* ---- Follow ------------------------------------------------------- */}
      <section aria-labelledby="follow-title" className="shell py-24 md:py-36">
        <SectionHead
          eyebrow="Segui il viaggio"
          title="Quattro porte, la stessa storia."
          intro={`${SITE.name} non vive in un posto solo. Ogni canale racconta una parte diversa, e nessuno racconta tutto.`}
          id="follow-title"
          motion="tilt-right"
        />
        <Doors />
      </section>

      <Tripsters />
    </>
  );
}
