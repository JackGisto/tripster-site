"use client";

import { useRef } from "react";
import { BUILD, type BuildPhase } from "@/content/build";
import { useHorizontalTrack, useMediaQuery } from "@/lib/motion";
import { Rail } from "@/components/ui/Rail";
import { SplitText } from "@/components/ui/SplitText";

/**
 * FROM FIRE TRUCK TO HOME.
 *
 * The build is the one part of this story that genuinely runs left to right,
 * so it is the one section that moves that way. On a wide screen the section
 * pins and the wheel drives the track sideways; on a phone the same panels
 * are a rail you swipe, because taking a thumb's vertical scroll away to
 * move something horizontally is a fight nobody wins.
 */

const STATUS: Record<BuildPhase["status"], { label: string; className: string }> = {
  done: { label: "Fatto", className: "text-[var(--fg-dim)] border-[var(--rule-strong)]" },
  now: { label: "In corso", className: "text-[var(--accent)] border-[var(--accent)]" },
  next: { label: "Prossimo", className: "text-[var(--fg-dim)] border-[var(--rule)]" },
};

function Panel({ phase }: { phase: BuildPhase }) {
  const status = STATUS[phase.status];

  return (
    // `--line` fixes the height of the timeline rail in absolute terms, so
    // every panel hangs its content off the same line whatever its length.
    <article className="relative flex h-full w-[84vw] flex-col border-l border-[var(--rule)] px-6 pb-20 pt-[calc(var(--line)+2.5rem)] [--line:4.5rem] sm:w-[62vw] lg:w-[38vw] lg:px-12 lg:[--line:24vh]">
      {/* The rail itself: one continuous line with a node at every phase. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-[var(--line)] h-px bg-[var(--rule)]" />
      <div
        aria-hidden="true"
        className={`absolute left-0 top-[var(--line)] h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border ${
          phase.status === "next" ? "border-[var(--rule-strong)] bg-[var(--surface)]" : "border-[var(--accent)] bg-[var(--accent)]"
        }`}
      />
      {phase.status === "now" && (
        <span
          aria-hidden="true"
          className="wm-ping absolute left-0 top-[var(--line)] h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--accent)]"
        />
      )}

      {/* The phase number, set enormous and almost invisible: it fills the
          lower half of the panel without asking to be read. */}
      <span
        aria-hidden="true"
        className="t-display pointer-events-none absolute bottom-2 right-4 text-[9rem] leading-[0.7] text-[var(--fg)]/[0.045] lg:right-10 lg:text-[13rem]"
      >
        {phase.code}
      </span>

      <div className="relative">
        <div className="flex items-baseline gap-4">
          <span className="t-mono text-[var(--accent)]">{phase.code}</span>
          <span className="t-mono text-[var(--fg-dim)]">{phase.when}</span>
          <span className={`stamp t-mono-sm ml-auto ${status.className}`}>{status.label}</span>
        </div>

        <h3 className="t-display t-medium mt-5 text-[var(--fg)]">{phase.title}</h3>
        <p className="t-body t-dim mt-4 text-sm">{phase.body}</p>

        <dl className="mt-7">
          <div className="field">
            <dt className="t-mono-sm shrink-0 text-rust">Problema</dt>
            <dd className="max-w-[30ch] text-right text-sm text-[var(--fg-dim)]">{phase.problem}</dd>
          </div>
          <div className="field">
            <dt className="t-mono-sm shrink-0 text-[var(--accent)]">Soluzione</dt>
            <dd className="max-w-[30ch] text-right text-sm text-[var(--fg-dim)]">{phase.solution}</dd>
          </div>
        </dl>

        {phase.progress > 0 && phase.progress < 100 && (
          <div className="mt-6 flex items-center gap-3">
            <span className="relative h-px flex-1 bg-[var(--rule)]">
              <span
                className="absolute inset-y-0 left-0 bg-[var(--accent)]"
                style={{ width: `${phase.progress}%` }}
              />
            </span>
            <span className="t-mono-sm text-[var(--accent)]">{phase.progress}%</span>
          </div>
        )}
      </div>

    </article>
  );
}

export function BuildTrack() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  // Pinning needs room and a pointer that can hold still. Anything else gets
  // the rail, which is the better interaction there anyway.
  const pinned = useMediaQuery("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
  useHorizontalTrack(section, track, pinned);

  const panels = BUILD.map((phase) => <Panel key={phase.id} phase={phase} />);

  const title = (
    <>
      <p className="t-mono text-[var(--accent)]">La costruzione</p>
      <h2 className="t-display t-large mt-6 max-w-[12ch] text-[var(--fg)]">
        <SplitText as="span" stagger={80}>
          Da camion dei pompieri a casa.
        </SplitText>
      </h2>
      <p className="t-body t-dim mt-6 max-w-[38ch] text-sm">
        Sette fasi, quattrocento giorni e una quantità di errori che nessuno mostra sui social.
        Ogni fase ha un problema e una soluzione, perché una fase senza problemi vuol dire che
        non l&apos;abbiamo ancora affrontata.
      </p>
    </>
  );

  if (!pinned) {
    return (
      <section aria-labelledby="build-title" className="on-light border-y border-[var(--rule)] py-24">
        <div className="shell">
          <header id="build-title" className="mb-12">
            {title}
          </header>
          <Rail label="Fasi della costruzione">
            {panels}
          </Rail>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={section}
      aria-labelledby="build-title"
      className="on-light relative border-y border-[var(--rule)] [--p:0] [--travel:0]"
    >
      <div className="sticky top-0 flex h-svh items-stretch overflow-hidden">
        <div
          ref={track}
          className="flex items-stretch pr-[12vw] will-change-transform [transform:translate3d(calc(var(--p)*var(--travel)*-1px),0,0)]"
        >
          {/* The section title travels with everything else. */}
          <div className="flex w-[46vw] shrink-0 flex-col justify-center px-[var(--gutter)]">
            <div id="build-title">{title}</div>
            <p className="t-mono-sm mt-10 flex items-center gap-3 text-[var(--fg-dim)]">
              <span aria-hidden="true">→</span> Continua a scorrere
            </p>
          </div>

          {panels.map((panel, i) => (
            <div key={i} className="shrink-0">
              {panel}
            </div>
          ))}

          <div className="flex w-[30vw] shrink-0 items-center border-l border-[var(--rule)] px-12">
            <p className="t-display t-medium max-w-[10ch] text-[var(--fg-dim)]">
              E poi la strada.
            </p>
          </div>
        </div>

        {/* How far along the track you are, in the axis you are travelling. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[var(--rule)]"
        >
          <span className="absolute inset-y-0 left-0 bg-[var(--accent)] [width:calc(var(--p)*100%)]" />
        </div>
      </div>
    </section>
  );
}
