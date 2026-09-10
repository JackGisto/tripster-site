import { pageMeta } from "@/lib/seo";
import { PALADINI, PALADINI_MANIFESTO, TIERS } from "@/content/paladini";
import { SOCIALS } from "@/content/site";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHead } from "@/components/ui/Section";

export const metadata = pageMeta({
  title: "Paladini di TRIPSTER",
  description:
    "Le persone e le aziende che rendono possibile il viaggio: compagni di strada, fornitori tecnici, partner di progetto. Non una pagina sponsor.",
  path: "/paladini/",
});

const EMAIL = SOCIALS.find((s) => s.key === "email")!;

export default function PaladiniPage() {
  return (
    <>
      <PageHero
        eyebrow="06 — Paladini"
        title="Il camion esce dal cancello grazie a loro."
        intro={PALADINI_MANIFESTO[0]}
        readout={[
          { label: "Livelli", value: String(TIERS.length) },
          { label: "Paladini", value: PALADINI.length > 0 ? String(PALADINI.length) : "I primi" },
          { label: "Trasparenza", value: "Sempre dichiarata" },
        ]}
      />

      <section aria-labelledby="manifesto-title" className="shell py-16 md:py-24">
        <h2 id="manifesto-title" className="sr-only">
          Perché li chiamiamo Paladini
        </h2>
        <div className="grid gap-8 md:grid-cols-12">
          {PALADINI_MANIFESTO.slice(1).map((line, i) => (
            <p
              key={i}
              className={`t-lead text-ash/85 ${i === 0 ? "md:col-span-6" : "md:col-span-5 md:col-start-8"}`}
              data-reveal={i === 0 ? "left" : "right"}
            >
              {line}
            </p>
          ))}
        </div>
      </section>

      {/* ---- Tiers ---------------------------------------------------------- */}
      <section aria-labelledby="tiers-title" className="shell border-t border-ash/12 py-16 md:py-24">
        <SectionHead
          eyebrow="I tre modi"
          title="Cosa dai, cosa ottieni."
          intro="Nessuna promessa di visibilità generica. Ogni livello dice esattamente cosa succede, e chi sostiene il progetto compare sempre in chiaro."
          id="tiers-title"
        />

        <ul className="grid gap-px bg-ash/12 md:grid-cols-3">
          {TIERS.map((tier, i) => (
            <li
              key={tier.id}
              className={`bg-ink p-7 md:p-9 ${tier.featured ? "relative" : ""}`}
              data-reveal="up"
              style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}
            >
              {tier.featured && (
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-signal" />
              )}

              <div className="flex items-baseline gap-4">
                <span className="t-mono text-signal">{tier.code}</span>
                {tier.featured && <span className="stamp t-mono-sm text-signal">Il più utile</span>}
              </div>

              <h3 className="t-display t-medium mt-4 text-ash">{tier.name}</h3>
              <p className="t-body t-dim mt-4 text-sm">{tier.meaning}</p>

              <p className="t-mono mt-8 text-smoke">Cosa dai</p>
              <ul className="mt-3">
                {tier.gives.map((item) => (
                  <li key={item} className="field text-sm text-ash/80">
                    {item}
                  </li>
                ))}
              </ul>

              <p className="t-mono mt-7 text-signal">Cosa ottieni</p>
              <ul className="mt-3">
                {tier.gets.map((item) => (
                  <li key={item} className="field text-sm text-ash/80">
                    {item}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      {/* ---- The wall ------------------------------------------------------- */}
      <section aria-labelledby="wall-title" className="shell border-t border-ash/12 py-16 md:py-24">
        {PALADINI.length > 0 ? (
          <>
            <SectionHead eyebrow="Loro" title="I Paladini." id="wall-title" />
            <ul className="grid gap-px bg-ash/12 sm:grid-cols-2 lg:grid-cols-3">
              {PALADINI.map((paladino) => (
                <li key={paladino.name} className="bg-ink p-7">
                  <p className="t-display text-2xl text-ash">{paladino.name}</p>
                  <p className="t-body t-dim mt-2 text-sm">{paladino.what}</p>
                </li>
              ))}
            </ul>
          </>
        ) : (
          // An empty wall is honest. A wall of invented logos would not be.
          <div className="border-y border-ash/12 py-16 text-center md:py-24">
            <h2 id="wall-title" className="t-display t-large mx-auto max-w-[16ch] text-ash">
              Qui non c&apos;è ancora nessuno.
            </h2>
            <p className="t-body t-dim mx-auto mt-6 max-w-[46ch] text-sm">
              Preferiamo una pagina vuota a un muro di loghi finti. Il primo nome che comparirà
              qui sarà vero, e resterà qui per tutto il viaggio.
            </p>
            <a href={EMAIL.href} className="cta mt-10" data-cue="Scrivi">
              Diventa il primo
              <span aria-hidden="true">→</span>
            </a>
          </div>
        )}
      </section>
    </>
  );
}
