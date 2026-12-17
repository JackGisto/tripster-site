import { asset } from "@/lib/asset";

/**
 * The TRIPSTER logotype.
 *
 * The real brush mark, carried as a PNG with its own alpha channel so it can
 * sit on any ground the page puts behind it. Width and height are declared
 * so the header never reflows while it loads.
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a fixed brand asset, not content
    <img
      src={asset("/media/wordmark.png")}
      alt="TRIPSTER"
      width={1162}
      height={497}
      decoding="async"
      className={`mark ${className ?? ""}`}
    />
  );
}
