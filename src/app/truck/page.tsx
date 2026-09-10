import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { SPECS } from "@/content/truck";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHead } from "@/components/ui/Section";
import { TruckExplorer } from "@/components/truck/TruckExplorer";
import { Photo } from "@/components/ui/Photo";
import { BuildTrack } from "@/components/home/BuildTrack";
import { Counter } from "@/components/ui/Counter";

export const metadata = pageMeta({
  title: "Il camion",
  description:
    "MAN 12.232 del 1995, ex mezzo dei vigili del fuoco, trasformato in expedition truck. Motore, telaio, cellula, impianti: ogni parte raccontata da chi l'ha montata.",
  path: "/truck/",
});

/**
 * Structured data for the vehicle. It is a real object with real
 * specifications, and search engines can say so.
 */
const vehicleSchema = {
  "@context": "https://schema.org",
  "@type": "Vehicle",
  name: "MAN 12.232 — TRIPSTER",
  vehicleModelDate: "1995",
  manufacturer: { "@type": "Organization", name: "MAN" },
  vehicleConfiguration: "Expedition truck",
  description:
    "Mezzo antincendio del 1995 trasformato in camion da spedizione con cellula abitativa autocostruita.",
};

export default function TruckPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(vehicleSchema) }}
      />

      <PageHero
        eyebrow="02 — Il camion"
        title="Dodici tonnellate con un passato."
        intro="Un MAN 12.232 del 1995. Ventisei anni in una rimessa dei vigili del fuoco, pochissimi chilometri veri e un telaio che nessuno ha mai stancato. È il regalo nascosto dentro un veicolo di trent'anni."
        readout={[
          { label: "Modello", value: "MAN 12.232" },
          { label: "Anno", value: "1995" },
          { label: "Massa", value: "12 t" },
          { label: "Centraline", value: "0" },
        ]}
      >
        <Photo
          src="/media/truck-side.webp"
          alt=""
          className="absolute inset-0"
          imgClassName="opacity-45 object-[60%_center]"
          priority
          fade={false}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/40" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink to-transparent" />
      </PageHero>

      {/* ---- As collected -------------------------------------------------- */}
      <section aria-labelledby="collected-title" className="on-light py-16 md:py-24">
        <div className="shell">
        <SectionHead
          eyebrow="Come lo abbiamo ritirato"
          title="Rosso, con le serrande ancora piene."
          intro="Tre fotografie fatte il giorno del ritiro, davanti alla caserma. È l'unica versione di questo camion che non torna più."
          id="collected-title"
          motion="wipe"
        />
        <ul className="grid gap-4 md:grid-cols-3">
          {[
            { src: "/media/truck-front.webp", code: "01 · Muso", alt: "Il MAN 12.232 di tre quarti: cabina doppia rossa, paraurti bianco, mascherina MAN e lampeggiante blu" },
            { src: "/media/truck-side.webp", code: "02 · Fianco", alt: "Il fianco del MAN 12.232: tre serrande in alluminio, la fascia gialla e le scale sul tetto" },
            { src: "/media/truck-rear.webp", code: "03 · Coda", alt: "Il retro del MAN 12.232 con le serrande, la scala posteriore e il gancio di traino" },
          ].map((photo, i) => (
            <li key={photo.src} data-reveal="auto" style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}>
              <Photo
                src={photo.src}
                alt={photo.alt}
                code={photo.code}
                className="aspect-[4/3]"
                imgClassName="transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.04]"
              />
            </li>
          ))}
        </ul>
        </div>
      </section>

      {/* ---- Cutaway ------------------------------------------------------ */}
      <section aria-labelledby="parts-title" className="shell py-20 md:py-32">
        <SectionHead
          eyebrow="Le parti"
          title="Otto pezzi, otto decisioni."
          intro="Niente di quello che c'è sopra questo camion è capitato per caso. Ogni scelta ha una ragione, e quasi tutte hanno anche un errore alle spalle."
          id="parts-title"
          motion="zoom"
        />
        <TruckExplorer />
      </section>

      {/* ---- Build track --------------------------------------------------- */}
      <BuildTrack />

      {/* ---- Specifications ------------------------------------------------ */}
      <section aria-labelledby="specs-title" className="on-light py-20 md:py-32">
        <div className="shell grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <SectionHead
              eyebrow="Scheda tecnica"
              title="I numeri, senza retorica."
              id="specs-title"
              motion="tilt"
            />
            <p className="t-body t-dim text-sm">
              Le cifre che contano davvero in viaggio non sono la potenza o la velocità massima.
              Sono quanti giorni puoi stare fermo senza cercare niente, e quante cose puoi
              riparare da solo.
            </p>

            <dl className="mt-10 grid grid-cols-2 gap-8">
              <div>
                <dt className="t-mono-sm text-[var(--fg-dim)]">Autonomia acqua</dt>
                <dd className="t-display text-5xl text-[var(--accent)]">
                  <Counter to={14} /> <span className="text-2xl text-[var(--fg-dim)]">giorni</span>
                </dd>
              </div>
              <div>
                <dt className="t-mono-sm text-[var(--fg-dim)]">Autonomia gasolio</dt>
                <dd className="t-display text-5xl text-[var(--fg)]">
                  <Counter to={1200} /> <span className="text-2xl text-[var(--fg-dim)]">km</span>
                </dd>
              </div>
            </dl>
          </div>

          <div className="md:col-span-6 md:col-start-7">
            <dl>
              {SPECS.map((spec, i) => (
                <div
                  key={spec.label}
                  className="field"
                  data-reveal="wipe"
                  style={{ ["--reveal-delay" as string]: `${i * 50}ms` }}
                >
                  <dt className="t-mono text-[var(--fg-dim)]">{spec.label}</dt>
                  <dd className="t-mono text-[var(--fg)]">{spec.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/journey/" className="cta" data-cue="Esplora">
                Dove lo porteremo
              </Link>
              <Link href="/videos/" className="cta cta--ghost" data-cue="Guarda">
                Guarda la costruzione
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
