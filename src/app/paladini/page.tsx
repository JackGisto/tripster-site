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
              className={`t-lead text-[var(--fg)] ${i === 0 ? "md:col-span-6" : "md:col-span-5 md:col-start-8"}`}
              data-reveal={i === 0 ? "left" : "right"}
            >
              {line}
            </p>
          ))}
        </div>
      </section>

      {/* ---- Tiers ---------------------------------------------------------- */}
      <section aria-labelledby="tiers-title" className="on-light border-t border-[var(--rule)] py-16 md:py-24">
        <div className="shell">
        <SectionHead
          eyebrow="I tre modi"
          title="Cosa dai, cosa ottieni."
          intro="Nessuna promessa di visibilità generica. Ogni livello dice esattamente cosa succede, e chi sostiene il progetto compare sempre in chiaro."
          id="tiers-title"
          motion="wipe"
        />

        <ul className="grid gap-px bg-[var(--rule)] md:grid-cols-3">
          {TIERS.map((tier, i) => (
            <li
              key={tier.id}
              className={`bg-[var(--card)] p-7 md:p-9 ${tier.featured ? "relative" : ""}`}
              data-reveal="auto"
              style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}
            >
              {tier.featured && (
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-[var(--accent)]" />
              )}

              <div className="flex items-baseline gap-4">
                <span className="t-mono text-[var(--accent)]">{tier.code}</span>
                {tier.featured && <span className="stamp t-mono-sm text-[var(--accent)]">Il più utile</span>}
              </div>

              <h3 className="t-display t-medium mt-4 text-[var(--fg)]">{tier.name}</h3>
              <p className="t-body t-dim mt-4 text-sm">{tier.meaning}</p>

              <p className="t-mono mt-8 text-[var(--fg-dim)]">Cosa dai</p>
              <ul className="mt-3">
                {tier.gives.map((item) => (
                  <li key={item} className="field text-sm text-[var(--fg)]">
                    {item}
                  </li>
                ))}
              </ul>

              <p className="t-mono mt-7 text-[var(--accent)]">Cosa ottieni</p>
              <ul className="mt-3">
                {tier.gets.map((item) => (
                  <li key={item} className="field text-sm text-[var(--fg)]">
                    {item}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        </div>
      </section>

      {/* ---- The wall ------------------------------------------------------- */}
      <section aria-labelledby="wall-title" className="shell border-t border-[var(--rule)] py-16 md:py-24">
        {PALADINI.length > 0 ? (
          <>
            <SectionHead eyebrow="Loro" title="I Paladini." id="wall-title" motion="zoom" />
            <ul className="grid gap-px bg-[var(--rule)] sm:grid-cols-2 lg:grid-cols-3">
              {PALADINI.map((paladino) => (
                <li key={paladino.name} className="bg-[var(--card)] p-7">
                  <p className="t-display text-2xl text-[var(--fg)]">{paladino.name}</p>
                  <p className="t-body t-dim mt-2 text-sm">{paladino.what}</p>
                </li>
              ))}
            </ul>
          </>
        ) : (
          // An empty wall is honest. A wall of invented logos would not be.
          <div className="border-y border-[var(--rule)] py-16 text-center md:py-24">
            <h2 id="wall-title" className="t-display t-large mx-auto max-w-[16ch] text-[var(--fg)]">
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
