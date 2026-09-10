import Link from "next/link";
import { NAV, SITE, SOCIALS } from "@/content/site";
import { Wordmark } from "@/components/ui/Wordmark";
import { SplitText } from "@/components/ui/SplitText";

/**
 * The footer closes the story rather than listing the site. The last thing
 * anyone reads here is a sentence, not a sitemap.
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-[var(--rule)] bg-void pt-20 md:pt-32">
      <div className="shell">
        <SplitText as="p" className="t-display t-huge text-[var(--fg)]" stagger={80}>
          La strada non finisce qui.
        </SplitText>

        <div className="mt-16 grid gap-12 md:mt-24 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="t-mono text-[var(--fg-dim)]">Le porte</p>
            <ul className="mt-4">
              {SOCIALS.map((s) => (
                <li key={s.key} className="border-t border-[var(--rule)]">
                  <a
                    href={s.href}
                    target={s.key === "email" ? undefined : "_blank"}
                    rel={s.key === "email" ? undefined : "noreferrer noopener"}
                    data-cue={s.key === "email" ? "Scrivi" : "Follow"}
                    className="group flex items-baseline justify-between gap-4 py-3.5"
                  >
                    <span className="t-display text-2xl transition-colors duration-300 group-hover:text-[var(--accent)] md:text-3xl">
                      {s.label}
                    </span>
                    <span className="t-mono-sm text-[var(--fg-dim)] transition-colors duration-300 group-hover:text-[var(--fg)]">
                      {s.role}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 md:col-start-8">
            <p className="t-mono text-[var(--fg-dim)]">Il sito</p>
            <ul className="mt-4 space-y-2.5">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link t-mono hover:text-[var(--accent)]">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/contact/" className="link t-mono hover:text-[var(--accent)]">
                  Contatti
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="t-mono text-[var(--fg-dim)]">Coordinate</p>
            <dl className="mt-4 space-y-2.5">
              <div>
                <dt className="sr-only">Mezzo</dt>
                <dd className="t-mono">MAN 12.232</dd>
              </div>
              <div>
                <dt className="sr-only">Anno</dt>
                <dd className="t-mono">1995</dd>
              </div>
              <div>
                <dt className="sr-only">Stato</dt>
                <dd className="t-mono text-[var(--accent)]">In costruzione</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* The wordmark bleeds off both edges: the story runs past the frame. */}
      <div className="mt-20 overflow-hidden md:mt-28" aria-hidden="true">
        <Wordmark className="w-[112%] max-w-none -translate-x-[6%] opacity-[0.07]" />
      </div>

      <div className="shell flex flex-wrap items-center justify-between gap-4 border-t border-[var(--rule)] py-6">
        <p className="t-mono-sm text-[var(--fg-dim)]">
          © {year} {SITE.name}
        </p>
        <p className="t-mono-sm text-[var(--fg-dim)]">
          <Link href="/privacy/" className="link">
            Privacy
          </Link>
        </p>
        <p className="t-mono-sm text-[var(--fg-dim)]">{SITE.tagline}</p>
      </div>
    </footer>
  );
}
