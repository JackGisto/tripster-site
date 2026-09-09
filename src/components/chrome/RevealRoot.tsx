"use client";

import { useRevealObserver } from "@/lib/motion";

/**
 * Mounts the single document-wide reveal observer. Rendered once, in the
 * root layout, and nowhere else.
 */
export function RevealRoot() {
  useRevealObserver();
  return null;
}
