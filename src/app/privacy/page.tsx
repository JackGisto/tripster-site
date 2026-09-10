import { pageMeta } from "@/lib/seo";
import { SITE, SOCIALS } from "@/content/site";
import { PageHero } from "@/components/ui/PageHero";

export const metadata = pageMeta({
  title: "Privacy",
  description:
    "Cosa raccoglie questo sito, cosa non raccoglie e perché. In italiano leggibile, non in legalese.",
  path: "/privacy/",
});

const EMAIL = SOCIALS.find((s) => s.key === "email")!;

/**
 * Written to describe what the site actually does today. If analytics, a
 * newsletter provider or a checkout are ever wired up, this page changes on
 * the same commit — not later.
 */
const SECTIONS = [
  {
    title: "Cosa non facciamo",
    body: [
      "Questo sito non usa cookie di profilazione, non ha pixel pubblicitari e non condivide dati con reti di advertising.",
      "Le mappe sono disegnate da noi a partire da dati pubblici: non c'è nessun servizio di mappe esterno che veda la tua visita.",
    ],
  },
  {
    title: "I video",
    body: [
      "I video di YouTube non vengono caricati finché non premi play. Fino a quel momento vedi un fotogramma disegnato da noi e YouTube non sa che sei qui.",
      "Quando premi play, la riproduzione avviene tramite youtube-nocookie.com e da lì in poi valgono le condizioni di Google.",
    ],
  },
  {
    title: "L'email",
    body: [
      "Se ci scrivi per entrare tra i Tripsters, il messaggio parte dal tuo programma di posta e arriva al nostro indirizzo. Non c'è nessun servizio in mezzo che memorizzi il tuo indirizzo.",
      "Usiamo il tuo indirizzo solo per mandarti il diario. Per cancellarti basta rispondere a qualsiasi messaggio.",
    ],
  },
  {
    title: "Statistiche",
    body: [
      "Al momento non è attivo nessun sistema di statistiche. Se ne attiveremo uno, sceglieremo uno strumento che non usa cookie e non traccia le persone tra siti diversi, e lo scriveremo qui prima di accenderlo.",
    ],
  },
  {
    title: "I tuoi diritti",
    body: [
      "Puoi chiederci in qualsiasi momento quali dati abbiamo su di te, correggerli o farli cancellare. Scrivi e ce ne occupiamo noi due, perché non c'è nessun altro.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Privacy"
        title="Quello che questo sito sa di te."
        intro="Poco, e ve lo diciamo in italiano. Se una riga di questa pagina smette di essere vera, la cambiamo nello stesso momento in cui cambiamo il sito."
      />

      <section className="on-light py-16 md:py-24">
        <div className="shell grid gap-10 md:grid-cols-12">
          <div className="md:col-span-8 md:col-start-2">
            {SECTIONS.map((section, i) => (
              <div
                key={section.title}
                className="border-t border-[var(--rule)] py-8"
                data-reveal="auto"
                style={{ ["--reveal-delay" as string]: `${i * 60}ms` }}
              >
                <h2 className="t-display t-medium text-[var(--fg)]">{section.title}</h2>
                {section.body.map((paragraph, j) => (
                  <p key={j} className="t-body t-dim mt-4 text-sm">
                    {paragraph}
                  </p>
                ))}
              </div>
            ))}

            <p className="t-mono mt-10 text-[var(--fg-dim)]">
              Titolare: {SITE.name} · <a href={EMAIL.href} className="link text-[var(--accent)]">{EMAIL.handle}</a>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
