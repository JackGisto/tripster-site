import { asset } from "@/lib/asset";

/**
 * A photograph, framed the way the rest of the site frames its artwork:
 * cropped hard, darkened at the edges, and marked with a frame code.
 *
 * These are J and Ali's own pictures. Where a photograph does not exist yet —
 * the teardown, the build, the road — the site draws instead. The past is
 * photographed; what has not happened is drawn.
 */
export function Photo({
  src,
  alt,
  code,
  className,
  imgClassName,
  priority = false,
  /** Fades the frame into the page rather than ending it on a hard edge. */
  fade = true,
}: {
  src: string;
  alt: string;
  code?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  fade?: boolean;
}) {
  return (
    <figure className={`relative overflow-hidden bg-[var(--card)] ${className ?? ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={asset(src)}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        // The palette is carbon and orange; the photographs are pulled toward
        // it rather than left as raw camera output.
        className={`h-full w-full object-cover brightness-[0.95] contrast-[1.06] saturate-[0.92] ${imgClassName ?? ""}`}
      />
      {fade && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_50%_40%,transparent_45%,rgba(11,13,14,0.55)_100%)]"
        />
      )}
      {code && (
        <figcaption className="t-mono-sm pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-full bg-ink/55 px-2.5 py-1 text-ash backdrop-blur-[2px]">
          <span className="h-1.5 w-1.5 rounded-full bg-signal" />
          {code}
        </figcaption>
      )}
    </figure>
  );
}
