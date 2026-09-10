"use client";

import { useEffect, useRef, useState } from "react";
import { formatNumber } from "@/lib/format";

/**
 * A number that counts up the first time it is seen. It renders its final
 * value on the server, so the figure is correct with JavaScript disabled and
 * correct for anyone who asked for reduced motion.
 */
export function Counter({
  to,
  duration = 1400,
  className,
  format,
}: {
  to: number;
  duration?: number;
  className?: string;
  format?: (n: number) => string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(to);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          // Expo-out: fast commitment, slow settle.
          const eased = 1 - Math.pow(2, -10 * t);
          setValue(Math.round(to * (t === 1 ? 1 : eased)));
          if (t < 1) raf = requestAnimationFrame(step);
        };
        setValue(0);
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.4 },
    );

    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, duration]);

  return (
    <span ref={ref} className={className}>
      {format ? format(value) : formatNumber(value)}
    </span>
  );
}
