"use client";

import { SOCIALS } from "@/content/site";
import { track } from "@/lib/analytics";

/**
 * FOLLOW THE JOURNEY.
 *
 * Four doors into the same story, each opening on a different part of it.
 * The row expands on hover to show what is behind it, so the choice is
 * informed rather than a row of logos.
 */
export function Doors() {
  return (
    <ul className="border-t border-[var(--rule)]">
      {SOCIALS.map((social, i) => (
        <li key={social.key} className="border-b border-[var(--rule)]">
          <a
            href={social.href}
            target={social.key === "email" ? undefined : "_blank"}
            rel={social.key === "email" ? undefined : "noreferrer noopener"}
            data-cue={social.key === "email" ? "Scrivi" : "Entra"}
            onClick={() => track({ name: "outbound", channel: social.key, href: social.href })}
            className="group grid gap-x-8 gap-y-3 py-6 md:grid-cols-12 md:items-baseline md:py-8"
            data-reveal="auto"
            style={{ ["--reveal-delay" as string]: `${i * 80}ms` }}
          >
            <span className="t-mono-sm col-span-1 text-[var(--fg-dim)]">0{i + 1}</span>

            <span className="t-display t-medium col-span-4 flex items-center gap-4 text-[var(--fg)] transition-[color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-2 group-hover:text-[var(--accent)]">
              {social.label}
            </span>

            <span className="t-mono col-span-3 text-[var(--accent)]">{social.role}</span>

            {/* The description opens as the row is entered. */}
            <span className="col-span-4 grid grid-rows-[0fr] transition-[grid-template-rows] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr] max-md:grid-rows-[1fr]">
              <span className="overflow-hidden">
                <span className="block text-sm text-[var(--fg-dim)]">{social.detail}</span>
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
