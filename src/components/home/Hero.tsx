"use client";

import Link from "next/link";
import { useRef } from "react";
import { HUD, SITE } from "@/content/site";
import { useScrollVar } from "@/lib/motion";
import { TruckArt } from "@/components/truck/TruckArt";
import { SplitText } from "@/components/ui/SplitText";
import { Magnetic } from "@/components/ui/Magnetic";
import { Wordmark } from "@/components/ui/Wordmark";
import { track } from "@/lib/analytics";

/**
 * The opening shot.
 *
 * Six layers on separate depths. Scroll writes a single `--p` value onto the
 * section and CSS moves every layer from it, so the whole scene animates on
 * the compositor with no per-layer listeners and no React renders.
 *
 * No navigation competes with this frame: the header stays transparent until
 * the reader has scrolled past it.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  useScrollVar(ref, { mode: "through" });

  return (
    <section
      ref={ref}
      className="relative h-[190svh] [--p:0]"
      aria-label="Apertura"
    >
      <div className="sticky top-0 h-svh overflow-hidden bg-ink vignette">
        {/* --- Sky ------------------------------------------------------- */}
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_82%,#3a2a17_0%,#1c1e1e_46%,#0c0e0f_100%)]" />

        {/* --- Far ridge --------------------------------------------------- */}
        <svg
          viewBox="0 0 1600 400"
          preserveAspectRatio="xMidYMax slice"
          aria-hidden="true"
          className="absolute inset-x-0 bottom-[26%] h-[36%] w-full opacity-40 [transform:translate3d(0,calc(var(--p)*-3rem),0)]"
        >
          <path
            d="M0 400V236l118-52 96 38 132-86 142 64 108-34 156 76 122-58 148 44 130-70 148 62 100-30v310z"
            fill="#232b2e"
          />
        </svg>

        {/* --- Mid ridge --------------------------------------------------- */}
        <svg
          viewBox="0 0 1600 340"
          preserveAspectRatio="xMidYMax slice"
          aria-hidden="true"
          className="absolute inset-x-0 bottom-[18%] h-[30%] w-full opacity-70 [transform:translate3d(0,calc(var(--p)*-1.2rem),0)]"
        >
          <path
            d="M0 340V214l142 40 118-64 164 52 126-30 152 60 138-72 160 56 140-38 160 46v76z"
            fill="#191e20"
          />
        </svg>

        {/* --- The truck --------------------------------------------------- */}
        <div className="absolute inset-x-0 bottom-[9%] flex justify-center pr-0 lg:justify-end lg:pr-[1%] [transform:translate3d(0,calc(var(--p)*6rem),0)_scale(calc(1+var(--p)*0.12))]">
          <TruckArt
            decorative
            active={null}
            className="w-[176%] max-w-none opacity-70 sm:w-[128%] lg:w-[72%]"
          />
        </div>

        {/* --- Foreground road --------------------------------------------- */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[16%] bg-[linear-gradient(to_top,#0c0e0f_38%,transparent)] [transform:translate3d(0,calc(var(--p)*-2rem),0)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-[7%] h-px bg-[repeating-linear-gradient(to_right,#454c50_0_28px,transparent_28px_74px)] opacity-50 [transform:translate3d(calc(var(--p)*-14rem),0,0)]"
        />

        {/* --- Type -------------------------------------------------------- */}
        <div className="shell absolute inset-x-0 top-[15%] [transform:translate3d(0,calc(var(--p)*-5rem),0)] [opacity:calc(1-var(--p)*1.9)]">
          <p className="t-mono mb-5 text-signal" data-reveal="fade">
            {SITE.name} — Capitolo 00
          </p>

          <h1 className="t-display t-mega max-w-[15ch] text-ash">
            <SplitText as="span" stagger={90} delay={120}>
              La parte importante
            </SplitText>{" "}
            <span className="text-signal">
              <SplitText as="span" stagger={90} delay={480}>
                non è ancora cominciata.
              </SplitText>
            </span>
          </h1>

          {/* The lead sits under the call to action, clear of the truck: the
              vehicle owns the right of the frame, the words own the left. */}
          <div className="mt-8 max-w-[38ch]">
            <Magnetic>
              <Link
                href="/journey/"
                className="cta"
                data-cue="Entra"
                onClick={() => track({ name: "enter_journey", from: "hero" })}
              >
                Entra nel viaggio
                <span aria-hidden="true">→</span>
              </Link>
            </Magnetic>
            <p className="t-body t-dim mt-6 text-sm">
              Un MAN 12.232 del 1995, ex mezzo dei vigili del fuoco. Due persone che hanno
              smesso di rimandare. Un viaggio che deve ancora partire.
            </p>
          </div>
        </div>

        {/* --- Head-up display ---------------------------------------------- */}
        <div className="shell pointer-events-none absolute inset-x-0 bottom-20 flex items-end justify-between gap-6 [opacity:calc(1-var(--p)*2.4)]">
          <dl className="hidden gap-8 sm:flex">
            <div>
              <dt className="t-mono-sm text-smoke">Mezzo</dt>
              <dd className="t-mono text-ash">{HUD.truck}</dd>
            </div>
            <div>
              <dt className="t-mono-sm text-smoke">Anno</dt>
              <dd className="t-mono text-ash">{HUD.year}</dd>
            </div>
            <div>
              <dt className="t-mono-sm text-smoke">Posizione</dt>
              <dd className="t-mono text-signal">
                {HUD.origin.lat.toFixed(4)}° N · {HUD.origin.lon.toFixed(4)}° E
              </dd>
            </div>
          </dl>

          <div className="ml-auto flex items-center gap-3">
            <span className="t-mono-sm text-smoke">Scorri</span>
            <span
              aria-hidden="true"
              className="relative block h-10 w-px overflow-hidden bg-ash/20"
            >
              <span className="absolute inset-x-0 top-0 h-4 animate-[scrollhint_1.9s_cubic-bezier(0.76,0,0.24,1)_infinite] bg-signal" />
            </span>
          </div>
        </div>

        {/* The name, set once, very large, half-buried in the dark. */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 overflow-hidden [opacity:calc(1-var(--p)*2)]">
          <Wordmark className="w-[104%] max-w-none -translate-x-[2%] translate-y-[26%] text-ash/[0.05]" />
        </div>
      </div>
    </section>
  );
}
