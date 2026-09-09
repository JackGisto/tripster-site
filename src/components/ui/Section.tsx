import type { ReactNode } from "react";

/**
 * The recurring section header: a chapter marker, a rule that draws itself,
 * and the title. Used everywhere so the whole site keeps one rhythm.
 */
export function SectionHead({
  eyebrow,
  title,
  intro,
  aside,
  id,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  aside?: ReactNode;
  id?: string;
}) {
  return (
    <header id={id} className="mb-12 md:mb-20">
      <div className="flex items-center gap-4" data-reveal="fade">
        <span className="t-mono text-signal">{eyebrow}</span>
        <span className="h-px flex-1 bg-ash/15" />
        {aside}
      </div>
      <h2 className="t-display t-large mt-6 max-w-[18ch] text-ash" data-reveal="mask">
        {title}
      </h2>
      {intro && (
        <p
          className="t-body t-lead t-dim mt-6"
          data-reveal="up"
          style={{ ["--reveal-delay" as string]: "140ms" }}
        >
          {intro}
        </p>
      )}
    </header>
  );
}
