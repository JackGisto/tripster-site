"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { NAV, SOCIALS, SITE } from "@/content/site";
import { useFrame } from "@/lib/motion";
import { Wordmark } from "@/components/ui/Wordmark";
import { Still } from "@/components/ui/Still";
import type { Mood } from "@/lib/art";

/** Each destination gets its own frame in the menu preview. */
const PREVIEW: Record<string, { seed: number; mood: Mood }> = {
  "/journey/": { seed: 2201, mood: "dusk" },
  "/truck/": { seed: 3302, mood: "steel" },
  "/stories/": { seed: 4403, mood: "dust" },
  "/videos/": { seed: 5504, mood: "night" },
  "/about/": { seed: 6605, mood: "dusk" },
  "/paladini/": { seed: 7706, mood: "dust" },
  "/shop/": { seed: 8807, mood: "steel" },
};

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const bar = useRef<HTMLElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  // On the homepage the truck gets the first screen to itself. The bar only
  // materialises once the reader has committed to scrolling.
  const isHome = pathname === "/";

  useFrame(
    useCallback(
      (y, vh) => {
        const el = bar.current;
        if (el) {
          const threshold = isHome ? vh * 0.75 : 40;
          const next = y > threshold ? "solid" : "clear";
          if (el.dataset.state !== next) el.dataset.state = next;
        }
        const p = progress.current;
        if (p) {
          const max = document.documentElement.scrollHeight - vh;
          p.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
        }
      },
      [isHome],
    ),
  );

  // Close on route change.
  useEffect(() => setOpen(false), [pathname]);

  // Focus management and scroll lock for the overlay.
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    document.documentElement.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("a")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
        return;
      }
      if (e.key !== "Tab") return;
      const focusables = panel.current?.querySelectorAll<HTMLElement>("a, button");
      if (!focusables?.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      previous?.focus?.();
    };
  }, [open]);

  const preview = PREVIEW[hover ?? ""] ?? PREVIEW["/journey/"];

  return (
    <>
      <header
        ref={bar}
        data-state="clear"
        className="site-header group fixed inset-x-0 top-0 z-[100] transition-[background-color,backdrop-filter,border-color] duration-500 data-[state=solid]:border-b data-[state=solid]:border-[var(--rule)] data-[state=solid]:bg-[color-mix(in_srgb,var(--surface)_82%,transparent)] data-[state=solid]:backdrop-blur-md"
      >
        <div className="flex items-center justify-between gap-4 px-[var(--gutter)] py-4 md:py-5">
          <Link
            href="/"
            aria-label={`${SITE.name} — home`}
            className="relative z-10 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-data-[state=clear]:md:translate-y-0"
          >
            <Wordmark className="h-6 w-auto md:h-7" />
          </Link>

          {/* Desktop: the destinations sit inline once the bar is solid. */}
          <nav
            aria-label="Principale"
            aria-hidden={open || undefined}
            className={`hidden items-center gap-7 transition-opacity duration-300 lg:flex ${open ? "pointer-events-none opacity-0" : ""}`}
          >
            {NAV.slice(0, 5).map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className="t-mono opacity-0 transition-all duration-500 group-data-[state=solid]:opacity-100 hover:text-[var(--accent)] aria-[current=page]:text-[var(--accent)]"
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <button
            ref={trigger}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu-panel"
            className="relative z-10 flex items-center gap-3 py-1"
          >
            <span className="t-mono">{open ? "Chiudi" : "Menu"}</span>
            <span aria-hidden="true" className="flex h-3 w-6 flex-col justify-between">
              <span
                className={`h-px w-full bg-current transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${open ? "translate-y-[5.5px] rotate-45" : ""}`}
              />
              <span
                className={`h-px w-full bg-current transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${open ? "-translate-y-[5.5px] -rotate-45" : ""}`}
              />
            </span>
          </button>
        </div>

        <div
          ref={progress}
          aria-hidden="true"
          className="h-px origin-left scale-x-0 bg-[var(--accent)] opacity-0 transition-opacity duration-500 group-data-[state=solid]:opacity-100"
        />
      </header>

      {/* ---- Overlay ------------------------------------------------------ */}
      <div
        id="menu-panel"
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Navigazione"
        data-open={open}
        inert={!open ? true : undefined}
        className="on-dark fixed inset-0 z-[95] flex flex-col justify-end transition-[clip-path,opacity] duration-[700ms] ease-[cubic-bezier(0.76,0,0.24,1)] data-[open=false]:pointer-events-none data-[open=false]:opacity-0 data-[open=false]:[clip-path:inset(0_0_100%_0)] data-[open=true]:[clip-path:inset(0_0_0_0)]"
      >
        {/* Menu preview: the destination, before you arrive. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30 transition-opacity duration-700 md:opacity-40"
        >
          <Still
            key={hover ?? "default"}
            seed={preview.seed}
            mood={preview.mood}
            alt=""
            className="h-full w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/30" />
        </div>

        <div className="relative shell max-h-svh w-full overflow-y-auto pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-20 md:pt-24">
          <ul className="mb-8 border-t border-[var(--rule)]">
            {NAV.map((item, i) => {
              const active = pathname.startsWith(item.href);
              return (
                <li key={item.href} className="border-b border-[var(--rule)]">
                  <Link
                    href={item.href}
                    onPointerEnter={() => setHover(item.href)}
                    onFocus={() => setHover(item.href)}
                    aria-current={active ? "page" : undefined}
                    className="group/item flex items-baseline gap-4 py-2 md:gap-8 md:py-2.5"
                    style={{ transitionDelay: `${80 + i * 45}ms` }}
                  >
                    <span className="t-mono-sm w-6 shrink-0 text-[var(--fg-dim)] transition-colors group-hover/item:text-[var(--accent)]">
                      {item.index}
                    </span>
                    <span
                      className={`t-display t-medium flex-1 transition-[color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/item:translate-x-2 group-hover/item:text-[var(--accent)] ${active ? "text-[var(--accent)]" : ""}`}
                    >
                      {item.label}
                    </span>
                    <span className="t-mono hidden max-w-[18ch] text-right text-[var(--fg-dim)] md:block">
                      {item.hint}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="t-mono text-[var(--fg-dim)]">{SITE.tagline}</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {SOCIALS.filter((s) => s.key !== "email").map((s) => (
                <li key={s.key}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    data-cue="Follow"
                    className="t-mono link hover:text-[var(--accent)]"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
