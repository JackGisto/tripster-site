import { pageMeta } from "@/lib/seo";
import { CURRENT_LEG, STOPS } from "@/content/stops";
import { PageHero } from "@/components/ui/PageHero";
import { JourneyExplorer } from "@/components/journey/JourneyExplorer";
import { SectionHead } from "@/components/ui/Section";

export const metadata = pageMeta({
  title: "Il viaggio",
  description:
    "La prima tratta di TRIPSTER: dall'Italia alla Mongolia, dodici paesi, tredicimila chilometri. Una mappa interattiva di un percorso che deve ancora cominciare.",
  path: "/journey/",
});

export default function JourneyPage() {
  return (
    <>
      <PageHero
        eyebrow={`01 — ${CURRENT_LEG.code}`}
        title="Una mappa di un viaggio non ancora fatto."
        intro={CURRENT_LEG.note}
        readout={[
          { label: "Da", value: CURRENT_LEG.from },
          { label: "A", value: CURRENT_LEG.to },
          { label: "Tappe", value: String(STOPS.length) },
          { label: "Percorsi", value: "0 km" },
        ]}
      />

      <JourneyExplorer />

      <section aria-labelledby="route-title" className="on-light py-20 md:py-32">
        <div className="shell">
        <SectionHead
          eyebrow="Il percorso"
          title="Perché questa direzione."
          id="route-title"
          motion="tilt"
        />

        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="t-body t-lead t-dim">
              Verso est perché si può fare via terra, senza imbarcare il camion e senza
              spedizionieri. Un confine dopo l&apos;altro, in ordine, come si faceva prima che
              esistessero i voli low cost.
            </p>
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <p className="t-body t-dim text-sm">
              L&apos;unico tratto che non si guida è il Mar Caspio: lì si aspetta un traghetto
              che non ha un orario, ma una nave che parte quando è piena. È la tappa che ci fa
              più paura ed è anche quella che aspettiamo di più.
            </p>
            <p className="t-body t-dim mt-5 text-sm">
              Da Ulaanbaatar in poi non c&apos;è un piano. Non è una posa: è che a tredicimila
              chilometri da casa qualsiasi piano scritto oggi sarebbe finzione.
            </p>
          </div>
        </div>
        </div>
      </section>
    </>
  );
}
