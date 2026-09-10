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
  motion = "mask",
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  aside?: ReactNode;
  id?: string;
  /** How the title lands. Vary it between neighbouring sections. */
  motion?: "mask" | "wipe" | "zoom" | "tilt" | "tilt-right" | "left" | "right";
}) {
  // The rule under the eyebrow draws toward the side the title comes from.
  const ruleFrom = motion === "right" || motion === "tilt-right" ? "origin-right" : "origin-left";
  return (
    <header id={id} className="mb-12 md:mb-20">
      <div className="flex items-center gap-4" data-reveal="fade">
        <span className="t-mono text-[var(--accent)]">{eyebrow}</span>
        <span
          className={`h-px flex-1 bg-[var(--rule)] transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${ruleFrom} scale-x-0 [[data-inview="true"]_&]:scale-x-100`}
        />
        {aside}
      </div>
      <h2 className="t-display t-large mt-6 max-w-[18ch] text-[var(--fg)]" data-reveal={motion}>
        {title}
      </h2>
      {intro && (
        <p
          className="t-body t-lead t-dim mt-6"
          data-reveal="auto"
          style={{ ["--reveal-delay" as string]: "140ms" }}
        >
          {intro}
        </p>
      )}
    </header>
  );
}
