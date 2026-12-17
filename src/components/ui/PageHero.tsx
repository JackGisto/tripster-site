import type { ReactNode } from "react";
import { SplitText } from "@/components/ui/SplitText";

/**
 * The opening of every interior page.
 *
 * Shorter than the homepage hero — these pages are arrived at, not landed
 * on — but the same grammar: a chapter marker, a rule, one large line, and
 * a technical read-out along the bottom.
 */
export function PageHero({
  eyebrow,
  title,
  intro,
  readout,
  children,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  /** Monospace facts along the bottom rule. */
  readout?: { label: string; value: string }[];
  /** Optional artwork behind the type. */
  children?: ReactNode;
}) {
  return (
    <header
      // Artwork behind the type is photographic and dark, so the hero takes the
      // dark ground with it; a hero of type alone sits on the paper.
      data-hero={children ? "dark" : undefined}
      className={`relative overflow-hidden border-b border-[var(--rule)] pb-12 pt-32 md:pb-16 md:pt-44 ${children ? "on-dark" : ""}`}
    >
      {children && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {children}
        </div>
      )}

      <div className="shell relative">
        <div className="flex items-center gap-4" data-reveal="fade">
          <span className="t-mono text-[var(--accent)]">{eyebrow}</span>
          <span className="h-px flex-1 bg-[var(--rule)]" />
        </div>

        <h1 className="t-display t-huge mt-6 max-w-[16ch] text-[var(--fg)]">
          <SplitText as="span" stagger={80}>
            {title}
          </SplitText>
        </h1>

        {intro && (
          <p
            className="t-body t-lead t-dim mt-7"
            data-reveal="up"
            style={{ ["--reveal-delay" as string]: "200ms" }}
          >
            {intro}
          </p>
        )}

        {readout && readout.length > 0 && (
          <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-4 border-t border-[var(--rule)] pt-5" data-reveal="up">
            {readout.map((item) => (
              <div key={item.label}>
                <dt className="t-mono-sm text-[var(--fg-dim)]">{item.label}</dt>
                <dd className="t-mono text-[var(--fg)]">{item.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </header>
  );
}
