import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { CREW, CREW_MOMENTS } from "@/content/crew";
import { PageHero } from "@/components/ui/PageHero";
import { Still } from "@/components/ui/Still";
import { Photo } from "@/components/ui/Photo";
import { SplitText } from "@/components/ui/SplitText";

export const metadata = pageMeta({
  title: "J & Ali",
  description:
    "Due persone, un contratto a tempo indeterminato ciascuno e una battuta detta in cucina un martedì sera. Come nasce TRIPSTER.",
  path: "/about/",
});

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="05 — J & Ali"
        title="Due persone. Una sola idea sbagliata."
        intro="Non stavamo scappando da niente. È esattamente questo che rende la storia difficile da spiegare, e per noi è la parte più importante."
        readout={[
          { label: "Persone", value: "2" },
          { label: "Patenti C prese", value: "2" },
          { label: "Data di rientro", value: "Nessuna" },
        ]}
      />

      {/* ---- The two of them ------------------------------------------------ */}
      <section aria-labelledby="crew-title" className="shell py-16 md:py-24">
        <h2 id="crew-title" className="sr-only">
          Chi siamo
        </h2>

        <div className="grid gap-10 md:grid-cols-12">
          {CREW.map((person, i) => (
            <article
              key={person.id}
              // Deliberately unequal: one sits low, one sits high.
              className={
                i === 0
                  ? "md:col-span-5"
                  : "md:col-span-5 md:col-start-8 md:mt-24"
              }
              data-reveal="up"
              style={{ ["--reveal-delay" as string]: `${i * 140}ms` }}
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-void">
                <Still
                  seed={person.seed}
                  mood={i === 0 ? "dust" : "dusk"}
                  alt={`Ritratto grafico di ${person.name}`}
                  marks
                  code={person.name}
                  className="h-full w-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
              </div>
              <h3 className="t-display t-large mt-5 text-ash">{person.name}</h3>
              <p className="t-mono mt-2 text-signal">{person.role}</p>
              <p className="t-body t-dim mt-4 text-sm">{person.line}</p>
            </article>
          ))}
        </div>
      </section>

      <figure className="relative">
        <Photo
          src="/media/crew.webp"
          alt="J e Ali camminano verso l'obiettivo davanti al muso del camion"
          code="KM 0"
          className="aspect-[16/9] w-full md:aspect-[2/1]"
          imgClassName="object-center"
          priority
        />
      </figure>

      {/* ---- The sequence ---------------------------------------------------- */}
      <section
        aria-labelledby="moments-title"
        className="border-y border-ash/12 bg-void py-20 md:py-32"
      >
        <div className="shell">
          <p className="t-mono text-signal" data-reveal="fade">
            Come ci siamo arrivati
          </p>
          <h2 id="moments-title" className="t-display t-huge mt-6 max-w-[14ch] text-ash">
            <SplitText as="span" stagger={80}>
              Non c&apos;è stato un momento eroico.
            </SplitText>
          </h2>

          <ol className="mt-16">
            {CREW_MOMENTS.map((moment, i) => (
              <li
                key={moment.code}
                className="grid gap-4 border-t border-ash/12 py-8 md:grid-cols-12 md:gap-8 md:py-10"
                data-reveal={i % 2 === 0 ? "left" : "right"}
                style={{ ["--reveal-delay" as string]: `${(i % 3) * 70}ms` }}
              >
                <div className="md:col-span-2">
                  <span className="t-mono text-signal">{moment.code}</span>
                  <span className="t-mono ml-4 text-smoke md:ml-0 md:mt-1 md:block">
                    {moment.when}
                  </span>
                </div>
                <h3 className="t-display t-medium text-ash md:col-span-4">{moment.title}</h3>
                <p className="t-body t-dim text-sm md:col-span-5 md:col-start-8">{moment.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="shell py-20 md:py-28">
        <p className="t-display t-large max-w-[18ch] text-ash" data-reveal="mask">
          Il camion c&apos;è. Non è finito. Noi neanche.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/journey/" className="cta" data-cue="Entra">
            Entra nel viaggio
          </Link>
          <Link href="/paladini/" className="cta cta--ghost" data-cue="Apri">
            Chi lo rende possibile
          </Link>
        </div>
      </section>
    </>
  );
}
