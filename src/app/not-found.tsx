import Link from "next/link";
import { Still } from "@/components/ui/Still";
import { SplitText } from "@/components/ui/SplitText";

export const metadata = {
  title: "Strada chiusa",
  robots: { index: false, follow: true },
};

/**
 * Even the 404 is in the voice of the project: a wrong turn is a normal part
 * of overland travel, not an error message.
 */
export default function NotFound() {
  return (
    <section data-hero="dark" className="on-dark relative flex min-h-svh items-center overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0">
        <Still seed={4040} mood="night" alt="" className="h-full w-full opacity-55" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-ink/40" />
      </div>

      <div className="shell relative">
        <p className="t-mono text-[var(--accent)]">Errore 404</p>
        <h1 className="t-display t-huge mt-6 max-w-[14ch] text-[var(--fg)]">
          <SplitText as="span" stagger={80}>
            Questa strada non esiste.
          </SplitText>
        </h1>
        <p className="t-body t-lead t-dim mt-7 max-w-[44ch]">
          Succede. Si torna indietro fino all&apos;ultimo bivio giusto e si riparte da lì.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/" className="cta" data-cue="Torna">
            Torna al km 0
          </Link>
          <Link href="/journey/" className="cta cta--ghost" data-cue="Mappa">
            Apri la mappa
          </Link>
        </div>
      </div>
    </section>
  );
}
