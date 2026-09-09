"use client";

import { useRef, type ReactNode } from "react";
import { useMagnetic } from "@/lib/motion";

/**
 * Wraps a control so it leans toward the pointer. Touch devices and readers
 * who asked for less motion get a plain, still element.
 */
export function Magnetic({
  children,
  className,
  strength,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useMagnetic(ref, strength);
  return (
    <span ref={ref} className={`inline-block will-change-transform ${className ?? ""}`}>
      {children}
    </span>
  );
}
