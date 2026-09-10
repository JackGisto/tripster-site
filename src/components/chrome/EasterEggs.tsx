"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";

const SECRET = "tripster";

/**
 * Two things that are not on any map.
 *
 * 1. Type the name. Chapter 00 — the one that was never filmed — surfaces.
 * 2. Stop moving for a while. The truck notices.
 *
 * Both are additive: nothing is hidden behind them, they cost one keydown
 * listener and one timer, and they clear themselves.
 */
export function EasterEggs() {
  const [chapterZero, setChapterZero] = useState(false);
  const [idle, setIdle] = useState(false);
  const buffer = useRef("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && /^(input|textarea|select)$/i.test(target.tagName)) return;
      if (e.key.length !== 1) return;

      buffer.current = (buffer.current + e.key.toLowerCase()).slice(-SECRET.length);
      if (buffer.current === SECRET) {
        buffer.current = "";
        setChapterZero(true);
        track({ name: "easter_egg", egg: "chapter-zero" });
      }
    };

    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setChapterZero(false);
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("keydown", onEsc);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keydown", onEsc);
    };
  }, []);

  useEffect(() => {
    let timer = 0;
    const reset = () => {
      setIdle(false);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setIdle(true);
        track({ name: "easter_egg", egg: "idle" });
      }, 95_000);
    };
    reset();
    const events: (keyof WindowEventMap)[] = ["pointerdown", "pointermove", "keydown", "scroll", "wheel"];
    for (const evt of events) window.addEventListener(evt, reset, { passive: true });
    return () => {
      window.clearTimeout(timer);
      for (const evt of events) window.removeEventListener(evt, reset);
    };
  }, []);

  return (
    <>
      <div
        aria-hidden={!idle}
        className={`pointer-events-none fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[var(--gutter)] z-[93] max-w-[15rem] text-right transition-opacity duration-1000 ${idle ? "opacity-100" : "opacity-0"}`}
      >
        <p className="t-mono-sm text-[var(--fg-dim)]">Il motore è ancora caldo.</p>
        <p className="t-mono-sm text-[var(--accent)]">Ci sei ancora?</p>
      </div>

      {chapterZero && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Capitolo 00"
          className="fixed inset-0 z-[130] flex items-center justify-center bg-ink/95 px-[var(--gutter)] backdrop-blur-sm"
          onClick={() => setChapterZero(false)}
        >
          <div className="max-w-2xl text-center">
            <p className="t-mono text-[var(--accent)]">Capitolo 00 — mai filmato</p>
            <p className="t-display t-huge mt-6 text-[var(--fg)]">
              Una cucina.
              <br />
              Un martedì.
            </p>
            <p className="t-lead t-dim mx-auto mt-8 max-w-lg text-balance">
              Alle 23:40 era ancora una battuta. All&apos;01:20 avevamo tre schede aperte su annunci di
              camion militari. Nessuno stava filmando. È l&apos;unica scena di tutta questa storia che
              non potremo mai mostrarvi.
            </p>
            <p className="t-mono-sm mt-10 text-[var(--fg-dim)]">Premi un punto qualsiasi per tornare sulla strada</p>
          </div>
        </div>
      )}
    </>
  );
}
