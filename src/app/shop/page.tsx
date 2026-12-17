import { pageMeta } from "@/lib/seo";
import { PRODUCTS, SHOP_NOTE } from "@/content/shop";
import { PageHero } from "@/components/ui/PageHero";
import { Still } from "@/components/ui/Still";
import { SOCIALS } from "@/content/site";

export const metadata = pageMeta({
  title: "Shop",
  description:
    "Il merchandising di TRIPSTER. Non ancora in vendita: qui trovi cosa stiamo disegnando e a cosa servirà ogni oggetto.",
  path: "/shop/",
});

const EMAIL = SOCIALS.find((s) => s.key === "email")!;

export default function ShopPage() {
  return (
    <>
      <PageHero
        eyebrow="07 — Shop"
        title="Quattro oggetti, nessuno ancora in vendita."
        intro={SHOP_NOTE}
        readout={[
          { label: "Oggetti", value: String(PRODUCTS.length) },
          { label: "Stato", value: "In disegno" },
          { label: "Spedizioni", value: "Non attive" },
        ]}
      />

      <section className="on-light py-16 md:py-24">
        <div className="shell">
        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCTS.map((product, i) => (
            <li
              key={product.id}
              data-reveal="auto"
              style={{ ["--reveal-delay" as string]: `${i * 80}ms` }}
            >
              <div className="relative aspect-square overflow-hidden bg-[var(--card)]">
                <Still
                  seed={product.seed}
                  mood={i % 2 === 0 ? "steel" : "dust"}
                  alt={`Anteprima grafica: ${product.name}`}
                  marks
                  code={product.code}
                  className="h-full w-full"
                />
                <span className="stamp t-mono-sm absolute right-3 top-3 bg-ink/70 backdrop-blur-sm">
                  {product.status === "coming" ? "Presto" : "Disponibile"}
                </span>
              </div>
              <h2 className="t-display mt-4 text-2xl text-[var(--fg)]">{product.name}</h2>
              <p className="t-body t-dim mt-2 text-sm">{product.line}</p>
              {product.buyUrl ? (
                <a href={product.buyUrl} className="cta mt-5" data-cue="Compra">
                  {product.price ?? "Acquista"}
                </a>
              ) : (
                <p className="t-mono mt-5 text-[var(--fg-dim)]">Non ancora in vendita</p>
              )}
            </li>
          ))}
        </ul>

        <div className="mt-20 border-t border-[var(--rule)] pt-10">
          <p className="t-display t-medium max-w-[20ch] text-[var(--fg)]">
            Quando apriremo, scriveremo a cosa serve ogni euro.
          </p>
          <a href={EMAIL.href} className="cta mt-6" data-cue="Scrivi">
            Avvisami
            <span aria-hidden="true">→</span>
          </a>
        </div>
        </div>
      </section>
    </>
  );
}
