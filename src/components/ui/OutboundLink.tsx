"use client";

import type { ReactNode } from "react";
import { track } from "@/lib/analytics";

/**
 * A link that leaves the site, and says so to the analytics seam.
 * Getting people to YouTube is a conversion, so it is worth counting.
 */
export function OutboundLink({
  href,
  channel,
  children,
  className,
  cue,
}: {
  href: string;
  channel: string;
  children: ReactNode;
  className?: string;
  cue?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      data-cue={cue}
      className={className}
      onClick={() => track({ name: "outbound", channel, href })}
    >
      {children}
    </a>
  );
}
