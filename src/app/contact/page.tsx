import { pageMeta } from "@/lib/seo";
import { SOCIALS } from "@/content/site";
import { PageHero } from "@/components/ui/PageHero";
import { Doors } from "@/components/home/Doors";

export const metadata = pageMeta({
  title: "Contatti",
  description:
    "Scrivere a TRIPSTER: collaborazioni, aziende, inviti, e consigli su una strada che conosci meglio di noi.",
  path: "/contact/",
});

const EMAIL = SOCIALS.find((s) => s.key === "email")!;

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contatti"
        title="Scrivici. Rispondiamo davvero."
        intro="Non abbiamo un ufficio stampa e non abbiamo un modulo con dodici campi obbligatori. C'è un indirizzo email e due persone che lo leggono."
        readout={[
          { label: "Email", value: EMAIL.handle },
          { label: "Risposta", value: "Entro qualche giorno" },
          { label: "Lingua", value: "IT · EN" },
        ]}
      />

      <section className="on-light py-16 md:py-24">
        <div className="shell grid gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="t-display t-large text-[var(--fg)]" data-reveal="mask">
              Tre cose per cui vale la pena scrivere.
            </p>
            <ul className="mt-10">
              {[
                {
                  title: "Sai qualcosa che noi non sappiamo",
                  body: "Un valico, un meccanico, un posto dove dormire, un errore da non fare. È il tipo di messaggio che ci cambia il viaggio.",
                },
                {
                  title: "La tua azienda costruisce qualcosa che useremmo",
                  body: "Non cerchiamo banner. Cerchiamo pezzi da mettere alla prova per anni davanti a una telecamera, difetti inclusi.",
                },
                {
                  title: "Vuoi raccontare una storia con noi",
                  body: "Documentari, collaborazioni editoriali, progetti di volontariato lungo il percorso.",
                },
              ].map((item, i) => (
                <li
                  key={item.title}
                  className="border-t border-[var(--rule)] py-6"
                  data-reveal="auto"
                  style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}
                >
                  <h2 className="t-display text-2xl text-[var(--fg)]">{item.title}</h2>
                  <p className="t-body t-dim mt-3 text-sm">{item.body}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-5 md:col-start-8">
            <div className="border border-[var(--rule)] p-8">
              <p className="t-mono text-[var(--fg-dim)]">Indirizzo</p>
              <a
                href={EMAIL.href}
                data-cue="Scrivi"
                className="t-display t-medium mt-3 block break-words text-[var(--fg)] transition-colors hover:text-[var(--accent)]"
              >
                {EMAIL.handle}
              </a>
              <p className="t-body t-dim mt-6 text-sm">
                Scrivi in italiano o in inglese. Se ci mandi un posto sulla mappa, mettilo con
                le coordinate: le leggiamo prima del resto.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="doors-title" className="shell border-t border-[var(--rule)] py-16 md:py-24">
        <h2 id="doors-title" className="t-display t-large mb-10 text-[var(--fg)]">
          Oppure passa da una di queste.
        </h2>
        <Doors />
      </section>
    </>
  );
}
