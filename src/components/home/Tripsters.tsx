"use client";

import { useState } from "react";
import { SplitText } from "@/components/ui/SplitText";
import { HUD } from "@/content/site";
import { Counter } from "@/components/ui/Counter";
import { track } from "@/lib/analytics";

/**
 * TRIPSTERS — the community.
 *
 * The site's only form. It currently hands the address to a mail client,
 * which means there is no list, no third-party script and nothing stored
 * anywhere until we have somewhere honest to store it. Point `ACTION` at a
 * provider endpoint and switch the handler to a POST when that day comes.
 */
const ACTION = "mailto:ciao@tripster.life";

export function Tripsters() {
  const [email, setEmail] = useState("");

  return (
    <section
      id="tripsters"
      aria-labelledby="tripsters-title"
      className="on-light relative overflow-hidden border-y border-[var(--rule)] py-24 md:py-40"
    >
      {/* A quiet contour ridge behind the invitation. */}
      <svg
        viewBox="0 0 1600 300"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
      >
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path
            key={i}
            d={`M0 ${104 + i * 34} q200 ${-24 - i * 7} 400 0 t400 0 t400 0 t400 0`}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1"
          />
        ))}
      </svg>

      <div className="shell relative">
        <p className="t-mono text-[var(--accent)]" data-reveal="fade">
          La community
        </p>

        <h2 id="tripsters-title" className="t-display t-huge mt-6 max-w-[14ch] text-[var(--fg)]">
          <SplitText as="span" stagger={70}>
            Non serve essere sul camion per essere parte del viaggio.
          </SplitText>
        </h2>

        <div className="mt-14 grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="t-body t-lead t-dim">
              Si chiamano Tripsters. Sono le persone che leggono il diario prima che diventi un
              episodio, che ci dicono quale strada evitare, che ci ospitano per una notte, che
              guardano tutto da lontano e ogni tanto scrivono.
            </p>
            <p className="t-body t-dim mt-5 text-sm">
              Non è una newsletter di marketing. È una lettera lunga, ogni volta che succede
              qualcosa che vale la pena raccontare per intero.
            </p>
          </div>

          <div className="md:col-span-6 md:col-start-7">
            <form
              action={ACTION}
              method="post"
              encType="text/plain"
              onSubmit={() => track({ name: "enter_journey", from: "tripsters" })}
              className="border-t border-[var(--rule)]"
            >
              <div className="flex flex-wrap items-center gap-4 py-5">
                <label htmlFor="tripster-email" className="t-mono shrink-0 text-[var(--fg-dim)]">
                  La tua email
                </label>
                <input
                  id="tripster-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="tu@esempio.it"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-w-0 flex-1 border-b border-[var(--rule-strong)] bg-transparent pb-2 text-lg text-[var(--fg)] outline-none transition-colors placeholder:text-[var(--fg-dim)] focus:border-[var(--accent)]"
                />
                <button type="submit" className="cta" data-cue="Entra">
                  Entra nel viaggio
                </button>
              </div>
              <p className="t-mono-sm pb-5 text-[var(--fg-dim)]">
                Nessun tracciamento. Nessuna cessione a terzi. Ci si cancella con una riga.
              </p>
            </form>

            <dl className="mt-10 grid grid-cols-3 gap-6">
              <div>
                <dt className="t-mono-sm text-[var(--fg-dim)]">Giorni in officina</dt>
                <dd className="t-display text-4xl text-[var(--fg)] md:text-5xl">
                  <Counter to={HUD.buildDays} />
                </dd>
              </div>
              <div>
                <dt className="t-mono-sm text-[var(--fg-dim)]">Paesi previsti</dt>
                <dd className="t-display text-4xl text-[var(--fg)] md:text-5xl">
                  <Counter to={HUD.plannedCountries} />
                </dd>
              </div>
              <div>
                <dt className="t-mono-sm text-[var(--fg-dim)]">Km percorsi</dt>
                <dd className="t-display text-4xl text-[var(--accent)] md:text-5xl">
                  <Counter to={0} />
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
